import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import { useQuotaStore } from '@/store/useQuotaStore';
import { getTransactionTypeText } from '@/utils/format';
import classnames from 'classnames';
import styles from './index.module.scss';

const QuotaDetailPage: React.FC = () => {
  const pool = useQuotaStore((s) => s.pool);
  const transactions = useQuotaStore((s) => s.transactions);
  const [activeTab, setActiveTab] = useState<'all' | 'consume' | 'refund' | 'recharge'>('all');

  const filteredTransactions = useMemo(() => {
    if (activeTab === 'all') return transactions;
    return transactions.filter((t) => t.type === activeTab);
  }, [transactions, activeTab]);

  const totalConsume = transactions.filter((t) => t.type === 'consume').reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const totalRefund = transactions.filter((t) => t.type === 'refund').reduce((sum, t) => sum + t.amount, 0);
  const totalRecharge = transactions.filter((t) => t.type === 'recharge').reduce((sum, t) => sum + t.amount, 0);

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

      <View className={styles.summary}>
        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>总额度</Text>
          <Text className={styles.summaryValue}>{pool.totalQuota} 课时</Text>
        </View>
        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>剩余额度</Text>
          <Text className={classnames(styles.summaryValue, styles.summaryHighlight)}>{pool.remainingQuota} 课时</Text>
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
