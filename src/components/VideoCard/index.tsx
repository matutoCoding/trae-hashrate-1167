import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { VideoReview } from '@/types/video';
import StatusBadge from '@/components/StatusBadge';
import { formatDuration } from '@/utils/format';
import styles from './index.module.scss';

interface VideoCardProps {
  video: VideoReview;
}

const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  const handleClick = () => {
    Taro.navigateTo({
      url: `/pages/video-review/index?id=${video.id}`
    });
  };

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.imageWrap}>
        <Image className={styles.thumbnail} src={video.thumbnail} mode='aspectFill' />
        <View className={styles.durationBadge}>
          <Text className={styles.durationText}>{formatDuration(video.duration)}</Text>
        </View>
      </View>
      <View className={styles.content}>
        <View className={styles.header}>
          <Text className={styles.title}>{video.title}</Text>
          <StatusBadge status={video.status} size='sm' />
        </View>
        <Text className={styles.course}>{video.courseTitle}</Text>
        <View className={styles.footer}>
          <Text className={styles.uploadTime}>{video.uploadedAt}</Text>
          {video.reviewScore !== null && (
            <View className={styles.score}>
              <Text className={styles.scoreLabel}>评分</Text>
              <Text className={styles.scoreValue}>{video.reviewScore}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default VideoCard;
