/**
 * 结果展示页
 * 调用阿里云 FC → 智谱 AI 生成笔记方案
 */
const api = require('../../utils/api')
const storage = require('../../utils/storage')

Page({
  data: {
    note: null,
    contentLines: [],
    isFavorited: false,
    loading: false,
    error: '',
    requestParams: {}
  },

  onLoad(options) {
    // 从全局数据获取参数（更稳定，避免 URL 编码问题）
    const app = getApp()
    const params = app.globalData.generateParams

    if (params && params.category) {
      this.setData({ requestParams: params })
      this.fetchResult(params)
    } else {
      this.setData({ error: '参数丢失，请返回重新填写' })
    }
  },

  // 调用 AI 生成
  async fetchResult(params) {
    this.setData({ loading: true, error: '' })

    try {
      const res = await api.generateNote(params)

      if (res.success && res.data) {
        const note = storage.addNote({
          category: params.category,
          noteType: params.noteType,
          targetAudience: params.targetAudience,
          keywords: params.keywords,
          ...res.data
        })

        const rawContent = note.content || ''

        this.setData({
          note: note,
          contentLines: rawContent.split('\n'),
          isFavorited: false,
          loading: false
        })
      } else {
        this.setData({
          error: res.error || '生成失败，请稍后重试',
          loading: false
        })
      }
    } catch (err) {
      console.error('生成失败:', err)
      this.setData({
        error: err.message || '网络连接失败，请检查网络后重试',
        loading: false
      })
    }
  },

  // 收藏 / 取消收藏
  onToggleFavorite() {
    const { note, isFavorited } = this.data
    if (!note) return

    const newState = !isFavorited
    storage.updateNote(note._id, { isFavorited: newState })
    this.setData({ isFavorited: newState })

    wx.showToast({
      title: newState ? '已收藏' : '已取消收藏',
      icon: 'none'
    })
  },

  // 重新生成
  onRegenerate() {
    const { requestParams } = this.data
    if (requestParams.category) {
      this.fetchResult(requestParams)
    }
  },

  // 一键复制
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
