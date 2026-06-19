import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import { mockVideos } from '@/data/videos';
import { useUserStore } from '@/store/useUserStore';
import VideoCard from '@/components/VideoCard';
import classnames from 'classnames';
import styles from './index.module.scss';

const VideoReviewPage: React.FC = () => {
  const user = useUserStore((s) => s.user);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'reviewed'>('all');

  const myVideos = useMemo(() => {
    return mockVideos.filter((v) => v.userId === user.id);
  }, [user.id]);

  const filteredVideos = useMemo(() => {
    if (activeTab === 'all') return myVideos;
    if (activeTab === 'pending') return myVideos.filter((v) => v.status !== 'reviewed');
    return myVideos.filter((v) => v.status === 'reviewed');
  }, [myVideos, activeTab]);

  const tabs = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待点评' },
    { key: 'reviewed', label: '已点评' }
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

      {filteredVideos.length > 0 ? (
        filteredVideos.map((video) => <VideoCard key={video.id} video={video} />)
      ) : (
        <View className={styles.empty}>
          <Text className={styles.emptyText}>暂无录像</Text>
        </View>
      )}
    </ScrollView>
  );
};

export default VideoReviewPage;
