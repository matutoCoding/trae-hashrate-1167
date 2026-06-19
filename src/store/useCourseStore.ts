import { create } from 'zustand';
import { Course, Booking, WaitlistItem, SlotFlowEvent, SlotFlowEventType } from '@/types/course';
import { mockCourses } from '@/data/courses';
import { useQuotaStore } from './useQuotaStore';
import { withLock } from '@/utils/concurrency';

interface CourseState {
  courses: Course[];
  myBookings: string[];
  myWaitlists: string[];
  bookCourse: (courseId: string, userId: string, userName: string) => Promise<boolean>;
  cancelBooking: (courseId: string, bookingId: string) => void;
  joinWaitlist: (courseId: string, userId: string, userName: string) => boolean;
  cancelWaitlist: (courseId: string, waitlistId: string) => void;
  checkIn: (courseId: string, bookingId: string) => void;
  releaseTimeoutBooking: (courseId: string, bookingId: string) => void;
  confirmWaitlist: (courseId: string, waitlistId: string, userId: string, userName: string) => Promise<boolean>;
  checkAndReleaseTimeoutBookings: () => number;
  checkWaitlistConfirmExpiration: () => number;
  getCourseById: (id: string) => Course | undefined;
}

const createFlowEvent = (courseId: string, type: SlotFlowEventType, userId: string, userName: string, detail: string): SlotFlowEvent => ({
  id: 'sf_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
  courseId,
  type,
  userId,
  userName,
  detail,
  createdAt: new Date().toLocaleString()
});

const notifyWaitlistUsers = (waitlist: WaitlistItem[], slotsToNotify: number, confirmTimeoutMinutes: number): { updatedWaitlist: WaitlistItem[]; notifiedNames: string[] } => {
  const updatedWaitlist = [...waitlist];
  const notifiedNames: string[] = [];
  let count = 0;

  for (let i = 0; i < updatedWaitlist.length && count < slotsToNotify; i++) {
    if (updatedWaitlist[i].status === 'waiting') {
      const deadline = new Date(Date.now() + confirmTimeoutMinutes * 60 * 1000);
      updatedWaitlist[i] = {
        ...updatedWaitlist[i],
        status: 'notified',
        notifiedAt: new Date().toLocaleString(),
        confirmDeadline: deadline.toISOString()
      };
      notifiedNames.push(updatedWaitlist[i].userName);
      count++;
    }
  }

  return { updatedWaitlist, notifiedNames };
};

