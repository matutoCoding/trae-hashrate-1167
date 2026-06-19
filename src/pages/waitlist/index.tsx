import React, { useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import { useCourseStore } from '@/store/useCourseStore';
import { useUserStore } from '@/store/useUserStore';
import WaitlistItem from '@/components/WaitlistItem';
import { formatDate } from '@/utils/format';
import styles from './index.module.scss';

const WaitlistPage: React.FC = () => {
  const courses = useCourseStore((s) => s.courses);
  const myWaitlists = useCourseStore((s) => s.myWaitlists);
  const cancelWaitlist = useCourseStore((s) => s.cancelWaitlist);
  const user = useUserStore((s) => s.user);

  const myWaitlistItems = useMemo(() => {
    const items: Array<{
      item: any;
      courseId: string;
      courseTitle: string;
      courseDate: string;
      courseTime: string;
    }> = [];

    courses.forEach((course) => {
      course.waitlist.forEach((w) => {
        if (myWaitlists.includes(w.id)) {
          items.push({
            item: w,
            courseId: course.id,
            courseTitle: course.title,
            courseDate: formatDate(course.date),
            courseTime: `${course.startTime}-${course.endTime}`
          });
        }
      });
    });

    return items;
  }, [courses, myWaitlists]);

  const handleCancel = (courseId: string, waitlistId: string) => {
    cancelWaitlist(courseId, waitlistId);
  };

  return (
    <ScrollView className={styles.container} scrollY>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>🔔 候补补位说明</Text>
        <Text className={styles.headerDesc}>
          当有预约用户超时未签到或取消预约时，系统会自动释放名额，并按候补顺序通知您补位。请保持消息畅通！
        </Text>
      </View>

      {myWaitlistItems.length > 0 ? (
        myWaitlistItems.map(({ item, courseId, courseTitle, courseDate, courseTime }) => (
          <WaitlistItem
            key={item.id}
            item={item}
            courseTitle={courseTitle}
            courseDate={courseDate}
            courseTime={courseTime}
            onCancel={(id) => handleCancel(courseId, id)}
          />
        ))
      ) : (
        <View className={styles.empty}>
          <Text className={styles.emptyText}>暂无候补记录</Text>
        </View>
      )}
    </ScrollView>
  );
};

export default WaitlistPage;
