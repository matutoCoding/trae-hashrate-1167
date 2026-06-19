import React, { useState, useMemo } from 'react';
import { View, Text, Image, ScrollView, Button } from '@tarojs/components';
import Taro, { useRouter } from '@tarojs/taro';
import { useCourseStore } from '@/store/useCourseStore';
import { useQuotaStore } from '@/store/useQuotaStore';
import { useUserStore } from '@/store/useUserStore';
import StatusBadge from '@/components/StatusBadge';
import { formatDate } from '@/utils/format';
import classnames from 'classnames';
import styles from './index.module.scss';

const CourseDetailPage: React.FC = () => {
  const router = useRouter();
  const courseId = router.params.id as string;

  const getCourseById = useCourseStore((s) => s.getCourseById);
  const bookCourse = useCourseStore((s) => s.bookCourse);
  const joinWaitlist = useCourseStore((s) => s.joinWaitlist);
  const myBookings = useCourseStore((s) => s.myBookings);
  const myWaitlists = useCourseStore((s) => s.myWaitlists);

  const pool = useQuotaStore((s) => s.pool);
  const user = useUserStore((s) => s.user);

  const course = getCourseById(courseId);
  const [booking, setBooking] = useState(false);

  const isBooked = useMemo(() => {
    if (!course) return false;
    return course.bookings.some((b) => myBookings.includes(b.id));
  }, [course, myBookings]);

  const isInWaitlist = useMemo(() => {
    if (!course) return false;
    return course.waitlist.some((w) => myWaitlists.includes(w.id));
  }, [course, myWaitlists]);

  const handleBook = async () => {
    if (!course || booking) return;

    if (pool.remainingQuota < course.quotaCost) {
      Taro.showToast({ title: '额度不足', icon: 'none' });
      return;
    }

    setBooking(true);
    const success = await bookCourse(course.id, user.id, user.name);
    setBooking(false);

    if (success) {
      Taro.showToast({ title: '预约成功', icon: 'success' });
    } else {
      Taro.showToast({ title: '预约失败，请重试', icon: 'none' });
    }
  };

  const handleJoinWaitlist = () => {
    if (!course) return;
    const success = joinWaitlist(course.id, user.id, user.name);
    if (success) {
      Taro.showToast({ title: '已加入候补队列', icon: 'success' });
    } else {
      Taro.showToast({ title: '已在候补队列中', icon: 'none' });
    }
  };

  if (!course) {
    return (
      <View className={styles.container}>
        <Text>课程不存在</Text>
      </View>
    );
  }

  const canBook = !isBooked && course.status !== 'full' && course.bookedCount < course.capacity;
  const canWaitlist = !isInWaitlist && !isBooked && (course.status === 'full' || course.bookedCount >= course.capacity);

  return (
    <ScrollView className={styles.container} scrollY>
      <Image className={styles.banner} src={course.image} mode='aspectFill' />

      <View className={styles.content}>
        <View className={styles.headerCard}>
          <View className={styles.titleRow}>
            <Text className={styles.title}>{course.title}</Text>
            <StatusBadge status={course.status} />
          </View>
          <View className={styles.tags}>
            {course.tags.map((tag, index) => (
              <View key={index} className={styles.tag}>
                <Text className={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
          <View className={styles.infoGrid}>
            <View className={styles.infoItem}>
              <View className={styles.infoIcon}>
                <Text>📅</Text>
              </View>
              <View className={styles.infoContent}>
                <Text className={styles.infoLabel}>上课时间</Text>
                <Text className={styles.infoValue}>{formatDate(course.date)}</Text>
              </View>
            </View>
            <View className={styles.infoItem}>
              <View className={styles.infoIcon}>
                <Text>⏰</Text>
              </View>
              <View className={styles.infoContent}>
                <Text className={styles.infoLabel}>课时时长</Text>
                <Text className={styles.infoValue}>{course.startTime} - {course.endTime}</Text>
              </View>
            </View>
            <View className={styles.infoItem}>
              <View className={styles.infoIcon}>
                <Text>📍</Text>
              </View>
              <View className={styles.infoContent}>
                <Text className={styles.infoLabel}>上课教室</Text>
                <Text className={styles.infoValue}>{course.classroom.name}</Text>
              </View>
            </View>
            <View className={styles.infoItem}>
              <View className={styles.infoIcon}>
                <Text>👥</Text>
              </View>
              <View className={styles.infoContent}>
                <Text className={styles.infoLabel}>预约情况</Text>
                <Text className={styles.infoValue}>{course.bookedCount}/{course.capacity}人</Text>
              </View>
            </View>
          </View>
        </View>

        <View className={styles.teacherSection}>
          <Text className={styles.sectionTitle}>授课讲师</Text>
          <View className={styles.teacherCard}>
            <Image className={styles.teacherAvatar} src={course.teacherAvatar} mode='aspectFill' />
            <View className={styles.teacherInfo}>
              <Text className={styles.teacherName}>{course.teacher}</Text>
              <Text className={styles.teacherRole}>资深演讲培训讲师</Text>
            </View>
          </View>
        </View>

        <View className={styles.descSection}>
          <Text className={styles.sectionTitle}>课程介绍</Text>
          <Text className={styles.descText}>{course.description}</Text>
        </View>

        <View className={styles.classroomSection}>
          <Text className={styles.sectionTitle}>教室信息</Text>
          <Image className={styles.classroomImage} src={course.classroom.image} mode='aspectFill' />
          <Text className={styles.classroomName}>{course.classroom.name}</Text>
          <Text className={styles.classroomLocation}>{course.classroom.location} · 容纳{course.classroom.capacity}人</Text>
          <View className={styles.equipmentRow}>
            {course.classroom.equipment.map((eq, index) => (
              <View key={index} className={styles.equipmentTag}>
                <Text className={styles.equipmentText}>{eq}</Text>
              </View>
            ))}
          </View>
        </View>

        {course.waitlistCount > 0 && (
          <View className={styles.waitlistSection}>
            <View className={styles.waitlistHeader}>
              <Text className={styles.sectionTitle}>候补队列</Text>
              <Text className={styles.waitlistCount}>共 {course.waitlistCount} 人候补</Text>
            </View>
            {course.waitlist.filter(w => w.status !== 'confirmed').map((item) => (
              <View key={item.id} className={styles.waitlistItem}>
                <View className={styles.waitlistPosition}>
                  <Text className={styles.waitlistPositionText}>{item.position}</Text>
                </View>
                <Text className={styles.waitlistName}>{item.userName}</Text>
                <StatusBadge status={item.status} size='sm' />
              </View>
            ))}
          </View>
        )}
      </View>

      <View className={styles.bottomBar}>
        <View className={styles.quotaInfo}>
          <Text className={styles.quotaLabel}>课时消耗</Text>
          <Text className={styles.quotaValue}>
            {course.quotaCost}<Text className={styles.quotaUnit}>课时 (余额 {pool.remainingQuota})</Text>
          </Text>
        </View>
        {isBooked ? (
          <Button className={classnames(styles.btn, styles.disabledBtn)} disabled>
            <Text className={styles.btnText}>已预约</Text>
          </Button>
        ) : canBook ? (
          <Button className={classnames(styles.btn, styles.primaryBtn)} onClick={handleBook} loading={booking}>
            <Text className={styles.btnText}>立即预约</Text>
          </Button>
        ) : isInWaitlist ? (
          <Button className={classnames(styles.btn, styles.disabledBtn)} disabled>
            <Text className={styles.btnText}>候补中</Text>
          </Button>
        ) : canWaitlist ? (
          <Button className={classnames(styles.btn, styles.secondaryBtn)} onClick={handleJoinWaitlist}>
            <Text className={styles.btnText}>加入候补</Text>
          </Button>
        ) : (
          <Button className={classnames(styles.btn, styles.disabledBtn)} disabled>
            <Text className={styles.btnText}>已满员</Text>
          </Button>
        )}
      </View>
    </ScrollView>
  );
};

export default CourseDetailPage;
