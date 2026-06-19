export type QuotaTransactionType = 'consume' | 'refund' | 'recharge' | 'adjust';

export type QuotaOperationSource = 'booking' | 'waitlist_confirm' | 'cancel_refund' | 'timeout_release_refund';

export interface QuotaTransaction {
  id: string;
  userId: string;
  userName: string;
  classId: string;
  type: QuotaTransactionType;
  amount: number;
  balanceAfter: number;
  description: string;
  relatedCourseId: string | null;
  relatedCourseTitle: string | null;
  createdAt: string;
  operationSource: QuotaOperationSource | null;
}

export interface ClassQuotaPool {
  id: string;
  className: string;
  totalQuota: number;
  usedQuota: number;
  remainingQuota: number;
  lockedQuota: number;
  memberIds: string[];
  lastUpdated: string;
  version: number;
}
