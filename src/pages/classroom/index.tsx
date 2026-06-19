import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import { mockClassrooms } from '@/data/classrooms';
import ClassroomCard from '@/components/ClassroomCard';
import styles from './index.module.scss';

const ClassroomPage: React.FC = () => {
  return (
    <ScrollView className={styles.container} scrollY>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>🏫 教室资源</Text>
        <Text className={styles.headerDesc}>
          所有教室均配备专业的演讲培训设备，部分教室支持录像点评功能。预约课程时会自动分配对应教室。
        </Text>
      </View>

      {mockClassrooms.map((classroom) => (
        <ClassroomCard key={classroom.id} classroom={classroom} />
      ))}
    </ScrollView>
  );
};

export default ClassroomPage;
