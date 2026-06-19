import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import { Classroom } from '@/types/course';
import styles from './index.module.scss';

interface ClassroomCardProps {
  classroom: Classroom;
}

const ClassroomCard: React.FC<ClassroomCardProps> = ({ classroom }) => {
  return (
    <View className={styles.card}>
      <Image className={styles.image} src={classroom.image} mode='aspectFill' />
      <View className={styles.content}>
        <View className={styles.header}>
          <Text className={styles.name}>{classroom.name}</Text>
          <View className={styles.capacity}>
            <Text className={styles.capacityText}>容纳{classroom.capacity}人</Text>
          </View>
        </View>
        <Text className={styles.location}>{classroom.location}</Text>
        <View className={styles.equipmentWrap}>
          {classroom.equipment.slice(0, 4).map((item, index) => (
            <View key={index} className={styles.equipmentTag}>
              <Text className={styles.equipmentText}>{item}</Text>
            </View>
          ))}
        </View>
        <Text className={styles.description}>{classroom.description}</Text>
      </View>
    </View>
  );
};

export default ClassroomCard;
