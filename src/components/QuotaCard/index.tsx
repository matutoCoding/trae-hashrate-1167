import React from 'react';
import { View, Text } from '@tarojs/components';
import styles from './index.module.scss';

interface QuotaCardProps {
  total: number;
  used: number;
  remaining: number;
  locked?: number;
  className?: string;
}

const QuotaCard: React.FC<QuotaCardProps> = ({ total, used, remaining, locked = 0 }) => {
  const usagePercent = total > 0 ? (used / total) * 100 : 0;
  const remainingPercent = total > 0 ? (remaining / total) * 100 : 0;

  return (
    <View className={styles.card}>
      <View className={styles.header}>
        <Text className={styles.title}>共享课时额度</Text>
        <Text className={styles.subtitle}>演讲精英A班 · 班级共享</Text>
      </View>
      <View className={styles.mainQuota}>
        <Text className={styles.quotaNumber}>{remaining}</Text>
        <Text className={styles.quotaUnit}>课时</Text>
      </View>
      <View className={styles.progressWrap}>
        <View className={styles.progressBar}>
          <View
            className={styles.progressUsed}
            style={{ width: `${usagePercent}%` }}
          />
          <View
            className={styles.progressLocked}
            style={{ width: `${(locked / total) * 100}%`, left: `${usagePercent}%` }}
          />
        </View>
        <View className={styles.progressLabels}>
          <View className={styles.labelItem}>
            <View className={styles.dotUsed} />
            <Text className={styles.labelText}>已用 {used}</Text>
          </View>
          {locked > 0 && (
            <View className={styles.labelItem}>
              <View className={styles.dotLocked} />
              <Text className={styles.labelText}>锁定 {locked}</Text>
            </View>
          )}
          <View className={styles.labelItem}>
            <View className={styles.dotRemaining} />
            <Text className={styles.labelText}>剩余 {remaining}</Text>
          </View>
        </View>
      </View>
      <View className={styles.totalRow}>
        <Text className={styles.totalText}>总额度：{total}课时</Text>
      </View>
    </View>
  );
};

export default QuotaCard;
