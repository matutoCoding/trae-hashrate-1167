import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import { useCourseStore } from '@/store/useCourseStore';
import CourseCard from '@/components/CourseCard';
import { formatDate } from '@/utils/format';
import classnames from 'classnames';
import styles from './index.module.scss';

const CoursesPage: React.FC = () => {
  const courses = useCourseStore((s) => s.courses);
  const myBookings = useCourseStore((s) => s.myBookings);
  const myWaitlists = useCourseStore((s) => s.myWaitlists);

  const [activeTab, setActiveTab] = useState<'all' | 'my' | 'waitlist'>('all');
  const [activeDate, setActiveDate] = useState<string>('all');

  const dates = useMemo(() => {
    const dateSet = new Set<string>();
    courses.forEach((c) => dateSet.add(c.date));
    return ['all', ...Array.from(dateSet)];
  }, [courses]);

  const filteredCourses = useMemo(() => {
    let result = courses;

    if (activeDate !== 'all') {
      result = result.filter((c) => c.date === activeDate);
    }

    if (activeTab === 'my') {
      result = result.filter((c) => c.bookings.some((b) => myBookings.includes(b.id)));
    } else if (activeTab === 'waitlist') {
      result = result.filter((c) => c.waitlist.some((w) => myWaitlists.includes(w.id)));
    }

    return result;
  }, [courses, activeTab, activeDate, myBookings, myWaitlists]);

  const getDateText = (date: string) => {
    if (date === 'all') return { day: '全部', date: '' };
    const d = new Date(date);
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    return {
      day: '周' + weekdays[d.getDay()],
      date: `${d.getMonth() + 1}/${d.getDate()}`
    };
  };

  const tabs = [
    { key: 'all', label: '全部课程' },
    { key: 'my', label: '我的预约' },
    { key: 'waitlist', label: '我的候补' }
  ];

  return (
    <ScrollView className={styles.container} scrollY>
      <View className={styles.tabs}>
        {tabs.map((tab) => (
          <View
            key={tab.key}
            className={classnames(styles.tab, activeTab === tab.key && styles.activeTab)}
            onClick={() => setActiveTab(tab.key as any)}
          >
            <Text className={styles.tabText}>{tab.label}</Text>
          </View>
        ))}
      </View>

      <ScrollView className={styles.dateFilter} scrollX enhanced showScrollbar={false}>
        {dates.map((date) => {
          const { day, date: dateText } = getDateText(date);
          return (
            <View
              key={date}
              className={classnames(styles.dateItem, activeDate === date && styles.activeDate)}
              onClick={() => setActiveDate(date)}
            >
              <Text className={styles.dayText}>{day}</Text>
              {dateText && <Text className={styles.dateText}>{dateText}</Text>}
            </View>
          );
        })}
      </ScrollView>

      <View className={styles.listSection}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>课程列表</Text>
          <Text className={styles.sectionCount}>共 {filteredCourses.length} 节</Text>
        </View>
        {filteredCourses.length > 0 ? (
          filteredCourses.map((course) => <CourseCard key={course.id} course={course} />)
        ) : (
          <View className={styles.empty}>
            <Text className={styles.emptyText}>暂无课程</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default CoursesPage;
