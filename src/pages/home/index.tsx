import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useUserStore } from '@/store/useUserStore';
import { useQuotaStore } from '@/store/useQuotaStore';
import { useCourseStore } from '@/store/useCourseStore';
import CourseCard from '@/components/CourseCard';
import { formatDate } from '@/utils/format';
import styles from './index.module.scss';

const HomePage: React.FC = () => {
  const user = useUserStore((s) => s.user);
  const pool = useQuotaStore((s) => s.pool);
  const courses = useCourseStore((s) => s.courses);
  const myBookings = useCourseStore((s) => s.myBookings);
  const myWaitlists = useCourseStore((s) => s.myWaitlists);

  const upcomingCourses = courses.slice(0, 3);
  const myCourses = courses.filter((c) =>
    c.bookings.some((b) => myBookings.includes(b.id)) ||
    c.waitlist.some((w) => myWaitlists.includes(w.id))
  );

  const usePercent = pool.totalQuota > 0 ? (pool.usedQuota / pool.totalQuota) * 100 : 0;

  const goToPage = (url: string) => {
    if (url.startsWith('tab:')) {
      Taro.switchTab({ url: url.replace('tab:', '') });
    } else {
      Taro.navigateTo({ url });
    }
  };

  const functions = [
    { icon: '📚', label: '预约课程', url: 'tab:/pages/courses/index', color: styles.iconBlue },
    { icon: '⏳', label: '我的候补', url: '/pages/waitlist/index', color: styles.iconOrange },
    { icon: '💰', label: '额度明细', url: '/pages/quota-detail/index', color: styles.iconGreen },
    { icon: '🎬', label: '录像点评', url: '/pages/video-review/index', color: styles.iconPurple },
    { icon: '🏫', label: '教室列表', url: '/pages/classroom/index', color: styles.iconBlue },
    { icon: '🔔', label: '消息通知', url: '/pages/waitlist/index', color: styles.iconOrange },
    { icon: '📊', label: '学习统计', url: '/pages/quota-detail/index', color: styles.iconGreen },
    { icon: '⚙️', label: '设置', url: 'tab:/pages/mine/index', color: styles.iconPurple }
  ];

  return (
    <ScrollView className={styles.container} scrollY refresherEnabled refresherTriggered={false}>
      <View className={styles.header}>
        <View className={styles.userSection}>
          <Image className={styles.avatar} src={user.avatar} mode='aspectFill' />
          <View className={styles.userInfo}>
            <Text className={styles.userName}>你好，{user.name}</Text>
            <Text className={styles.userClass}>{user.className}</Text>
          </View>
        </View>
        <View className={styles.quickQuota}>
          <View className={styles.quotaRow}>
            <Text className={styles.quotaLabel}>班级共享额度</Text>
            <View>
              <Text className={styles.quotaValue}>{pool.remainingQuota}</Text>
              <Text className={styles.quotaUnit}>/ {pool.totalQuota}课时</Text>
            </View>
          </View>
          <View className={styles.quotaBar}>
            <View className={styles.quotaFill} style={{ width: `${usePercent}%` }} />
          </View>
        </View>
      </View>

      <View className={styles.contentSection}>
        <View className={styles.functionGrid}>
          {functions.map((fn, index) => (
            <View key={index} className={styles.functionItem} onClick={() => goToPage(fn.url)}>
              <View className={`${styles.functionIcon} ${fn.color}`}>
                <Text>{fn.icon}</Text>
              </View>
              <Text className={styles.functionText}>{fn.label}</Text>
            </View>
          ))}
        </View>

        {myCourses.length > 0 && (
          <View className={styles.section}>
            <View className={styles.sectionHeader}>
              <Text className={styles.sectionTitle}>我的课程</Text>
              <Text className={styles.sectionMore} onClick={() => goToPage('tab:/pages/courses/index')}>查看全部</Text>
            </View>
            {myCourses.slice(0, 2).map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </View>
        )}

        {myWaitlists.length > 0 && (
          <View className={styles.reminderCard}>
            <Text className={styles.reminderTitle}>📢 候补提醒</Text>
            <Text className={styles.reminderContent}>
              您当前有 {myWaitlists.length} 个课程在候补队列中，名额释放后将第一时间通知您补位！
            </Text>
          </View>
        )}

        <View className={styles.section}>
          <View className={styles.sectionHeader}>
            <Text className={styles.sectionTitle}>热门课程</Text>
            <Text className={styles.sectionMore} onClick={() => goToPage('tab:/pages/courses/index')}>查看全部</Text>
          </View>
          {upcomingCourses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default HomePage;
