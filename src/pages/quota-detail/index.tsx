import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Picker } from '@tarojs/components';
import { useQuotaStore } from '@/store/useQuotaStore';
import { getTransactionTypeText } from '@/utils/format';
import classnames from 'classnames';
import styles from './index.module.scss';

const operationSourceMap: Record<string, string> = {
  booking: '普通预约',
  waitlist_confirm: '候补确认',
  cancel_refund: '取消退款',
  timeout_release_refund: '超时释放退款'
};

const getOperationSourceText = (source: string | null) => {
  if (!source) return '';
  return operationSourceMap[source] || source;
};

const QuotaDetailPage: React.FC = () => {
  const pool = useQuotaStore((s) => s.pool);
  const transactions = useQuotaStore((s) => s.transactions);
  const [activeTab, setActiveTab] = useState<'all' | 'consume' | 'refund' | 'recharge'>('all');
  const [selectedCourse, setSelectedCourse] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<string>('all');
  const [selectedSource, setSelectedSource] = useState<string>('all');

  const courseOptions = useMemo(() => {
    const courses = new Map<string, string>();
    transactions.forEach(t => {
      if (t.relatedCourseId && t.relatedCourseTitle) {
        courses.set(t.relatedCourseId, t.relatedCourseTitle);
      }
    });
    return Array.from(courses.entries());
  }, [transactions]);

  const userOptions = useMemo(() => {
    const users = new Map<string, string>();
    transactions.forEach(t => {
      if (t.userId && t.userName) {
        users.set(t.userId, t.userName);
      }
    });
    return Array.from(users.entries());
  }, [transactions]);

  const sourceOptions = useMemo(() => {
    const sources = new Set<string>();
    transactions.forEach(t => {
      if (t.operationSource) {
        sources.add(t.operationSource);
      }
    });
    return Array.from(sources);
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (activeTab !== 'all' && t.type !== activeTab) return false;
      if (selectedCourse !== 'all' && t.relatedCourseId !== selectedCourse) return false;
      if (selectedUser !== 'all' && t.userId !== selectedUser) return false;
      if (selectedSource !== 'all' && t.operationSource !== selectedSource) return false;
      return true;
    });
  }, [transactions, activeTab, selectedCourse, selectedUser, selectedSource]);

  const totalConsume = pool.usedQuota;
  const totalRefund = transactions.filter((t) => t.type === 'refund').reduce((sum, t) => sum + t.amount, 0);
  const totalRecharge = transactions.filter((t) => t.type === 'recharge').reduce((sum, t) => sum + t.amount, 0);
  const remainingQuota = pool.remainingQuota;

  const tabs = [
    { key: 'all', label: '全部' },
    { key: 'consume', label: '消费' },
    { key: 'refund', label: '退款' },
    { key: 'recharge', label: '充值' }
  ];

  return (
    <ScrollView className={styles.container} scrollY>
      <View className={styles.tabs}>
        {tabs.map((tab) => (
          <View
            key={tab.key}
            className={classnames(styles.tab, activeTab === tab.key && styles.activeTab)}
            onClick={() => setActiveTab(tab.key as any)}
          >
            <Text className={styles.tabText}>{tab.label}</Text>
          </View>
        ))}
      </View>

      <View className={styles.filterBar}>
        <Picker
          mode='selector'
          range={['全部课程', ...courseOptions.map(([, title]) => title)]}
          onChange={(e) => {
            const idx = Number(e.detail.value);
            if (idx === 0) setSelectedCourse('all');
            else setSelectedCourse(courseOptions[idx - 1][0]);
          }}
        >
          <View className={classnames(styles.filterChip, selectedCourse !== 'all' && styles.filterChipActive)}>
            <Text className={styles.filterChipText}>
              {selectedCourse === 'all' ? '课程' : courseOptions.find(([id]) => id === selectedCourse)?.[1] || '课程'}
            </Text>
          </View>
        </Picker>

        <Picker
          mode='selector'
          range={['全部学员', ...userOptions.map(([, name]) => name)]}
          onChange={(e) => {
            const idx = Number(e.detail.value);
            if (idx === 0) setSelectedUser('all');
            else setSelectedUser(userOptions[idx - 1][0]);
          }}
        >
          <View className={classnames(styles.filterChip, selectedUser !== 'all' && styles.filterChipActive)}>
            <Text className={styles.filterChipText}>
              {selectedUser === 'all' ? '学员' : userOptions.find(([id]) => id === selectedUser)?.[1] || '学员'}
            </Text>
          </View>
        </Picker>

        <Picker
          mode='selector'
          range={['全部类型', ...sourceOptions.map(s => operationSourceMap[s] || s)]}
          onChange={(e) => {
            const idx = Number(e.detail.value);
            if (idx === 0) setSelectedSource('all');
            else setSelectedSource(sourceOptions[idx - 1]);
          }}
        >
          <View className={classnames(styles.filterChip, selectedSource !== 'all' && styles.filterChipActive)}>
            <Text className={styles.filterChipText}>
              {selectedSource === 'all' ? '操作' : operationSourceMap[selectedSource] || '操作'}
            </Text>
          </View>
        </Picker>

        {(selectedCourse !== 'all' || selectedUser !== 'all' || selectedSource !== 'all') && (
          <View className={styles.filterReset} onClick={() => { setSelectedCourse('all'); setSelectedUser('all'); setSelectedSource('all'); }}>
            <Text className={styles.filterResetText}>重置</Text>
          </View>
        )}
      </View>

      <View className={styles.summary}>
        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>总额度</Text>
          <Text className={styles.summaryValue}>{pool.totalQuota} 课时</Text>
        </View>
        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>剩余额度</Text>
          <Text className={classnames(styles.summaryValue, styles.summaryHighlight)}>{remainingQuota} 课时</Text>
        </View>
        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>已使用</Text>
          <Text className={styles.summaryValue}>{totalConsume} 课时</Text>
        </View>
        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>已退款</Text>
          <Text className={styles.summaryValue}>{totalRefund} 课时</Text>
        </View>
        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>已充值</Text>
          <Text className={styles.summaryValue}>{totalRecharge} 课时</Text>
        </View>
        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>数据版本</Text>
          <Text className={styles.summaryValue}>v{pool.version}</Text>
        </View>
      </View>

      <View className={styles.transactionList}>
        {filteredTransactions.length > 0 ? (
          filteredTransactions.map((tx) => (
            <View key={tx.id} className={styles.transactionItem}>
              <View className={styles.txLeft}>
                <Text className={styles.txTitle}>{tx.description}</Text>
                <Text className={styles.txMeta}>
                  {tx.createdAt} · {tx.userName} · {getTransactionTypeText(tx.type)}
                </Text>
                {tx.operationSource && (
                  <Text className={styles.txSource}>
                    来源：{getOperationSourceText(tx.operationSource)}
                  </Text>
                )}
              </View>
              <View className={classnames(styles.txRight, styles[tx.type])}>
                <Text className={styles.txAmount}>
                  {tx.amount > 0 ? '+' : ''}{tx.amount}
                </Text>
                <Text className={styles.txBalance}>余额 {tx.balanceAfter}</Text>
              </View>
            </View>
          ))
        ) : (
          <View className={styles.empty}>
            <Text className={styles.emptyText}>暂无记录</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default QuotaDetailPage;
