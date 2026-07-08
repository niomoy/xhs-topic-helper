# 🚀 灵感发射站 — 小红书选题助手

微信小程序 AI 爆款笔记生成工具。输入领域和偏好，一键生成完整的小红书笔记方案。

## 功能

- 🎯 **AI 智能生成**：封面描述 + 标题 + 钩子文案 + 正文 + 15 个话题标签
- 📝 **20 种笔记类型**：教程攻略、测评对比、合集清单、观点共鸣、避坑省钱、生活分享...
- 💾 **收藏 + 历史**：本地存储，随时查看
- 🔄 **灵感 biu 一下**：不满意换一批
- 🎨 **MUJI 风格**：日系简约 + 自定义背景 + 渐变 Logo + 火花弹跳动画

## 技术架构

```
微信小程序 → 阿里云 FC → 智谱 AI (glm-4.5-air)
    ↑ HTTP 触发器       ↑ 环境变量保护 API Key

数据存储：手机本地 (wx.Storage)
```

## 项目结构

```
├── miniprogram/          # 微信小程序前端
│   ├── pages/            # 5 个页面
│   ├── components/       # note-card / empty-state
│   ├── utils/            # api / storage / constants
│   ├── images/           # 背景图 / Logo
│   └── fonts/            # 自定义字体 (需自行准备)
├── server/               # 阿里云 FC 后端
│   └── generateNote/     # AI 生成云函数
├── docs/                 # 开发文档
├── dev-log/              # 开发日志
└── CLAUDE.md             # AI 开发指引
```

## 快速开始

1. 微信开发者工具导入 `miniprogram/` 目录
2. 部署 `server/generateNote/` 到阿里云 FC
3. 配置 FC 环境变量 `ZHIPU_API_KEY`
4. 微信公众平台添加 FC 域名到 request 白名单

详细说明见 `费用与服务说明.txt`

## 费用

- 智谱 AI：按量计费，账户余额 12M tokens
- 阿里云 FC：每月几分钱
- 总计：几乎免费
