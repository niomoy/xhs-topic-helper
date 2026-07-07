# 技术规范

## 技术栈

| 层 | 技术 | 版本要求 |
|---|------|---------|
| 前端框架 | 微信小程序原生框架 | 基础库 ≥ 2.20.0 |
| 后端 | 阿里云函数计算（FC） | Node.js 18 |
| AI 服务 | 智谱 AI（GLM） | glm-4.5-air 模型 |
| 存储 | 微信本地存储 | wx.Storage API |
| 开发工具 | 微信开发者工具 | 最新稳定版 |

---

## 项目结构

```
选题小程序/
├── CLAUDE.md                       # AI 开发指引
├── project.config.json             # 小程序项目配置
├── docs/                           # 项目文档
│   ├── requirements.md             # 需求文档
│   ├── tech-spec.md                # 技术规范（本文件）
│   ├── design-spec.md              # 设计规范
│   └── execution-plan.md           # 执行计划
├── dev-log/                        # 开发日志
│   └── YYYY-MM-DD.md               # 每日日志
├── miniprogram/                    # 小程序前端
│   ├── app.js                      # 入口
│   ├── app.json                    # 全局配置
│   ├── app.wxss                    # 全局样式
│   ├── pages/
│   │   ├── index/                  # 创作页
│   │   ├── result/                 # 结果页
│   │   ├── history/                # 历史页
│   │   ├── favorites/              # 收藏页
│   │   └── detail/                 # 详情页
│   ├── components/
│   │   ├── note-card/              # 笔记卡片
│   │   └── empty-state/            # 空状态
│   ├── utils/
│   │   ├── api.js                  # FC 函数调用
│   │   ├── storage.js              # 本地存储操作
│   │   └── constants.js            # 全局常量
│   └── images/                     # 图标
└── server/                         # 阿里云 FC 函数
    └── generateNote/               # AI 生成
        ├── index.js
        └── package.json
```

---

## 本地存储设计

### 存储 Key：`notes_list`

数据存储在手机本地（`wx.Storage`），格式为 JSON 数组：

```json
[{
  "_id": "自动生成（时间戳+随机串）",
  "category": "母婴",
  "noteType": "教程攻略",
  "targetAudience": "新手妈妈",
  "keywords": "宝宝辅食",
  "title": "AI 生成标题",
  "coverDescription": "封面构图描述",
  "hook": "钩子文案",
  "content": "正文内容",
  "tags": ["标签1", "标签2"],
  "isFavorited": false,
  "createdAt": "2026-07-03T10:00:00.000Z"
}]
```

### 操作

- `getHistory()` — 获取全部记录（按时间倒序）
- `getFavorites()` — 获取收藏记录
- `addNote()` — 添加记录
- `updateNote()` — 更新记录（收藏/取消）
- `deleteNote()` — 删除记录

---

## 后端函数规范

### `generateNote`（阿里云 FC）

**输入**：
```json
{
  "category": "母婴",
  "noteType": "教程攻略",
  "targetAudience": "新手妈妈",
  "keywords": "宝宝辅食"
}
```

**输出**：
```json
{
  "success": true,
  "data": {
    "_id": "xxx",
    "title": "...",
    "coverDescription": "...",
    "hook": "...",
    "content": "...",
    "tags": ["...", "..."]
  }
}
```

**错误处理**：
- API 调用失败 → 返回友好错误信息
- 参数校验失败 → 返回具体提示
- 超时（10s）→ 提示稍后重试

---

## 智谱 AI API 调用规范

- **模型**：`glm-4.5-air`（高性价比，中文写作能力强，100 tokens/s）
- **最大 Token**：2048
- **API 地址**：`https://open.bigmodel.cn/api/paas/v4/chat/completions`
- **认证方式**：`Authorization: Bearer <API_KEY>`
- **输出格式**：要求返回合法 JSON
- **重试策略**：失败后重试 1 次

---

## 命名规范

| 类型 | 规范 | 示例 |
|------|------|------|
| 文件/文件夹 | kebab-case | `note-card/`, `empty-state/` |
| JS 变量/函数 | camelCase | `generateNote`, `userInput` |
| CSS class | kebab-case | `.note-card`, `.empty-state` |
| 数据库字段 | camelCase | `noteType`, `targetAudience` |
| 云函数 | camelCase | `generateNote` |

---

## 安全规范

- 智谱 AI API Key 存储在阿里云 FC 函数环境变量中（`ZHIPU_API_KEY`），**不提交到代码仓库**
- 历史数据存储在用户手机本地（`wx.Storage`），不上传服务器
- 每次修改后先检查微信开发者工具编译是否通过
