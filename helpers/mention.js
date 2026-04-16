/**
 * mention 相关的辅助函数
 * 用于处理 @功能的解析、渲染和匹配
 */

/**
 * @标签的正则表达式
 * 匹配格式: @[用户名](userId:xxx) 或 @全体成员
 */
const MENTION_REGEX = /@\[([^\]]+)\]\(userId:(\d+)\)/g
const MENTION_ALL_REGEX = /@全体成员/g

/**
 * 解析文本中的 @标签
 * @param {string} text - 原始文本
 * @returns {Array} 解析后的节点数组，包含文本节点和 @标签节点
 * 
 * 示例:
 * 输入: "你好 @[张三](userId:123)，@全体成员 大家好"
 * 输出: [
 *   { type: 'text', content: '你好 ' },
 *   { type: 'mention', username: '张三', userId: 123 },
 *   { type: 'text', content: '，' },
 *   { type: 'mentionAll' },
 *   { type: 'text', content: ' 大家好' }
 * ]
 */
export function parseMentionText(text) {
  if (!text) return [{ type: 'text', content: '' }]
  
  const nodes = []
  let lastIndex = 0
  
  // 处理 @全体成员
  let tempText = text
  const allMentions = []
  let allMatch
  const tempRegex = /@全体成员/g
  while ((allMatch = tempRegex.exec(tempText)) !== null) {
    allMentions.push({
      index: allMatch.index,
      length: allMatch[0].length
    })
  }
  
  // 处理 @指定用户
  let match
  const regex = new RegExp(MENTION_REGEX)
  const userMentions = []
  while ((match = regex.exec(text)) !== null) {
    userMentions.push({
      index: match.index,
      length: match[0].length,
      username: match[1],
      userId: parseInt(match[2])
    })
  }
  
  // 合并所有匹配项并按位置排序
  const allMatches = [
    ...allMentions.map(m => ({ ...m, type: 'mentionAll' })),
    ...userMentions.map(m => ({ ...m, type: 'mention' }))
  ].sort((a, b) => a.index - b.index)
  
  // 构建节点数组
  for (const item of allMatches) {
    if (item.index > lastIndex) {
      nodes.push({
        type: 'text',
        content: text.substring(lastIndex, item.index)
      })
    }
    
    if (item.type === 'mentionAll') {
      nodes.push({ type: 'mentionAll' })
    } else {
      nodes.push({
        type: 'mention',
        username: item.username,
        userId: item.userId
      })
    }
    
    lastIndex = item.index + item.length
  }
  
  if (lastIndex < text.length) {
    nodes.push({
      type: 'text',
      content: text.substring(lastIndex)
    })
  }
  
  if (nodes.length === 0) {
    nodes.push({ type: 'text', content: text })
  }
  
  return nodes
}

/**
 * 将 @标签转换为可存储的格式
 * @param {string} text - 原始文本（包含显示用的 @用户名）
 * @param {Array} mentions - @标签信息数组
 * @returns {string} 转换后的文本
 * 
 * 示例:
 * 输入: "你好 @张三，大家好", [{ username: '张三', userId: 123 }]
 * 输出: "你好 @[张三](userId:123)，大家好"
 */
export function encodeMentionText(text, mentions = []) {
  if (!text || mentions.length === 0) return text
  
  let result = text
  // 从后往前替换，避免索引问题
  const sortedMentions = [...mentions].sort((a, b) => b.index - a.index)
  
  for (const mention of sortedMentions) {
    const mentionText = `@${mention.username}`
    const encodedText = mention.isAll 
      ? '@全体成员' 
      : `@[${mention.username}](userId:${mention.userId})`
    
    result = result.substring(0, mention.index) + 
             encodedText + 
             result.substring(mention.index + mentionText.length)
  }
  
  return result
}

/**
 * 从显示文本中提取 @信息
 * @param {string} text - 显示文本
 * @param {Array} members - 成员列表
 * @returns {Array} @信息数组
 */
export function extractMentionsFromDisplayText(text, members = []) {
  if (!text) return []
  
  const mentions = []
  const mentionAllIndex = text.indexOf('@全体成员')
  if (mentionAllIndex !== -1) {
    mentions.push({
      index: mentionAllIndex,
      username: '全体成员',
      userId: 0,
      isAll: true
    })
  }
  
  // 查找 @[用户名](userId:xxx) 格式的标签
  const regex = /@\[([^\]]+)\]\(userId:(\d+)\)/g
  let match
  while ((match = regex.exec(text)) !== null) {
    mentions.push({
      index: match.index,
      username: match[1],
      userId: parseInt(match[2]),
      isAll: false
    })
  }
  
  return mentions.sort((a, b) => a.index - b.index)
}

