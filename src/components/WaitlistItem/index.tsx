import React, { useState, useEffect } from 'react';
import { View, Text, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { WaitlistItem as WaitlistItemType } from '@/types/course';
import StatusBadge from '@/components/StatusBadge';
import { useCourseStore } from '@/store/useCourseStore';
import { useUserStore } from '@/store/useUserStore';
import styles from './index.module.scss';

interface WaitlistItemProps {
  item: WaitlistItemType;
  courseTitle?: string;
  courseDate?: string;
  courseTime?: string;
  onCancel?: (id: string) => void;
  onConfirmed?: () => void;
}

const WaitlistItem: React.FC<WaitlistItemProps> = ({
  item,
  courseTitle,
  courseDate,
  courseTime,
  onCancel,
  onConfirmed
}) => {
  const [confirming, setConfirming] = useState(false);
  const [remainingMinutes, setRemainingMinutes] = useState<number | null>(null);
  const user = useUserStore((s) => s.user);
  const confirmWaitlist = useCourseStore((s) => s.confirmWaitlist);

  useEffect(() => {
    if (item.status === 'notified' && item.confirmDeadline) {
      const calcRemaining = () => {
        const diff = new Date(item.confirmDeadline!).getTime() - Date.now();
        return Math.max(0, Math.ceil(diff / 60000));
      };
      setRemainingMinutes(calcRemaining());
      const timer = setInterval(() => {
        const mins = calcRemaining();
        setRemainingMinutes(mins);
        if (mins <= 0) clearInterval(timer);
      }, 10000);
      return () => clearInterval(timer);
    }
    setRemainingMinutes(null);
  }, [item.status, item.confirmDeadline]);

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

  const handleConfirm = async () => {
    if (confirming) return;
    if (remainingMinutes !== null && remainingMinutes <= 0) {
      Taro.showToast({ title: '确认已超时', icon: 'none' });
      return;
    }
    setConfirming(true);

    try {
      const success = await confirmWaitlist(
        item.courseId,
        item.id,
        user.id,
        user.name
      );

      if (success) {
        Taro.showToast({
          title: '补位成功',
          icon: 'success',
          duration: 2000
        });
        if (onConfirmed) {
          setTimeout(() => onConfirmed(), 500);
        }
      } else {
        Taro.showToast({
          title: '补位失败，请稍后重试',
          icon: 'none',
          duration: 2000
        });
      }
    } catch (err) {
      Taro.showToast({
        title: '系统异常',
        icon: 'none'
      });
    } finally {
      setConfirming(false);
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
            <Text className={styles.notifyText}>
              🎉 您已获得补位机会，请尽快确认！
              {remainingMinutes !== null && remainingMinutes > 0 && (
                ` 剩余${remainingMinutes}分钟`
              )}
              {remainingMinutes !== null && remainingMinutes <= 0 && ' 已超时'}
            </Text>
          </View>
        )}
        {item.status === 'expired' && (
          <View className={styles.expiredBanner}>
            <Text className={styles.expiredText}>⌛ 补位确认已超时，名额已让给下一位</Text>
          </View>
        )}
      </View>
      <View className={styles.rightSection}>
        {item.status === 'waiting' && (
          <Button className={styles.cancelBtn} onClick={handleCancel}>
            <Text className={styles.cancelBtnText}>取消</Text>
          </Button>
        )}
        {item.status === 'notified' && remainingMinutes !== null && remainingMinutes > 0 && (
          <Button className={styles.confirmBtn} onClick={handleConfirm} loading={confirming}>
            <Text className={styles.confirmBtnText}>{confirming ? '处理中' : '确认'}</Text>
          </Button>
        )}
      </View>
    </View>
  );
};

export default WaitlistItem;
