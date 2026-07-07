/**
 * 本地存储操作
 * 替代云数据库，使用 wx.Storage 持久化数据
 */
const constants = require('./constants')
const NOTES_KEY = constants.STORAGE_KEYS.NOTES

/**
 * 获取所有笔记
 * @returns {Array}
 */
function getAllNotes() {
  try {
    return wx.getStorageSync(NOTES_KEY) || []
  } catch (e) {
    return []
  }
}

/**
 * 保存所有笔记
 * @param {Array} notes
 */
function saveAllNotes(notes) {
  try {
    wx.setStorageSync(NOTES_KEY, notes)
  } catch (e) {
    console.error('保存失败:', e)
  }
}

/**
 * 添加一条笔记
 * @param {Object} note
 * @returns {Object} 带 _id 的笔记
 */
function addNote(note) {
  const notes = getAllNotes()
  const newNote = {
    ...note,
    _id: 'note_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8),
    isFavorited: false,
    createdAt: new Date().toISOString()
  }
  notes.unshift(newNote)
  saveAllNotes(notes)
  return newNote
}

/**
 * 根据 ID 获取笔记
 * @param {string} id
 * @returns {Object|null}
 */
function getNoteById(id) {
  const notes = getAllNotes()
  return notes.find(n => n._id === id) || null
}

/**
 * 更新笔记（收藏状态等）
 * @param {string} id
 * @param {Object} updates
 */
function updateNote(id, updates) {
  const notes = getAllNotes()
  const index = notes.findIndex(n => n._id === id)
  if (index !== -1) {
    notes[index] = { ...notes[index], ...updates }
    saveAllNotes(notes)
    return notes[index]
  }
  return null
}

/**
 * 删除笔记
 * @param {string} id
 */
function deleteNote(id) {
  const notes = getAllNotes().filter(n => n._id !== id)
  saveAllNotes(notes)
}

/**
 * 获取历史记录（按时间倒序）
 * @param {number} skip
 * @param {number} limit
 * @returns {Array}
 */
function getHistory(skip = 0, limit = 20) {
  const notes = getAllNotes()
  return notes.slice(skip, skip + limit)
}

/**
 * 获取收藏列表
 * @returns {Array}
 */
function getFavorites() {
  const notes = getAllNotes()
  return notes.filter(n => n.isFavorited)
}

/**
 * 切换收藏状态
 * @param {string} id
 * @returns {boolean} 新状态
 */
function toggleFavorite(id) {
  const note = getNoteById(id)
  if (!note) return false
  const newState = !note.isFavorited
  updateNote(id, { isFavorited: newState })
  return newState
}

module.exports = {
  getAllNotes,
  addNote,
  getNoteById,
  updateNote,
  deleteNote,
  getHistory,
  getFavorites,
  toggleFavorite
}
