/**
 * API 调用封装
 * 调用阿里云 FC 函数，对接智谱 AI
 */
const constants = require('./constants')
const FC_URL = constants.FC_URL

/**
 * 通用 HTTP 请求
 */
function request(method, data) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: FC_URL,
      method: method,
      data: data,
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data)
        } else {
          reject({
            code: res.statusCode,
            message: (res.data && res.data.error) || '请求失败'
          })
        }
      },
      fail: (err) => {
        reject({
          code: -1,
          message: '网络连接失败，请检查网络后重试'
        })
      }
    })
  })
}

/**
 * 调用 AI 生成笔记
 * @param {Object} params - { category, noteType, targetAudience, keywords }
 * @returns {Promise<Object>} { success, data: { title, coverDescription, hook, content, tags } }
 */
function generateNote(params) {
  return request('POST', params)
}

module.exports = {
  generateNote
}
