/**
 * 阿里云 FC Web 函数 - AI 生成小红书笔记
 * 启动 HTTP 服务器，接收小程序请求，调用智谱 AI
 *
 * 部署：阿里云函数计算 FC → Web 函数 → Node.js 18
 * 环境变量：ZHIPU_API_KEY
 */
const http = require('http')
const https = require('https')

const ZHIPU_API_KEY = process.env.ZHIPU_API_KEY || ''
const PORT = process.env.PORT || 9000

/**
 * 构建 Prompt
 */
function buildMessages({ category, noteType, targetAudience, keywords }) {
  const systemPrompt = `你是一个小红书爆款笔记创作专家。你深谙小红书平台的算法推荐机制和用户喜好。

## 你的任务
根据用户提供的领域和偏好，创作一篇小红书爆款笔记方案。

## 小红书爆款规律
- CES 评分模型：评论权重×4、转发×4、关注×8、点赞×1、收藏×1
- 标题要有"钩子"：数字、悬念、情绪词、人群标签
- 封面是第一生产力，要突出对比、合集感
- 首段（钩子文案）决定用户是否继续看下去
- 正文要有实用价值（教程/清单/攻略）+ 情绪共鸣
- 标签是流量的关键入口，必须精心挑选

## 话题标签策略（非常重要）
你需要输出 15 个话题标签，按以下三层结构组合：
1. **大流量通用标签**（5个）：与领域相关的亿级/千万级浏览量的热门标签
2. **精准垂直标签**（5个）：与具体内容直接相关的中等流量标签
3. **长尾飙升标签**（5个）：近期正在上升的趋势性标签，竞争较小但增长快

标签选择原则：
- 优先选择小红书平台真实存在的高流量话题
- 标签之间不要重复，每个覆盖不同的搜索意图
- 标签字数适中（2-8个字），太长的标签没有人搜
- 不要堆无关的大标签（比如母婴笔记不要带 #穿搭）

## 笔记类型写作指导
- 教程攻略：步骤清晰，有干货，让人想收藏
- 测评对比：客观真实，有数据支撑，对比明显
- 合集清单：数量明确（如"5个""10个"），信息密度高
- 观点共鸣：有态度，引发讨论（能提高评论率）
- 避坑省钱：帮用户省时省钱，实用价值高
- 生活分享：真实自然，有生活气息，引发共鸣
- 好物推荐：突出核心卖点，讲清楚为什么值得买
- VLOG日常：场景感强，有故事线，轻松自然
- 探店打卡：描述具体体验，环境+产品+感受
- 穿搭OOTD：搭配逻辑清晰，附品牌/价格/尺码参考
- 美妆护肤：成分+效果+使用方法，科学种草
- 美食食谱：配料精确，步骤简单，成品诱人
- 旅行攻略：路线+交通+住宿+花费，实用可复制
- 家居装修：前后对比，预算明确，有参考价值
- 健身运动：动作分解清晰，有进阶方案
- 情感故事：真实经历，情绪充沛，引发讨论
- 职场成长：有方法论，可操作，升职加薪相关
- 学习干货：高效方法，资源推荐，考证/技能相关
- 开箱体验：第一印象+细节特写+使用感受
- 经验分享：亲身经历，总结提炼，利他性强

## 输出格式（严格遵守！）
你必须返回合法的 JSON，特别注意：
- JSON 中的字符串值如果有换行，必须用 \\n 转义，不能直接换行
- 不要输出多余的文字、注释或 markdown 标记
- 格式如下：
{"title":"标题","coverDescription":"封面描述","hook":"钩子文案","content":"正文内容（所有换行用\\n表示）","tags":["标签1","标签2",...,"标签15"]}
// 注意：tags 必须恰好 15 个，按"大流量→精准→长尾"顺序排列`

  let keywordLine = ''
  if (keywords) {
    keywordLine = '\n关键词补充：' + keywords
  }

  const userPrompt = '请为以下领域创作一篇小红书爆款笔记：\n\n' +
    '领域：' + category + '\n' +
    '笔记类型：' + noteType + '\n' +
    '目标人群：' + targetAudience +
    keywordLine + '\n\n' +
    '请直接返回合法的 JSON 字符串（所有换行用 \\n），不要包含其他文字，不要用 markdown 代码块包裹。tags 必须恰好 15 个。'

  return [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userPrompt }
  ]
}

/**
 * 调用智谱 AI API
 */
