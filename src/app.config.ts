export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/courses/index',
    'pages/quota/index',
    'pages/mine/index',
    'pages/course-detail/index',
    'pages/video-review/index',
    'pages/waitlist/index',
    'pages/classroom/index',
    'pages/quota-detail/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#2563eb',
    navigationBarTitleText: '口才演讲培训',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#94a3b8',
    selectedColor: '#2563eb',
    backgroundColor: '#ffffff',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页'
      },
      {
        pagePath: 'pages/courses/index',
        text: '课程'
      },
      {
        pagePath: 'pages/quota/index',
        text: '额度'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})
