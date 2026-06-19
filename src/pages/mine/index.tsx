import React from 'react';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useUserStore } from '@/store/useUserStore';
import { useCourseStore } from '@/store/useCourseStore';
import { useQuotaStore } from '@/store/useQuotaStore';
import { mockVideos } from '@/data/videos';
import styles from './index.module.scss';

const MinePage: React.FC = () => {
  const user = useUserStore((s) => s.user);
  const myBookings = useCourseStore((s) => s.myBookings);
  const myWaitlists = useCourseStore((s) => s.myWaitlists);
  const pool = useQuotaStore((s) => s.pool);

  const myVideos = mockVideos.filter((v) => v.userId === user.id);
  const reviewedCount = myVideos.filter((v) => v.status === 'reviewed').length;

  const goToPage = (url: string) => {
    Taro.navigateTo({ url });
  };

  const myMenus = [
    { icon: '📚', label: '我的预约', color: styles.iconBlue, url: '/pages/courses/index' },
    { icon: '⏳', label: '我的候补', color: styles.iconOrange, url: '/pages/waitlist/index', badge: myWaitlists.length },
    { icon: '🎬', label: '我的录像', color: styles.iconGreen, url: '/pages/video-review/index' },
    { icon: '💬', label: '教师点评', color: styles.iconPurple, url: '/pages/video-review/index' }
  ];

  const systemMenus = [
    { icon: '🏫', label: '教室列表', color: styles.iconBlue, url: '/pages/classroom/index' },
    { icon: '💰', label: '额度明细', color: styles.iconOrange, url: '/pages/quota-detail/index' },
    { icon: '🔔', label: '消息通知', color: styles.iconGreen, url: '/pages/waitlist/index' },
    { icon: '⚙️', label: '设置', color: styles.iconPurple, url: '' }
  ];

  return (
    <ScrollView className={styles.container} scrollY>
      <View className={styles.header}>
        <View className={styles.profileSection}>
          <Image className={styles.avatar} src={user.avatar} mode='aspectFill' />
          <View className={styles.profileInfo}>
            <Text className={styles.userName}>{user.name}</Text>
            <Text className={styles.userClass}>{user.className} · {user.role === 'student' ? '学员' : '教师'}</Text>
            <Text className={styles.userPhone}>{user.phone}</Text>
          </View>
        </View>
      </View>

      <View className={styles.statsRow}>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{myBookings.length}</Text>
          <Text className={styles.statLabel}>预约课程</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{myVideos.length}</Text>
          <Text className={styles.statLabel}>演讲录像</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{reviewedCount}</Text>
          <Text className={styles.statLabel}>已点评</Text>
        </View>
      </View>

      <View className={styles.menuSection}>
        <View className={styles.menuCard}>
          <View className={styles.menuGroupTitle}>我的学习</View>
          {myMenus.map((menu, index) => (
            <View key={index} className={styles.menuItem} onClick={() => menu.url && goToPage(menu.url)}>
              <View className={`${styles.menuIcon} ${menu.color}`}>
                <Text>{menu.icon}</Text>
              </View>
              <Text className={styles.menuText}>{menu.label}</Text>
              {menu.badge && menu.badge > 0 && (
                <Text className={styles.menuBadge}>{menu.badge}</Text>
              )}
              <Text className={styles.menuArrow}>›</Text>
            </View>
          ))}
        </View>

        <View className={styles.menuCard}>
          <View className={styles.menuGroupTitle}>系统功能</View>
          {systemMenus.map((menu, index) => (
            <View key={index} className={styles.menuItem} onClick={() => menu.url && goToPage(menu.url)}>
              <View className={`${styles.menuIcon} ${menu.color}`}>
                <Text>{menu.icon}</Text>
              </View>
              <Text className={styles.menuText}>{menu.label}</Text>
              <Text className={styles.menuArrow}>›</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default MinePage;
