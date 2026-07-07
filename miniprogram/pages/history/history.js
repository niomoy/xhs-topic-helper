/**
 * 历史记录页
 * 展示所有生成的历史记录
 */
const storage = require('../../utils/storage')

Page({
  data: {
    notes: [],
    isEmpty: true
  },

  onShow() {
    this.loadHistory()
  },

  // 加载历史记录
  loadHistory() {
    const notes = storage.getHistory()
    this.setData({
      notes: notes,
      isEmpty: notes.length === 0
    })
  },

  // 查看详情
  onViewDetail(e) {
    const { note } = e.detail
    const app = getApp()
    app.globalData.currentNote = note
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + note._id
    })
  },

  // 删除
  onDelete(e) {
    const { note } = e.detail
    wx.showModal({
      title: '确认删除',
      content: '删除后无法恢复',
      confirmColor: '#C0504D',
      success: (res) => {
        if (res.confirm) {
          storage.deleteNote(note._id)
          this.loadHistory()
          wx.showToast({ title: '已删除', icon: 'none' })
        }
      }
    })
  }
})
