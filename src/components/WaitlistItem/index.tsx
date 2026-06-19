import React from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { WaitlistItem as WaitlistItemType } from '@/types/course';
import StatusBadge from '@/components/StatusBadge';
import styles from './index.module.scss';

interface WaitlistItemProps {
  item: WaitlistItemType;
  courseTitle?: string;
  courseDate?: string;
  courseTime?: string;
  onCancel?: (id: string) => void;
}

const WaitlistItem: React.FC<WaitlistItemProps> = ({
  item,
  courseTitle,
  courseDate,
  courseTime,
  onCancel
}) => {
  const handleCancel = () => {
    if (onCancel) {
      Taro.showModal({
        title: '确认取消候补',
        content: '确定要取消该课程的候补吗？',
        success: (res) => {
          if (res.confirm) {
            onCancel(item.id);
          }
        }
      });
    }
  };

  const handleGoCourse = () => {
    Taro.navigateTo({
      url: `/pages/course-detail/index?id=${item.courseId}`
    });
  };

  return (
    <View className={styles.item}>
      <View className={styles.leftSection}>
        <View className={styles.positionBadge}>
          <Text className={styles.positionText}>{item.position}</Text>
        </View>
      </View>
      <View className={styles.middleSection} onClick={handleGoCourse}>
        <View className={styles.header}>
          <Text className={styles.courseTitle}>{courseTitle || '课程详情'}</Text>
          <StatusBadge status={item.status} size='sm' />
        </View>
        {courseDate && (
          <View className={styles.meta}>
            <Text className={styles.metaText}>{courseDate}</Text>
            {courseTime && <Text className={styles.metaText}> · {courseTime}</Text>}
          </View>
        )}
        <View className={styles.meta}>
          <Text className={styles.metaText}>候补人：{item.userName}</Text>
        </View>
        <Text className={styles.joinedAt}>候补时间：{item.joinedAt}</Text>
        {item.status === 'notified' && (
          <View className={styles.notifyBanner}>
            <Text className={styles.notifyText}>🎉 您已获得补位机会，请尽快确认！</Text>
          </View>
        )}
      </View>
      <View className={styles.rightSection}>
        {item.status === 'waiting' && (
          <Button className={styles.cancelBtn} onClick={handleCancel}>
            <Text className={styles.cancelBtnText}>取消</Text>
          </Button>
        )}
        {item.status === 'notified' && (
          <Button className={styles.confirmBtn}>
            <Text className={styles.confirmBtnText}>确认</Text>
          </Button>
        )}
      </View>
    </View>
  );
};

export default WaitlistItem;
