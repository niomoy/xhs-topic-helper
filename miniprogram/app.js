/**
 * 小红书选题助手 - 小程序入口
 * 无云开发依赖，使用阿里云 FC + 本地存储
 */
App({
  onLaunch() {
    console.log('[选题助手] 启动成功')
  },

  globalData: {
    // 当前查看的笔记（跨页面传递）
    currentNote: null
  }
})
