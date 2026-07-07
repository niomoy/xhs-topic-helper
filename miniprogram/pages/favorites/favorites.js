/**
 * 收藏夹页
 * 展示已收藏的选题
 */
const storage = require('../../utils/storage')

Page({
  data: {
    notes: [],
    isEmpty: true
  },

  onShow() {
    this.loadFavorites()
  },

  // 加载收藏列表
  loadFavorites() {
    const favorites = storage.getFavorites()
    this.setData({
      notes: favorites,
      isEmpty: favorites.length === 0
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

  // 取消收藏
  onFavorite(e) {
    const { note } = e.detail
    storage.updateNote(note._id, { isFavorited: false })
    wx.showToast({ title: '已取消收藏', icon: 'none' })
    this.loadFavorites()
  }
})
