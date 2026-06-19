import { create } from 'zustand';
import { Course, Booking, WaitlistItem } from '@/types/course';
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
  getCourseById: (id: string) => Course | undefined;
}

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
        userName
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

      console.log('[Course] Booking created:', newBooking.id, 'for course:', course.title, 'bookedCount will be:', course.bookedCount + 1);

      set({
        courses: state.courses.map(c => {
          if (c.id === courseId) {
            const newBookedCount = c.bookedCount + 1;
            return {
              ...c,
              bookedCount: newBookedCount,
              bookings: [...c.bookings, newBooking],
              status: newBookedCount >= c.capacity ? 'full' : 'booked'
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
      booking.userName
    );

    console.log('[Course] Booking cancelled:', bookingId, 'for course:', course.title);

    set({
      courses: state.courses.map(c => {
        if (c.id === courseId) {
          return {
            ...c,
            bookedCount: Math.max(0, c.bookedCount - 1),
            bookings: c.bookings.filter(b => b.id !== bookingId),
            status: c.bookedCount - 1 > 0 ? 'booked' : 'available'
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

    const existingWaitlist = course.waitlist.find(w => w.userId === userId);
    if (existingWaitlist) {
      console.error('[Course] User already in waitlist');
      return false;
    }

    const newWaitlist: WaitlistItem = {
      id: 'w_' + Date.now(),
      userId,
      userName,
      courseId,
      position: course.waitlist.length + 1,
      joinedAt: new Date().toLocaleString(),
      status: 'waiting',
      notifiedAt: null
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
      booking.userName
    );

    console.log('[Course] Timeout release for booking:', bookingId, 'Refunding and notifying waitlist');

    let updatedWaitlist = [...course.waitlist];
    let firstWaitlist: WaitlistItem | null = null;

    if (updatedWaitlist.length > 0) {
      firstWaitlist = { ...updatedWaitlist[0], status: 'notified', notifiedAt: new Date().toLocaleString() };
      updatedWaitlist[0] = firstWaitlist;
      console.log('[Course] Notified waitlist user:', firstWaitlist.userName, 'position:', firstWaitlist.position);
    }

    set({
      courses: state.courses.map(c => {
        if (c.id === courseId) {
          return {
            ...c,
            bookedCount: Math.max(0, c.bookedCount - 1),
            bookings: c.bookings.map(b => {
              if (b.id === bookingId) {
                return { ...b, status: 'timeout_released' as const };
              }
              return b;
            }).filter(b => b.id !== bookingId),
            waitlist: updatedWaitlist,
            waitlistCount: updatedWaitlist.length,
            status: 'released'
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
    if (!waitlistItem || waitlistItem.status !== 'notified') {
      console.error('[Course] Waitlist item not found or not notified, cannot confirm');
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
      userName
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
        return { ...w, status: 'confirmed' as const };
      }
      return w;
    });

    const activeItems = updatedWaitlist.filter(w => w.status !== 'confirmed');
    const confirmedItems = updatedWaitlist.filter(w => w.status === 'confirmed');
    const repositionedActive = activeItems.map((w, idx) => ({ ...w, position: idx + 1 }));
    const newWaitlist = [...repositionedActive, ...confirmedItems];

    const activeWaitlistCount = newWaitlist.filter(w => w.status !== 'confirmed').length;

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
            status: newBookedCount >= c.capacity ? 'full' : 'booked'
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
        const updatedBookings = course.bookings.map(booking => {
          if (booking.status === 'booked' && !booking.checkInAt) {
            quotaStore.refundQuota(
              course.quotaCost,
              `超时自动释放退款：${course.title}`,
              course.id,
              course.title,
              booking.userId,
              booking.userName
            );
            courseReleased++;
            totalReleased++;
            console.log('[Course] Auto-released timeout booking:', booking.id, 'course:', course.title);
            return { ...booking, status: 'timeout_released' as const };
          }
          return booking;
        }).filter(b => b.status !== 'timeout_released');

        if (courseReleased > 0) {
          const alreadyNotifiedCount = updatedWaitlist.filter(w => w.status === 'notified').length;
          const availableSlotsForNotify = courseReleased - alreadyNotifiedCount;

          if (availableSlotsForNotify > 0) {
            const waitingUsers = updatedWaitlist.filter(w => w.status === 'waiting');
            let notifyIdx = 0;
            for (let i = 0; i < updatedWaitlist.length && notifyIdx < availableSlotsForNotify; i++) {
              if (updatedWaitlist[i].status === 'waiting') {
                updatedWaitlist[i] = {
                  ...updatedWaitlist[i],
                  status: 'notified',
                  notifiedAt: new Date().toLocaleString()
                };
                notifyIdx++;
                console.log('[Course] Auto-notified waitlist user:', updatedWaitlist[i].userName, 'for slot');
              }
            }
          }
        }

        if (courseReleased === 0) return course;

        return {
          ...course,
          bookedCount: Math.max(0, course.bookedCount - courseReleased),
          bookings: updatedBookings,
          waitlist: updatedWaitlist,
          waitlistCount: updatedWaitlist.length,
          status: 'released' as const
        };
      }

      return course;
    });

    if (totalReleased > 0) {
      set({ courses: coursesCopy });
      console.log('[Course] Auto-release complete, total released:', totalReleased);
    }

    return totalReleased;
  }
}));
