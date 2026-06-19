import { User } from '@/types/user';

export const mockUsers: User[] = [
  {
    id: 'u001',
    name: '张晓明',
    avatar: 'https://picsum.photos/id/64/200/200',
    phone: '138****8888',
    classId: 'cls001',
    className: '演讲精英A班',
    role: 'student',
    joinDate: '2025-09-01'
  },
  {
    id: 'u002',
    name: '李雨晴',
    avatar: 'https://picsum.photos/id/91/200/200',
    phone: '139****6666',
    classId: 'cls001',
    className: '演讲精英A班',
    role: 'student',
    joinDate: '2025-09-01'
  },
  {
    id: 'u003',
    name: '王子豪',
    avatar: 'https://picsum.photos/id/338/200/200',
    phone: '137****5555',
    classId: 'cls001',
    className: '演讲精英A班',
    role: 'student',
    joinDate: '2025-09-05'
  },
  {
    id: 'u004',
    name: '陈思怡',
    avatar: 'https://picsum.photos/id/1027/200/200',
    phone: '136****4444',
    classId: 'cls001',
    className: '演讲精英A班',
    role: 'teacher',
    joinDate: '2025-08-15'
  }
];

export const currentUser: User = mockUsers[0];
