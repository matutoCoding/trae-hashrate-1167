import React, { useState } from 'react';
import { View, Text, ScrollView, Button, Input, Textarea } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { useClassroomStore } from '@/store/useClassroomStore';
import ClassroomCard from '@/components/ClassroomCard';
import styles from './index.module.scss';

const defaultEquipmentList = [
  '高清摄像头',
  '专业麦克风',
  '投影设备',
  '录播系统',
  '全身镜',
  '音响系统',
  '白板',
  '计时系统'
];

const ClassroomPage: React.FC = () => {
  const classrooms = useClassroomStore((s) => s.classrooms);
  const addClassroom = useClassroomStore((s) => s.addClassroom);

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    capacity: '',
    description: ''
  });
  const [selectedEquip, setSelectedEquip] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setFormData({ name: '', location: '', capacity: '', description: '' });
    setSelectedEquip([]);
  };

  const openModal = () => {
    resetForm();
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const toggleEquip = (equip: string) => {
    setSelectedEquip((prev) =>
      prev.includes(equip) ? prev.filter((e) => e !== equip) : [...prev, equip]
    );
  };

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      Taro.showToast({ title: '请输入教室名称', icon: 'none' });
      return;
    }
    if (!formData.location.trim()) {
      Taro.showToast({ title: '请输入教室位置', icon: 'none' });
      return;
    }
    const capNum = parseInt(formData.capacity, 10);
    if (!capNum || capNum <= 0) {
      Taro.showToast({ title: '请输入有效的教室容量', icon: 'none' });
      return;
    }
    if (selectedEquip.length === 0) {
      Taro.showToast({ title: '请至少选择一项设备', icon: 'none' });
      return;
    }

    setSubmitting(true);

    try {
      const newRoom = addClassroom({
        name: formData.name.trim(),
        location: formData.location.trim(),
        capacity: capNum,
        equipment: [...selectedEquip],
        description: formData.description.trim() || undefined
      });

      Taro.showToast({
        title: '建档成功',
        icon: 'success',
        duration: 1500
      });

      console.log('[Classroom] New classroom created:', newRoom.id, newRoom.name);

      setTimeout(() => {
        closeModal();
      }, 600);
    } catch (err) {
      Taro.showToast({ title: '保存失败，请重试', icon: 'none' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView className={styles.container} scrollY>
      <View className={styles.header}>
        <View className={styles.headerRow}>
          <Text className={styles.headerTitle}>🏫 教室资源</Text>
          <Button className={styles.addBtn} onClick={openModal}>
            <Text className={styles.addBtnText}>+ 建档</Text>
          </Button>
        </View>
        <Text className={styles.headerDesc}>
          所有教室均配备专业的演讲培训设备，部分教室支持录像点评功能。预约课程时会自动分配对应教室。
        </Text>
      </View>

      {classrooms.map((classroom) => (
        <ClassroomCard key={classroom.id} classroom={classroom} />
      ))}

      {classrooms.length === 0 && (
        <View className={styles.empty}>
          <Text className={styles.emptyText}>暂无教室，请点击右上角建档</Text>
        </View>
      )}

      {showModal && (
        <View className={styles.modalMask} onClick={closeModal}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>新建教室</Text>
              <Text className={styles.modalClose} onClick={closeModal}>×</Text>
            </View>

            <ScrollView className={styles.modalBody} scrollY>
              <View className={styles.formItem}>
                <Text className={styles.formLabel}>教室名称 *</Text>
                <Input
                  className={styles.formInput}
                  placeholder='如：演讲大厅A'
                  value={formData.name}
                  onInput={(e) => setFormData({ ...formData, name: e.detail.value })}
                />
              </View>

              <View className={styles.formItem}>
                <Text className={styles.formLabel}>教室位置 *</Text>
                <Input
                  className={styles.formInput}
                  placeholder='如：教学楼3层 301室'
                  value={formData.location}
                  onInput={(e) => setFormData({ ...formData, location: e.detail.value })}
                />
              </View>

              <View className={styles.formItem}>
                <Text className={styles.formLabel}>容纳人数 *</Text>
                <Input
                  className={styles.formInput}
                  type='number'
                  placeholder='如：30'
                  value={formData.capacity}
                  onInput={(e) => setFormData({ ...formData, capacity: e.detail.value })}
                />
              </View>

              <View className={styles.formItem}>
                <Text className={styles.formLabel}>教室说明</Text>
                <Textarea
                  className={styles.formTextarea}
                  placeholder='选填：简要描述教室特点和用途'
                  value={formData.description}
                  onInput={(e) => setFormData({ ...formData, description: e.detail.value })}
                  maxlength={200}
                />
              </View>

              <View className={styles.formItem}>
                <Text className={styles.formLabel}>配备设备 *</Text>
                <View className={styles.equipGrid}>
                  {defaultEquipmentList.map((equip) => (
                    <View
                      key={equip}
                      className={
                        selectedEquip.includes(equip)
                          ? `${styles.equipChip} ${styles.equipChipActive}`
                          : styles.equipChip
                      }
                      onClick={() => toggleEquip(equip)}
                    >
                      <Text className={styles.equipChipText}>
                        {selectedEquip.includes(equip) ? '✓ ' : ''}{equip}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            </ScrollView>

            <View className={styles.modalFooter}>
              <Button className={styles.cancelBtn} onClick={closeModal}>
                <Text className={styles.cancelBtnText}>取消</Text>
              </Button>
              <Button
                className={styles.submitBtn}
                onClick={handleSubmit}
                loading={submitting}
                disabled={submitting}
              >
                <Text className={styles.submitBtnText}>保存</Text>
              </Button>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

export default ClassroomPage;
