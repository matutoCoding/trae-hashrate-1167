export const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const weekday = weekdays[date.getDay()];
  return `${month}月${day}日 ${weekday}`;
};

export const getStatusText = (status: string): string => {
  const map: Record<string, string> = {
    available: '可预约',
    booked: '已预约',
    full: '已满员',
    completed: '已完成',
    released: '已释放'
  };
  return map[status] || status;
};

export const getVideoStatusText = (status: string): string => {
  const map: Record<string, string> = {
    pending: '待点评',
    reviewing: '点评中',
    reviewed: '已点评'
  };
  return map[status] || status;
};

export const getTransactionTypeText = (type: string): string => {
  const map: Record<string, string> = {
    consume: '消费',
    refund: '退款',
    recharge: '充值',
    adjust: '调整'
  };
  return map[type] || type;
};
