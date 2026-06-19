import { create } from 'zustand';
import { ClassQuotaPool, QuotaTransaction, QuotaOperationSource } from '@/types/quota';
import { mockQuotaPool, mockQuotaTransactions } from '@/data/quota';

interface QuotaState {
  pool: ClassQuotaPool;
  transactions: QuotaTransaction[];
  setPool: (pool: ClassQuotaPool) => void;
  deductQuotaDirect: (amount: number, description: string, courseId?: string | null, courseTitle?: string | null, userId?: string, userName?: string, operationSource?: QuotaOperationSource | null) => boolean;
  refundQuota: (amount: number, description: string, courseId?: string | null, courseTitle?: string | null, userId?: string, userName?: string, operationSource?: QuotaOperationSource | null) => void;
}

export const useQuotaStore = create<QuotaState>((set, get) => ({
  pool: mockQuotaPool,
  transactions: mockQuotaTransactions,

  setPool: (pool) => set({ pool }),

  deductQuotaDirect: (amount, description, courseId = null, courseTitle = null, userId = 'u001', userName = '张晓明', operationSource = 'booking') => {
    const state = get();
    const available = state.pool.remainingQuota;
    if (available < amount) {
      console.error('[Quota] Insufficient quota. Available:', available, 'Required:', amount);
      return false;
    }

    const newUsed = state.pool.usedQuota + amount;
    const newRemaining = state.pool.remainingQuota - amount;
    const newVersion = state.pool.version + 1;

    console.log('[Quota] Deducting quota. Amount:', amount, 'Old remaining:', state.pool.remainingQuota, 'New remaining:', newRemaining, 'Version:', newVersion);

    const newTx: QuotaTransaction = {
      id: 'qt_' + Date.now(),
      userId,
      userName,
      classId: state.pool.id,
      type: 'consume',
      amount: -amount,
      balanceAfter: newRemaining,
      description,
      relatedCourseId: courseId,
      relatedCourseTitle: courseTitle,
      createdAt: new Date().toLocaleString(),
      operationSource
    };

    set({
      pool: {
        ...state.pool,
        usedQuota: newUsed,
        remainingQuota: newRemaining,
        version: newVersion,
        lastUpdated: new Date().toISOString()
      },
      transactions: [newTx, ...state.transactions]
    });

    return true;
  },

  refundQuota: (amount, description, courseId = null, courseTitle = null, userId = 'u001', userName = '张晓明', operationSource = 'cancel_refund') => {
    const state = get();
    const newUsed = Math.max(0, state.pool.usedQuota - amount);
    const newRemaining = state.pool.remainingQuota + amount;
    const newVersion = state.pool.version + 1;

    console.log('[Quota] Refunding quota. Amount:', amount, 'Old remaining:', state.pool.remainingQuota, 'New remaining:', newRemaining, 'Version:', newVersion);

    const newTx: QuotaTransaction = {
      id: 'qt_' + Date.now(),
      userId,
      userName,
      classId: state.pool.id,
      type: 'refund',
      amount,
      balanceAfter: newRemaining,
      description,
      relatedCourseId: courseId,
      relatedCourseTitle: courseTitle,
      createdAt: new Date().toLocaleString(),
      operationSource
    };

    set({
      pool: {
        ...state.pool,
        usedQuota: newUsed,
        remainingQuota: newRemaining,
        version: newVersion,
        lastUpdated: new Date().toISOString()
      },
      transactions: [newTx, ...state.transactions]
    });
  }
}));
