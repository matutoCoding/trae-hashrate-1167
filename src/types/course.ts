export interface Classroom {
  id: string;
  name: string;
  location: string;
  capacity: number;
  equipment: string[];
  description: string;
  image: string;
}

export type CourseStatus = 'available' | 'booked' | 'full' | 'completed' | 'released';

export type WaitlistStatus = 'waiting' | 'notified' | 'confirmed' | 'cancelled';

export interface Booking {
  id: string;
  userId: string;
  userName: string;
  courseId: string;
  bookedAt: string;
  checkInAt: string | null;
  status: 'booked' | 'checked_in' | 'timeout_released' | 'cancelled';
}

export interface WaitlistItem {
  id: string;
  userId: string;
  userName: string;
  courseId: string;
  position: number;
  joinedAt: string;
  status: WaitlistStatus;
  notifiedAt: string | null;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  teacher: string;
  teacherAvatar: string;
  classroomId: string;
  classroom: Classroom;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  capacity: number;
  bookedCount: number;
  waitlistCount: number;
  status: CourseStatus;
  quotaCost: number;
  tags: string[];
  image: string;
  bookings: Booking[];
  waitlist: WaitlistItem[];
  releaseTimeoutMinutes: number;
}
