/**
 * 全局常量配置
 * 部署前需更新 FC_URL 和 PROD_MODE
 */
module.exports = {
  // 阿里云 FC 函数 URL（部署后替换为实际地址）
  FC_URL: 'https://xiaohonnote-bot-thcqkyyydu.cn-hangzhou.fcapp.run',

  // 生产模式（发布时设为 true）
  PROD_MODE: false,

  // 本地存储 Key
  STORAGE_KEYS: {
    NOTES: 'notes_list'          // 所有笔记记录
  },

  // 分页
  PAGE_SIZE: 20
}