/**
 * 将编码后的 @文本转换为显示文本
 * @param {string} encodedText - 编码后的文本
 * @returns {string} 显示文本
 */
export function decodeMentionToDisplay(encodedText) {
  if (!encodedText) return ''
  
  return encodedText
    .replace(MENTION_REGEX, '@$1')
    .replace(MENTION_ALL_REGEX, '@全体成员')
}

/**
 * 检查文本中是否包含 @标签
 * @param {string} text - 要检查的文本
 * @returns {boolean} 是否包含 @标签
 */
export function hasMention(text) {
  if (!text) return false
  return MENTION_REGEX.test(text) || MENTION_ALL_REGEX.test(text)
}

/**
 * 获取文本中所有被 @的用户ID
 * @param {string} text - 文本
 * @returns {Array} 用户ID数组（不包含全体成员）
 */
export function getMentionedUserIds(text) {
  if (!text) return []
  
  const userIds = []
  let match
  const regex = new RegExp(MENTION_REGEX)
  while ((match = regex.exec(text)) !== null) {
    const userId = parseInt(match[2])
    if (!userIds.includes(userId)) {
      userIds.push(userId)
    }
  }
  
  return userIds
}

/**
 * 检查是否 @了全体成员
 * @param {string} text - 文本
 * @returns {boolean} 是否 @了全体成员
 */
export function hasMentionAll(text) {
  if (!text) return false
  return MENTION_ALL_REGEX.test(text)
}

/**
 * 渲染 rich-text 格式的节点（用于 uni-app 的 rich-text 组件）
 * @param {string} text - 编码后的文本
 * @param {Object} options - 选项
 * @param {string} options.mentionColor - @标签颜色
 * @param {string} options.mentionAllColor - @全体成员颜色
 * @returns {Array} rich-text 节点数组
 */
export function renderMentionRichText(text, options = {}) {
  const {
    mentionColor = '#1890ff',
    mentionAllColor = '#ff4d4f'
  } = options
  
  const nodes = parseMentionText(text)
  
  return nodes.map(node => {
    if (node.type === 'text') {
      return {
        name: 'span',
        children: [{ type: 'text', text: node.content }]
      }
    } else if (node.type === 'mentionAll') {
      return {
        name: 'span',
        attrs: {
          style: `color: ${mentionAllColor}; font-weight: 500;`
        },
        children: [{ type: 'text', text: '@全体成员' }]
      }
    } else {
      return {
        name: 'span',
        attrs: {
          style: `color: ${mentionColor}; font-weight: 500;`
        },
        children: [{ type: 'text', text: `@${node.username}` }]
      }
    }
  })
}

/**
 * 在输入框中查找 @触发的位置
 * @param {string} text - 当前输入文本
 * @param {number} cursorPosition - 光标位置
 * @returns {Object|null} 触发信息，包含 startIndex 和 keyword
 */
export function findMentionTrigger(text, cursorPosition) {
  if (!text || cursorPosition <= 0) return null
  
  // 从光标位置向前查找 @符号
  for (let i = cursorPosition - 1; i >= 0; i--) {
    const char = text[i]
    
    // 如果遇到空格、换行或其他非文本字符，停止搜索
    if ([' ', '\n', '\t', ',', '.', '，', '。'].includes(char)) {
      return null
    }
    
    if (char === '@') {
      const keyword = text.substring(i + 1, cursorPosition)
      return {
        startIndex: i,
        keyword: keyword
      }
    }
  }
  
  return null
}

/**
 * 在输入框中插入 @标签
 * @param {string} text - 当前文本
 * @param {number} startIndex - @符号的起始位置
 * @param {Object} member - 成员信息
 * @param {boolean} isAll - 是否是 @全体成员
 * @returns {Object} 包含 newText 和 newCursorPosition
 */
export function insertMention(text, startIndex, member, isAll = false) {
  const beforeText = text.substring(0, startIndex)
  const afterText = text.substring(startIndex)
  
  // 移除 @后面的搜索关键词（直到遇到空格或文本结束）
  const keywordMatch = afterText.match(/^@([^\s\n\t，。,]*)/)
  let insertText
  let remainingText
  
  if (keywordMatch) {
    const keywordLength = keywordMatch[0].length
    remainingText = afterText.substring(keywordLength)
  } else {
    remainingText = afterText.substring(1) // 移除 @符号
  }
  
  if (isAll) {
    insertText = '@全体成员'
  } else {
    const username = member.username || member.name || '用户'
    insertText = `@[${username}](userId:${member.userId || member.uid})`
  }
  
  const newText = beforeText + insertText + remainingText
  const newCursorPosition = (beforeText + insertText).length
  
  return {
    newText,
    newCursorPosition
  }
}
