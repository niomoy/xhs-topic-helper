/**
 * note-card 笔记卡片组件
 * 用于历史记录、收藏夹、结果展示等场景
 */
Component({
  options: {
    multipleSlots: true
  },

  // 外部传入的属性
  properties: {
    // 笔记数据
    note: {
      type: Object,
      value: null
    },
    // 是否显示操作按钮（收藏等）
    showActions: {
      type: Boolean,
      value: false
    },
    // 是否已收藏
    isFavorited: {
      type: Boolean,
      value: false
    }
  },

  // 组件内部数据
  data: {
    // 格式化后的时间文本
    timeText: ''
  },

  // 生命周期
  lifetimes: {
    attached() {
      this.formatTime()
    }
  },

  // 属性变化监听
  observers: {
    'note.createdAt'(val) {
      this.formatTime()
    }
  },

  // 方法
  methods: {
    // 格式化时间
    formatTime() {
      const { note } = this.properties
      if (!note || !note.createdAt) {
        this.setData({ timeText: '' })
        return
      }
      const date = new Date(note.createdAt)
      const now = new Date()
      const diff = now - date
      const minutes = Math.floor(diff / 60000)
      const hours = Math.floor(diff / 3600000)
      const days = Math.floor(diff / 86400000)

      let timeText
      if (minutes < 1) {
        timeText = '刚刚'
      } else if (minutes < 60) {
        timeText = `${minutes}分钟前`
      } else if (hours < 24) {
        timeText = `${hours}小时前`
      } else if (days < 7) {
        timeText = `${days}天前`
      } else {
        const month = date.getMonth() + 1
        const day = date.getDate()
        timeText = `${month}月${day}日`
      }
      this.setData({ timeText })
    },

    // 点击卡片
    onTap() {
      this.triggerEvent('tap', { note: this.properties.note })
    },

    // 点击收藏
    onFavorite() {
      this.triggerEvent('favorite', { note: this.properties.note })
    },

    // 点击删除
    onDelete() {
      this.triggerEvent('delete', { note: this.properties.note })
    }
  }
})
