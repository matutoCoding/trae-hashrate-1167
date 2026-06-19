import React from 'react';
import { View, Text } from '@tarojs/components';
import classnames from 'classnames';
import styles from './index.module.scss';

interface StatusBadgeProps {
  status: 'available' | 'booked' | 'full' | 'completed' | 'released' | 'waiting' | 'notified' | 'confirmed' | 'expired' | 'pending' | 'reviewing' | 'reviewed';
  text?: string;
  size?: 'sm' | 'md';
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, text, size = 'md' }) => {
  const getDefaultText = () => {
    const map: Record<string, string> = {
      available: '可预约',
      booked: '已预约',
      full: '已满员',
      completed: '已完成',
      released: '已释放',
      waiting: '候补中',
      notified: '补位通知',
      confirmed: '已确认',
      expired: '已过期',
      pending: '待点评',
      reviewing: '点评中',
      reviewed: '已点评'
    };
    return text || map[status] || status;
  };

  return (
    <View className={classnames(styles.badge, styles[status], styles[size])}>
      <Text className={styles.badgeText}>{getDefaultText()}</Text>
    </View>
  );
};

export default StatusBadge;
