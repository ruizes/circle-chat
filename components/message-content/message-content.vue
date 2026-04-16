<template>
  <view class="message-content" :class="messageClass">
    <view 
      v-for="(node, index) in parsedNodes" 
      :key="index"
      class="content-node"
    >
      <text 
        v-if="node.type === 'text'" 
        class="text-node"
      >{{ node.content }}</text>
      <view 
        v-else-if="node.type === 'mentionAll'" 
        class="mention-node mention-all"
        @tap="handleMentionAllClick"
      >
        <text class="mention-text">@全体成员</text>
      </view>
      <view 
        v-else-if="node.type === 'mention'" 
        class="mention-node"
        :data-user-id="node.userId"
        @tap="handleMentionClick(node)"
      >
        <text class="mention-text">@{{ node.username }}</text>
      </view>
    </view>
  </view>
</template>

<script>
import { parseMentionText } from '@/helpers/mention.js'

/**
 * message-content 消息内容渲染组件
 * @description 用于渲染包含 @标签 的消息内容，支持 @标签的点击跳转
 * @property {String} content 消息内容文本
 * @property {String} messageClass 消息样式类（my 或 other）
 * @property {String} mentionColor @标签颜色
 * @property {String} mentionAllColor @全体成员 颜色
 *
 * @event {Function} mentionClick 点击 @标签事件，参数为 { userId, username }
 * @event {Function} mentionAllClick 点击 @全体成员 事件
 */
export default {
  name: 'message-content',

  props: {
    content: {
      type: String,
      default: ''
    },
    messageClass: {
      type: String,
      default: ''
    },
    mentionColor: {
      type: String,
      default: '#1890ff'
    },
    mentionAllColor: {
      type: String,
      default: '#ff4d4f'
    }
  },

  computed: {
    parsedNodes() {
      if (!this.content) {
        return [{ type: 'text', content: '' }]
      }
      return parseMentionText(this.content)
    }
  },

  methods: {
    handleMentionClick(node) {
      this.$emit('mentionClick', {
        userId: node.userId,
        username: node.username
      })
    },
    
    handleMentionAllClick() {
      this.$emit('mentionAllClick')
    }
  }
}
</script>

<style lang="scss" scoped>
.message-content {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  word-break: break-word;
  line-height: 1.6;
  
  &.my {
    .text-node {
      color: #fff;
    }
    
    .mention-node {
      .mention-text {
        color: rgba(255, 255, 255, 0.9);
        background-color: rgba(255, 255, 255, 0.2);
      }
      
      &.mention-all {
        .mention-text {
          color: #ffeb3b;
          background-color: rgba(255, 235, 59, 0.2);
        }
      }
    }
  }
  
  &.other {
    .text-node {
      color: #333;
    }
    
    .mention-node {
      .mention-text {
        color: #1890ff;
        background-color: rgba(24, 144, 255, 0.1);
      }
      
      &.mention-all {
        .mention-text {
          color: #ff4d4f;
          background-color: rgba(255, 77, 79, 0.1);
        }
      }
    }
  }
}

.content-node {
  display: inline-flex;
  align-items: center;
}

.text-node {
  font-size: 32rpx;
  white-space: pre-wrap;
  word-break: break-word;
}

.mention-node {
  display: inline-flex;
  align-items: center;
  margin: 0 2rpx;
  
  .mention-text {
    font-size: 32rpx;
    font-weight: 500;
    padding: 2rpx 8rpx;
    border-radius: 6rpx;
    cursor: pointer;
    white-space: nowrap;
  }
  
  &:active {
    opacity: 0.7;
  }
}
</style>
