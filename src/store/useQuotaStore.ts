import { create } from 'zustand';
import { ClassQuotaPool, QuotaTransaction } from '@/types/quota';
import { mockQuotaPool, mockQuotaTransactions } from '@/data/quota';

interface QuotaState {
  pool: ClassQuotaPool;
  transactions: QuotaTransaction[];
  isLocking: boolean;
  setPool: (pool: ClassQuotaPool) => void;
  deductQuota: (amount: number, description: string, courseId?: string, courseTitle?: string, userId?: string, userName?: string) => Promise<boolean>;
  refundQuota: (amount: number, description: string, courseId?: string, courseTitle?: string, userId?: string, userName?: string) => void;
  acquireLock: () => Promise<boolean>;
  releaseLock: () => void;
}

const LOCK_KEY = 'quota_lock_' + Date.now();

export const useQuotaStore = create<QuotaState>((set, get) => ({
  pool: mockQuotaPool,
  transactions: mockQuotaTransactions,
  isLocking: false,

  setPool: (pool) => set({ pool }),

  acquireLock: async () => {
    const maxRetry = 20;
    let retryCount = 0;

    while (retryCount < maxRetry) {
      const state = get();
      if (!state.isLocking) {
        console.log('[Quota] Acquiring lock on attempt', retryCount + 1, ', version:', state.pool.version);
        set({ isLocking: true });
        return true;
      }
      retryCount++;
      console.log('[Quota] Lock busy, retrying...', retryCount, '/', maxRetry);
      await new Promise(resolve => setTimeout(resolve, 80));
    }

    console.error('[Quota] Failed to acquire lock after', maxRetry, 'retries');
    return false;
  },

  releaseLock: () => {
    console.log('[Quota] Releasing lock');
    set({ isLocking: false });
  },

  deductQuota: async (amount, description, courseId = null, courseTitle = null, userId = 'u001', userName = '张晓明') => {
    const state = get();
    const lockAcquired = await state.acquireLock();
    if (!lockAcquired) {
      console.error('[Quota] Failed to acquire lock for deduction');
      return false;
    }

    try {
      const available = state.pool.remainingQuota - state.pool.lockedQuota;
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
        createdAt: new Date().toLocaleString()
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
    } catch (error) {
      console.error('[Quota] Deduction error:', error);
      return false;
    } finally {
      state.releaseLock();
    }
  },

  refundQuota: (amount, description, courseId = null, courseTitle = null, userId = 'u001', userName = '张晓明') => {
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
      createdAt: new Date().toLocaleString()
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
