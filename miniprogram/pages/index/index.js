/**
 * 创作页 - 首页
 * 用户输入领域、笔记类型、目标人群等信息
 */
Page({
  data: {
    category: '',
    noteType: '',
    targetAudience: '',
    keywords: '',
    noteTypes: [
      { label: '教程攻略', value: '教程攻略' },
      { label: '测评对比', value: '测评对比' },
      { label: '合集清单', value: '合集清单' },
      { label: '观点共鸣', value: '观点共鸣' },
      { label: '避坑省钱', value: '避坑省钱' },
      { label: '生活分享', value: '生活分享' },
      { label: '好物推荐', value: '好物推荐' },
      { label: 'VLOG日常', value: 'VLOG日常' },
      { label: '探店打卡', value: '探店打卡' },
      { label: '穿搭OOTD', value: '穿搭OOTD' },
      { label: '美妆护肤', value: '美妆护肤' },
      { label: '美食食谱', value: '美食食谱' },
      { label: '旅行攻略', value: '旅行攻略' },
      { label: '家居装修', value: '家居装修' },
      { label: '健身运动', value: '健身运动' },
      { label: '情感故事', value: '情感故事' },
      { label: '职场成长', value: '职场成长' },
      { label: '学习干货', value: '学习干货' },
      { label: '开箱体验', value: '开箱体验' },
      { label: '经验分享', value: '经验分享' }
    ],
    selectedNoteType: '',
    logoBouncing: false
  },

  onLoad() {},

  // 点击 Logo 弹跳
  onLogoTap() {
    this.setData({ logoBouncing: true })
    setTimeout(() => {
      this.setData({ logoBouncing: false })
    }, 600)
  },

  // 监听输入
  onInputChange(e) {
    const { field } = e.currentTarget.dataset
    this.setData({ [field]: e.detail.value })
  },

  // 选择笔记类型
  onNoteTypeSelect(e) {
    const { value } = e.currentTarget.dataset
    this.setData({ selectedNoteType: value })
  },

  // 生成选题
  onGenerate() {
    const { category, selectedNoteType, targetAudience, keywords } = this.data

    // 参数校验
    if (!category.trim()) {
      wx.showToast({ title: '请填写创作领域', icon: 'none' })
      return
    }
    if (!selectedNoteType) {
      wx.showToast({ title: '请选择笔记类型', icon: 'none' })
      return
    }

    // 通过全局数据传递参数（避免 URL 编码问题）
    const app = getApp()
    app.globalData.generateParams = {
      category: category.trim(),
      noteType: selectedNoteType,
      targetAudience: targetAudience.trim(),
      keywords: keywords.trim()
    }

    wx.navigateTo({
      url: '/pages/result/result'
    })
  }
})
