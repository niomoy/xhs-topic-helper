/**
 * 笔记详情页
 * 查看笔记的完整内容
 */
const storage = require('../../utils/storage')

Page({
  data: {
    note: null,
    loading: true
  },

  onLoad(options) {
    const { id } = options
    // 先从全局数据获取，否则从本地存储加载
    const app = getApp()
    let note = app.globalData.currentNote

    if (!note || note._id !== id) {
      note = storage.getNoteById(id)
    }

    const rawContent = note ? note.content || '' : ''
    const htmlContent = rawContent
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\n/g, '<br/>')

    this.setData({
      note: note,
      htmlContent: htmlContent,
      loading: false
    })
  },

  // 收藏/取消收藏
  onToggleFavorite() {
    const { note } = this.data
    if (!note) return
    const newState = storage.toggleFavorite(note._id)
    note.isFavorited = newState
    this.setData({ note })
    wx.showToast({
      title: newState ? '已收藏' : '已取消收藏',
      icon: 'none'
    })
  },

  // 复制内容
  onCopy() {
    const { note } = this.data
    if (!note) return
    const text = `${note.title}\n\n${note.content}\n\n${note.tags.map(t => '#' + t).join(' ')}`
    wx.setClipboardData({
      data: text,
      success: () => {
        wx.showToast({ title: '已复制到剪贴板', icon: 'none' })
      }
    })
  }
})
