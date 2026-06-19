export interface User {
  id: string;
  name: string;
  avatar: string;
  phone: string;
  classId: string;
  className: string;
  role: 'student' | 'teacher' | 'admin';
  joinDate: string;
}
