import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useQuotaStore } from '@/store/useQuotaStore';
import QuotaCard from '@/components/QuotaCard';
import { getTransactionTypeText } from '@/utils/format';
import classnames from 'classnames';
import styles from './index.module.scss';

const QuotaPage: React.FC = () => {
  const pool = useQuotaStore((s) => s.pool);
  const transactions = useQuotaStore((s) => s.transactions);

  const recentTransactions = transactions.slice(0, 5);

  const goToDetail = () => {
    Taro.navigateTo({ url: '/pages/quota-detail/index' });
  };

  return (
    <ScrollView className={styles.container} scrollY>
      <QuotaCard
        total={pool.totalQuota}
        used={pool.usedQuota}
        remaining={pool.remainingQuota}
        locked={pool.lockedQuota}
      />

      <View className={styles.statsRow}>
        <View className={classnames(styles.statCard, styles.primary)}>
          <Text className={styles.statLabel}>已使用</Text>
          <Text className={styles.statValue}>
            {pool.usedQuota}<Text className={styles.statUnit}>课时</Text>
          </Text>
        </View>
        <View className={classnames(styles.statCard, styles.success)}>
          <Text className={styles.statLabel}>已预约锁定</Text>
          <Text className={styles.statValue}>
            {pool.lockedQuota}<Text className={styles.statUnit}>课时</Text>
          </Text>
        </View>
      </View>

      <View className={styles.tipCard}>
        <Text className={styles.tipTitle}>🔒 并发扣减说明</Text>
        <Text className={styles.tipContent}>
          班级共享额度采用分布式锁机制，多人同时约课时自动加锁，确保余额实时一致，不会超扣、错扣。
        </Text>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>额度变动记录</Text>
          <Text className={styles.sectionMore} onClick={goToDetail}>查看全部</Text>
        </View>
        <View className={styles.transactionList}>
          {recentTransactions.length > 0 ? (
            recentTransactions.map((tx) => (
            <View key={tx.id} className={styles.transactionItem}>
              <View className={styles.txLeft}>
                <Text className={styles.txTitle}>{tx.description}</Text>
                <Text className={styles.txTime}>{tx.createdAt} · {tx.userName}</Text>
              </View>
              <View className={classnames(styles.txRight, styles[tx.type])}>
                <Text className={styles.txAmount}>
                  {tx.amount > 0 ? '+' : ''}{tx.amount}
                </Text>
                <Text className={styles.txType}>{getTransactionTypeText(tx.type)}</Text>
              </View>
            </View>
          ))
        ) : (
          <View className={styles.empty}>
            <Text className={styles.emptyText}>暂无变动记录</Text>
          </View>
        )}
        </View>
      </View>
    </ScrollView>
  );
};

export default QuotaPage;
