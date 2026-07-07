/**
 * 小红书选题助手 - 小程序入口
 * 无云开发依赖，使用阿里云 FC + 本地存储
 */
App({
  onLaunch() {
    console.log('[选题助手] 启动成功')
    this.loadCustomFonts()
  },

  // 加载自定义字体
  loadCustomFonts() {
    // 标题字体（延迟加载，确保页面就绪）
    setTimeout(function () {
      wx.loadFontFace({
        family: 'TitleFont',
        source: 'url("/fonts/FZYooncheQWHJW-M.TTF")',
        success: function () {
          console.log('[字体] 标题字体 OK')
          // 字体加载后刷新当前页面标题样式
          var pages = getCurrentPages()
          if (pages.length > 0) {
            pages[pages.length - 1].setData({ fontReady: true })
          }
        },
        fail: function (err) {
          console.warn('[字体] 标题字体失败:', err.errMsg || err)
        }
      })
    }, 500)

    // 正文思源黑体
    setTimeout(function () {
      wx.loadFontFace({
        family: 'SiYuan',
        source: 'url("/fonts/SourceHanSansCN-Regular.otf")',
        success: function () {
          console.log('[字体] 思源黑体 OK')
        },
        fail: function (err) {
          console.warn('[字体] 思源黑体失败:', err.errMsg || err)
        }
      })
    }, 600)
  },

  globalData: {
    currentNote: null,
    generateParams: null
  }
})
