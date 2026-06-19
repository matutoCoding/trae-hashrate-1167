import { ClassQuotaPool, QuotaTransaction } from '@/types/quota';

export const mockQuotaPool: ClassQuotaPool = {
  id: 'qp001',
  className: '演讲精英A班',
  totalQuota: 200,
  usedQuota: 87,
  remainingQuota: 113,
  lockedQuota: 5,
  memberIds: ['u001', 'u002', 'u003'],
  lastUpdated: new Date().toISOString(),
  version: 15
};

export const mockQuotaTransactions: QuotaTransaction[] = [
  {
    id: 'qt001',
    userId: 'u001',
    userName: '张晓明',
    classId: 'cls001',
    type: 'consume',
    amount: -2,
    balanceAfter: 113,
    description: '预约课程：高级演讲技巧提升',
    relatedCourseId: 'c001',
    relatedCourseTitle: '高级演讲技巧提升',
    createdAt: '2026-06-20 09:30:00',
    operationSource: 'booking'
  },
  {
    id: 'qt002',
    userId: 'u002',
    userName: '李雨晴',
    classId: 'cls001',
    type: 'consume',
    amount: -3,
    balanceAfter: 115,
    description: '预约课程：辩论逻辑与反驳训练',
    relatedCourseId: 'c002',
    relatedCourseTitle: '辩论逻辑与反驳训练',
    createdAt: '2026-06-19 16:45:00',
    operationSource: 'booking'
  },
  {
    id: 'qt003',
    userId: 'u001',
    userName: '张晓明',
    classId: 'cls001',
    type: 'refund',
    amount: 2,
    balanceAfter: 118,
    description: '超时自动释放退款：即兴演讲实战',
    relatedCourseId: 'c003',
    relatedCourseTitle: '即兴演讲实战',
    createdAt: '2026-06-19 14:20:00',
    operationSource: 'timeout_release_refund'
  },
  {
    id: 'qt004',
    userId: 'u003',
    userName: '王子豪',
    classId: 'cls001',
    type: 'consume',
    amount: -1,
    balanceAfter: 116,
    description: '预约课程：发声基础训练',
    relatedCourseId: 'c004',
    relatedCourseTitle: '发声基础训练',
    createdAt: '2026-06-18 20:10:00',
    operationSource: 'booking'
  },
  {
    id: 'qt005',
    userId: 'u001',
    userName: '张晓明',
    classId: 'cls001',
    type: 'recharge',
    amount: 50,
    balanceAfter: 117,
    description: '班级充值：月度课时包',
    relatedCourseId: null,
    relatedCourseTitle: null,
    createdAt: '2026-06-15 10:00:00',
    operationSource: null
  },
  {
    id: 'qt006',
    userId: 'u002',
    userName: '李雨晴',
    classId: 'cls001',
    type: 'consume',
    amount: -2,
    balanceAfter: 67,
    description: '预约课程：肢体语言表达',
    relatedCourseId: 'c005',
    relatedCourseTitle: '肢体语言表达',
    createdAt: '2026-06-14 11:25:00',
    operationSource: 'booking'
  },
  {
    id: 'qt007',
    userId: 'u003',
    userName: '王子豪',
    classId: 'cls001',
    type: 'consume',
    amount: -2,
    balanceAfter: 69,
    description: '预约课程：演讲稿撰写',
    relatedCourseId: 'c006',
    relatedCourseTitle: '演讲稿撰写',
    createdAt: '2026-06-13 15:30:00',
    operationSource: 'booking'
  },
  {
    id: 'qt008',
    userId: 'u001',
    userName: '张晓明',
    classId: 'cls001',
    type: 'consume',
    amount: -1,
    balanceAfter: 71,
    description: '预约课程：呼吸与发声',
    relatedCourseId: 'c007',
    relatedCourseTitle: '呼吸与发声',
    createdAt: '2026-06-12 09:15:00',
    operationSource: 'booking'
  }
];
