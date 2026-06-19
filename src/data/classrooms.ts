import { Classroom } from '@/types/course';

export const mockClassrooms: Classroom[] = [
  {
    id: 'cr001',
    name: '演讲大厅A',
    location: '教学楼3层 301室',
    capacity: 30,
    equipment: ['高清摄像头', '专业麦克风', '投影设备', '录播系统'],
    description: '大型专业演讲教室，配备专业录播设备，适合正式演讲比赛和大型培训课程。',
    image: 'https://picsum.photos/id/1082/750/400'
  },
  {
    id: 'cr002',
    name: '口才训练室B',
    location: '教学楼3层 302室',
    capacity: 15,
    equipment: ['麦克风', '录像设备', '全身镜', '音响系统'],
    description: '中型训练教室，配备全身镜和录像设备，便于学员观察和纠正自己的演讲姿态。',
    image: 'https://picsum.photos/id/1082/750/400'
  },
  {
    id: 'cr003',
    name: '小组讨论室C',
    location: '教学楼2层 205室',
    capacity: 8,
    equipment: ['便携麦克风', '移动摄像头', '白板'],
    description: '小型互动教室，适合小组讨论、即兴演讲训练和一对一辅导。',
    image: 'https://picsum.photos/id/1082/750/400'
  },
  {
    id: 'cr004',
    name: '辩论实战室D',
    location: '教学楼4层 401室',
    capacity: 20,
    equipment: ['双方辩论台', '计时系统', '评委席', '直播设备'],
    description: '专业辩论赛场地，配备计时系统和评委席，适合辩论实战演练。',
    image: 'https://picsum.photos/id/1082/750/400'
  }
];