async function callZhipu(messages) {
  const body = JSON.stringify({
    model: 'glm-4.5-air',
    messages: messages,
    max_tokens: 2048,
    temperature: 0.8
  })

  const url = new URL('https://open.bigmodel.cn/api/paas/v4/chat/completions')
  return new Promise((resolve, reject) => {
    const req = https.request(
      {
        hostname: url.hostname,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Authorization': `Bearer ${ZHIPU_API_KEY}`,
          'Content-Length': Buffer.byteLength(body, 'utf8')
        },
        timeout: 60000
      },
      (res) => {
        let data = ''
        res.on('data', chunk => data += chunk)
        res.on('end', () => {
          if (res.statusCode !== 200) {
            reject(new Error(`智谱 API 错误 (${res.statusCode}): ${data}`))
            return
          }
          try {
            const json = JSON.parse(data)
            const content = json.choices[0].message.content || ''
            const reasoning = json.choices[0].message.reasoning_content || ''
            // 如果 content 为空但 reasoning 有内容，从 reasoning 中提取
            const finalContent = content || reasoning
            console.log('[Zhipu] 原始content长度:', content.length, 'reasoning长度:', reasoning.length)
            if (!finalContent) {
              reject(new Error('AI 返回内容为空'))
              return
            }
            resolve(finalContent)
          } catch (e) {
            reject(new Error('解析 AI 返回失败: ' + e.message))
          }
        })
      }
    )
    req.on('error', reject)
    req.on('timeout', () => { req.destroy(); reject(new Error('智谱 API 超时')) })
    req.write(body)
    req.end()
  })
}

/**
 * 解析 AI 返回的结果（容错处理）
 */
function parseResult(text) {
  let jsonStr = (text || '').trim()
  console.log('[Zhipu] 原始响应长度:', jsonStr.length)

  // 1. 去除 markdown 代码块
  const codeMatch = jsonStr.match(/```(?:json)?\s*\n?([\s\S]*?)```/)
  if (codeMatch) {
    jsonStr = codeMatch[1].trim()
  }

  // 2. 修复未转义的控制字符（AI 偶尔输出的 JSON 包含字面换行符）
  //    在 JSON 字符串值内部的换行符必须转义为 \n
  jsonStr = fixUnescapedNewlines(jsonStr)

  // 3. 提取 { 到 } 之间的 JSON
  const startIdx = jsonStr.indexOf('{')
  const endIdx = jsonStr.lastIndexOf('}')
  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    jsonStr = jsonStr.slice(startIdx, endIdx + 1)
  }

  // 4. 尝试解析 JSON
  try {
    return JSON.parse(jsonStr)
  } catch (e) {
    console.error('JSON 解析失败，返回原始文本')
    return {
      title: '',
      coverDescription: '',
      hook: '',
      content: (text || '').trim(),
      tags: []
    }
  }
}

/**
 * 修复 JSON 字符串中未转义的字面换行符
 * AI 生成的 JSON 偶尔在字符串值中包含真实换行，需要转为 \\n
 */
function fixUnescapedNewlines(jsonStr) {
  let result = ''
  let inString = false
  let escapeNext = false

  for (let i = 0; i < jsonStr.length; i++) {
    const ch = jsonStr[i]

    if (escapeNext) {
      result += ch
      escapeNext = false
      continue
    }

    if (ch === '\\' && inString) {
      result += ch
      escapeNext = true
      continue
    }

    if (ch === '"' && !escapeNext) {
      inString = !inString
      result += ch
      continue
    }

    // 在 JSON 字符串内部的字面换行 → 转义
    if (inString && (ch === '\n' || ch === '\r' || ch === '\t')) {
      if (ch === '\n') result += '\\n'
      else if (ch === '\r') result += '\\r'
      else if (ch === '\t') result += '\\t'
      continue
    }

    result += ch
  }

  return result
}

/**
 * 发送 HTTP 响应
 */
function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  })
  res.end(JSON.stringify(data))
}

/**
 * 启动 HTTP 服务器
 */
const server = http.createServer(async (req, res) => {
  // 处理 CORS 预检
  if (req.method === 'OPTIONS') {
    sendJson(res, 200, {})
    return
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { success: false, error: '仅支持 POST 请求' })
    return
  }

  // 读取请求体
  let rawBody = ''
  req.on('data', chunk => rawBody += chunk)
  req.on('end', async () => {
    try {
      const body = JSON.parse(rawBody)
      const { category, noteType, targetAudience, keywords } = body

      if (!category || !noteType) {
        sendJson(res, 400, { success: false, error: '请填写领域和笔记类型' })
        return
      }

      // 调用智谱 AI
      const messages = buildMessages({ category, noteType, targetAudience, keywords })
      const resultText = await callZhipu(messages)
      const parsed = parseResult(resultText)

      sendJson(res, 200, {
        success: true,
        data: {
          title: parsed.title || '',
          coverDescription: parsed.coverDescription || '',
          hook: parsed.hook || '',
          content: parsed.content || '',
          tags: parsed.tags || []
        }
      })

    } catch (err) {
      console.error('生成失败:', err.message)
      sendJson(res, 500, {
        success: false,
        error: 'AI 生成失败，请稍后重试',
        detail: err.message
      })
    }
  })
})

server.listen(PORT, () => {
  console.log(`[note-ai] 服务已启动，端口 ${PORT}`)
})