export const useCourseStore = create<CourseState>((set, get) => ({
  courses: mockCourses,
  myBookings: ['b001', 'b002'],
  myWaitlists: ['w002'],

  getCourseById: (id) => get().courses.find(c => c.id === id),

  bookCourse: async (courseId, userId, userName) => {
    return withLock('quota_pool', async () => {
      const state = get();
      const course = state.courses.find(c => c.id === courseId);
      if (!course) {
        console.error('[Course] Course not found:', courseId);
        return false;
      }

      if (course.bookedCount >= course.capacity) {
        console.error('[Course] Course is full:', courseId, 'booked:', course.bookedCount, 'cap:', course.capacity);
        return false;
      }

      const quotaStore = useQuotaStore.getState();
      const deductSuccess = quotaStore.deductQuotaDirect(
        course.quotaCost,
        `预约课程：${course.title}`,
        course.id,
        course.title,
        userId,
        userName,
        'booking'
      );

      if (!deductSuccess) {
        console.error('[Course] Quota deduction failed');
        return false;
      }

      const newBooking: Booking = {
        id: 'b_' + Date.now(),
        userId,
        userName,
        courseId,
        bookedAt: new Date().toLocaleString(),
        checkInAt: null,
        status: 'booked'
      };

      const flowEvent = createFlowEvent(courseId, 'booked', userId, userName, `${userName} 预约成功，消耗${course.quotaCost}课时`);

      console.log('[Course] Booking created:', newBooking.id, 'for course:', course.title, 'bookedCount will be:', course.bookedCount + 1);

      set({
        courses: state.courses.map(c => {
          if (c.id === courseId) {
            const newBookedCount = c.bookedCount + 1;
            return {
              ...c,
              bookedCount: newBookedCount,
              bookings: [...c.bookings, newBooking],
              status: newBookedCount >= c.capacity ? 'full' : 'booked',
              slotFlowLog: [...c.slotFlowLog, flowEvent]
            };
          }
          return c;
        }),
        myBookings: [...state.myBookings, newBooking.id]
      });

      return true;
    });
  },

  cancelBooking: (courseId, bookingId) => {
    const state = get();
    const course = state.courses.find(c => c.id === courseId);
    if (!course) return;

    const booking = course.bookings.find(b => b.id === bookingId);
    if (!booking) return;

    const quotaStore = useQuotaStore.getState();
    quotaStore.refundQuota(
      course.quotaCost,
      `取消预约退款：${course.title}`,
      course.id,
      course.title,
      booking.userId,
      booking.userName,
      'cancel_refund'
    );

    const flowEvent = createFlowEvent(courseId, 'cancel_released', booking.userId, booking.userName, `${booking.userName} 取消预约，释放1个名额，退回${course.quotaCost}课时`);

    console.log('[Course] Booking cancelled:', bookingId, 'for course:', course.title);

    let updatedWaitlist = [...course.waitlist];

    set({
      courses: state.courses.map(c => {
        if (c.id === courseId) {
          const newBookedCount = Math.max(0, c.bookedCount - 1);
          const flowEvents = [...c.slotFlowLog, flowEvent];

          const { updatedWaitlist: newWaitlist, notifiedNames } = notifyWaitlistUsers(updatedWaitlist, 1, c.confirmTimeoutMinutes);
          const notifyEvents = notifiedNames.map(name =>
            createFlowEvent(courseId, 'waitlist_notified', '', name, `通知候补学员 ${name} 补位，${c.confirmTimeoutMinutes}分钟内确认`)
          );

          return {
            ...c,
            bookedCount: newBookedCount,
            bookings: c.bookings.filter(b => b.id !== bookingId),
            status: newBookedCount > 0 ? 'booked' : 'available',
            waitlist: newWaitlist,
            slotFlowLog: [...flowEvents, ...notifyEvents]
          };
        }
        return c;
      }),
      myBookings: state.myBookings.filter(id => id !== bookingId)
    });
  },

  joinWaitlist: (courseId, userId, userName) => {
    const state = get();
    const course = state.courses.find(c => c.id === courseId);
    if (!course) return false;

    const existingWaitlist = course.waitlist.find(w => w.userId === userId && w.status !== 'cancelled' && w.status !== 'expired');
    if (existingWaitlist) {
      console.error('[Course] User already in waitlist');
      return false;
    }

    const activeCount = course.waitlist.filter(w => w.status !== 'cancelled' && w.status !== 'expired').length;

    const newWaitlist: WaitlistItem = {
      id: 'w_' + Date.now(),
      userId,
      userName,
      courseId,
      position: activeCount + 1,
      joinedAt: new Date().toLocaleString(),
      status: 'waiting',
      notifiedAt: null,
      confirmDeadline: null
    };

    console.log('[Course] Joined waitlist:', newWaitlist.id, 'position:', newWaitlist.position);

    set({
      courses: state.courses.map(c => {
        if (c.id === courseId) {
          return {
            ...c,
            waitlistCount: c.waitlistCount + 1,
            waitlist: [...c.waitlist, newWaitlist]
          };
        }
        return c;
      }),
      myWaitlists: [...state.myWaitlists, newWaitlist.id]
    });

    return true;
  },

  cancelWaitlist: (courseId, waitlistId) => {
    const state = get();
    console.log('[Course] Cancelling waitlist:', waitlistId);

    set({
      courses: state.courses.map(c => {
        if (c.id === courseId) {
          const newWaitlist = c.waitlist
            .filter(w => w.id !== waitlistId)
            .map((w, idx) => ({ ...w, position: idx + 1 }));
          return {
            ...c,
            waitlistCount: Math.max(0, c.waitlistCount - 1),
            waitlist: newWaitlist
          };
        }
        return c;
      }),
      myWaitlists: state.myWaitlists.filter(id => id !== waitlistId)
    });
  },

  checkIn: (courseId, bookingId) => {
    const state = get();
    console.log('[Course] Check-in:', bookingId);

    set({
      courses: state.courses.map(c => {
        if (c.id === courseId) {
          return {
            ...c,
            bookings: c.bookings.map(b => {
              if (b.id === bookingId) {
                return { ...b, status: 'checked_in' as const, checkInAt: new Date().toLocaleString() };
              }
              return b;
            })
          };
        }
        return c;
      })
    });
  },

  releaseTimeoutBooking: (courseId, bookingId) => {
    const state = get();
    const course = state.courses.find(c => c.id === courseId);
    if (!course) return;

    const booking = course.bookings.find(b => b.id === bookingId);
    if (!booking) return;

    const quotaStore = useQuotaStore.getState();
    quotaStore.refundQuota(
      course.quotaCost,
      `超时自动释放退款：${course.title}`,
      course.id,
      course.title,
      booking.userId,
      booking.userName,
      'timeout_release_refund'
    );

    console.log('[Course] Timeout release for booking:', bookingId, 'Refunding and notifying waitlist');

    let updatedWaitlist = [...course.waitlist];
    const { updatedWaitlist: newWaitlist, notifiedNames } = notifyWaitlistUsers(updatedWaitlist, 1, course.confirmTimeoutMinutes);

    const flowEvent = createFlowEvent(courseId, 'timeout_released', booking.userId, booking.userName, `${booking.userName} 超时未签到，释放1个名额，退回${course.quotaCost}课时`);
    const notifyEvents = notifiedNames.map(name =>
      createFlowEvent(courseId, 'waitlist_notified', '', name, `通知候补学员 ${name} 补位，${course.confirmTimeoutMinutes}分钟内确认`)
    );

    set({
      courses: state.courses.map(c => {
        if (c.id === courseId) {
          return {
            ...c,
            bookedCount: Math.max(0, c.bookedCount - 1),
            bookings: c.bookings.filter(b => b.id !== bookingId),
            waitlist: newWaitlist,
            waitlistCount: newWaitlist.filter(w => w.status !== 'confirmed' && w.status !== 'cancelled' && w.status !== 'expired').length,
            status: 'released',
            slotFlowLog: [...c.slotFlowLog, flowEvent, ...notifyEvents]
          };
        }
        return c;
      }),
      myBookings: state.myBookings.filter(id => id !== bookingId)
    });
  },

  confirmWaitlist: async (courseId, waitlistId, userId, userName) => {
    return withLock('quota_pool', async () => {
    const state = get();
    const course = state.courses.find(c => c.id === courseId);
    if (!course) {
      console.error('[Course] Course not found for waitlist confirm:', courseId);
      return false;
    }

    const waitlistItem = course.waitlist.find(w => w.id === waitlistId);
    if (!waitlistItem || (waitlistItem.status !== 'notified')) {
      console.error('[Course] Waitlist item not found or not notified, cannot confirm');
      return false;
    }

    if (waitlistItem.confirmDeadline && new Date(waitlistItem.confirmDeadline) < new Date()) {
      console.error('[Course] Waitlist confirmation deadline expired');
      return false;
    }

    if (course.bookedCount >= course.capacity) {
      console.error('[Course] Course is full, cannot confirm waitlist');
      return false;
    }

    const quotaStore = useQuotaStore.getState();
    const deductSuccess = quotaStore.deductQuotaDirect(
      course.quotaCost,
      `候补补位预约：${course.title}`,
      course.id,
      course.title,
      userId,
      userName,
      'waitlist_confirm'
    );

    if (!deductSuccess) {
      console.error('[Course] Quota deduction failed for waitlist confirm');
      return false;
    }

    const newBooking: Booking = {
      id: 'b_' + Date.now(),
      userId,
      userName,
      courseId,
      bookedAt: new Date().toLocaleString(),
      checkInAt: null,
      status: 'booked'
    };

    console.log('[Course] Waitlist confirmed, creating booking:', newBooking.id);

    const updatedWaitlist = course.waitlist.map(w => {
      if (w.id === waitlistId) {
        return { ...w, status: 'confirmed' as const, confirmDeadline: null };
      }
      return w;
    });

    const activeItems = updatedWaitlist.filter(w => w.status !== 'confirmed');
    const confirmedItems = updatedWaitlist.filter(w => w.status === 'confirmed');
    const repositionedActive = activeItems.map((w, idx) => ({ ...w, position: idx + 1 }));
    const newWaitlist = [...repositionedActive, ...confirmedItems];

    const activeWaitlistCount = newWaitlist.filter(w => w.status !== 'confirmed' && w.status !== 'cancelled' && w.status !== 'expired').length;

    const flowEvent = createFlowEvent(courseId, 'waitlist_confirmed', userId, userName, `${userName} 确认补位成功，消耗${course.quotaCost}课时`);

    set({
      courses: state.courses.map(c => {
        if (c.id === courseId) {
          const newBookedCount = c.bookedCount + 1;
          return {
            ...c,
            bookedCount: newBookedCount,
            bookings: [...c.bookings, newBooking],
            waitlist: newWaitlist,
            waitlistCount: activeWaitlistCount,
            status: newBookedCount >= c.capacity ? 'full' : 'booked',
            slotFlowLog: [...c.slotFlowLog, flowEvent]
          };
        }
        return c;
      }),
      myBookings: [...state.myBookings, newBooking.id]
    });

    return true;
    });
  },

  checkAndReleaseTimeoutBookings: () => {
    const state = get();
    let totalReleased = 0;
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const nowDate = `${y}-${m}-${d}`;
    const nowTime = now.getHours() * 60 + now.getMinutes();

    console.log('[Course] Auto-checking timeout bookings. Local date:', nowDate, 'Local time:', nowTime);

    const coursesCopy = state.courses.map(course => {
      if (course.status === 'completed') return course;

      if (course.date > nowDate) {
        return course;
      }

      const [startH, startM] = course.startTime.split(':').map(Number);
      const courseStartTime = startH * 60 + startM;
      const threshold = courseStartTime + course.releaseTimeoutMinutes;

      if (course.date < nowDate || nowTime >= threshold) {
        let courseReleased = 0;
        const quotaStore = useQuotaStore.getState();
        let updatedWaitlist = [...course.waitlist];
        const newFlowEvents: SlotFlowEvent[] = [];

        const updatedBookings = course.bookings.map(booking => {
          if (booking.status === 'booked' && !booking.checkInAt) {
            quotaStore.refundQuota(
              course.quotaCost,
              `超时自动释放退款：${course.title}`,
              course.id,
              course.title,
              booking.userId,
              booking.userName,
              'timeout_release_refund'
            );
            courseReleased++;
            totalReleased++;
            console.log('[Course] Auto-released timeout booking:', booking.id, 'course:', course.title);
            newFlowEvents.push(
              createFlowEvent(course.id, 'timeout_released', booking.userId, booking.userName, `${booking.userName} 超时未签到，释放1个名额，退回${course.quotaCost}课时`)
            );
            return { ...booking, status: 'timeout_released' as const };
          }
          return booking;
        }).filter(b => b.status !== 'timeout_released');

        if (courseReleased > 0) {
          const { updatedWaitlist: newWaitlist, notifiedNames } = notifyWaitlistUsers(updatedWaitlist, courseReleased, course.confirmTimeoutMinutes);
          updatedWaitlist = newWaitlist;

          notifiedNames.forEach(name => {
            newFlowEvents.push(
              createFlowEvent(course.id, 'waitlist_notified', '', name, `通知候补学员 ${name} 补位，${course.confirmTimeoutMinutes}分钟内确认`)
            );
          });
        }

        if (courseReleased === 0) return course;

        return {
          ...course,
          bookedCount: Math.max(0, course.bookedCount - courseReleased),
          bookings: updatedBookings,
          waitlist: updatedWaitlist,
          waitlistCount: updatedWaitlist.filter(w => w.status !== 'confirmed' && w.status !== 'cancelled' && w.status !== 'expired').length,
          status: 'released' as const,
          slotFlowLog: [...course.slotFlowLog, ...newFlowEvents]
        };
      }

      return course;
    });

    if (totalReleased > 0) {
      set({ courses: coursesCopy });
      console.log('[Course] Auto-release complete, total released:', totalReleased);
    }

    return totalReleased;
  },

  checkWaitlistConfirmExpiration: () => {
    const state = get();
    const now = new Date();
    let totalExpired = 0;

    const coursesCopy = state.courses.map(course => {
      let courseExpired = 0;
      const newFlowEvents: SlotFlowEvent[] = [];
      let updatedWaitlist = course.waitlist.map(w => {
        if (w.status === 'notified' && w.confirmDeadline) {
          const deadline = new Date(w.confirmDeadline);
          if (now > deadline) {
            courseExpired++;
            totalExpired++;
            console.log('[Course] Waitlist confirm expired for:', w.userName, 'deadline was:', w.confirmDeadline);
            newFlowEvents.push(
              createFlowEvent(course.id, 'waitlist_expired', w.userId, w.userName, `${w.userName} 补位确认超时(${course.confirmTimeoutMinutes}分钟)，自动让出名额`)
            );
            return { ...w, status: 'expired' as const, confirmDeadline: null };
          }
        }
        return w;
      });

      if (courseExpired > 0) {
        const { updatedWaitlist: notifiedWaitlist, notifiedNames } = notifyWaitlistUsers(updatedWaitlist, courseExpired, course.confirmTimeoutMinutes);
        updatedWaitlist = notifiedWaitlist;

        notifiedNames.forEach(name => {
          newFlowEvents.push(
            createFlowEvent(course.id, 'waitlist_notified', '', name, `通知候补学员 ${name} 补位，${course.confirmTimeoutMinutes}分钟内确认`)
          );
        });
      }

      if (courseExpired === 0) return course;

      return {
        ...course,
        waitlist: updatedWaitlist,
        waitlistCount: updatedWaitlist.filter(w => w.status !== 'confirmed' && w.status !== 'cancelled' && w.status !== 'expired').length,
        slotFlowLog: [...course.slotFlowLog, ...newFlowEvents]
      };
    });

    if (totalExpired > 0) {
      set({ courses: coursesCopy });
      console.log('[Course] Waitlist expiration check complete, total expired:', totalExpired);
    }

    return totalExpired;
  }
}));
