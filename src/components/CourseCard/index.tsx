import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import classnames from 'classnames';
import { Course } from '@/types/course';
import StatusBadge from '@/components/StatusBadge';
import { formatDate } from '@/utils/format';
import styles from './index.module.scss';

interface CourseCardProps {
  course: Course;
  showBooking?: boolean;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, showBooking = false }) => {
  const handleClick = () => {
    Taro.navigateTo({
      url: `/pages/course-detail/index?id=${course.id}`
    });
  };

  const progress = (course.bookedCount / course.capacity) * 100;

  return (
    <View className={styles.card} onClick={handleClick}>
      <Image className={styles.image} src={course.image} mode='aspectFill' />
      <View className={styles.content}>
        <View className={styles.header}>
          <Text className={styles.title}>{course.title}</Text>
          <StatusBadge status={course.status} size='sm' />
        </View>
        <View className={styles.meta}>
          <View className={styles.metaItem}>
            <Text className={styles.metaLabel}>时间</Text>
            <Text className={styles.metaValue}>{formatDate(course.date)} {course.startTime}-{course.endTime}</Text>
          </View>
          <View className={styles.metaItem}>
            <Text className={styles.metaLabel}>教室</Text>
            <Text className={styles.metaValue}>{course.classroom.name}</Text>
          </View>
          <View className={styles.metaItem}>
            <Text className={styles.metaLabel}>讲师</Text>
            <Text className={styles.metaValue}>{course.teacher}</Text>
          </View>
        </View>
        <View className={styles.footer}>
          <View className={styles.progressWrap}>
            <View className={styles.progressBar}>
              <View className={styles.progressFill} style={{ width: `${progress}%` }} />
            </View>
            <Text className={styles.progressText}>{course.bookedCount}/{course.capacity}人</Text>
          </View>
          <View className={styles.rightSection}>
            {course.waitlistCount > 0 && (
              <View className={styles.waitlistTag}>
                <Text className={styles.waitlistText}>候补{course.waitlistCount}人</Text>
              </View>
            )}
            <View className={styles.quotaTag}>
              <Text className={styles.quotaText}>{course.quotaCost}课时</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default CourseCard;
