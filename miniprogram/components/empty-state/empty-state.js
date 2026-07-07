/**
 * empty-state 空状态组件
 * 无数据时显示的友好提示
 */
Component({
  properties: {
    // 图标（emoji 或文字）
    icon: {
      type: String,
      value: '📭'
    },
    // 主提示文案
    title: {
      type: String,
      value: '暂无内容'
    },
    // 辅助描述文案
    description: {
      type: String,
      value: ''
    },
    // 操作按钮文案（为空则不显示按钮）
    buttonText: {
      type: String,
      value: ''
    },
    // 按钮跳转路径
    buttonUrl: {
      type: String,
      value: ''
    }
  },

  methods: {
    // 点击按钮
    onButtonTap() {
      const { buttonUrl } = this.properties
      if (buttonUrl) {
        wx.navigateTo({ url: buttonUrl })
      }
      this.triggerEvent('buttontap')
    }
  }
})
