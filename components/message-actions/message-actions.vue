<template>
  <view v-if="visible" class="message-actions-mask" @click="close">
    <view
      class="message-actions-popup"
      :style="popupStyle"
      @click.stop
    >
      <view
        v-if="showRecall"
        class="action-item"
        @click="handleRecall"
      >
        <text class="action-icon">↩️</text>
        <text class="action-text">撤回</text>
      </view>
      <view
        v-if="showEdit"
        class="action-item"
        @click="handleEdit"
      >
        <text class="action-icon">✏️</text>
        <text class="action-text">编辑</text>
      </view>
      <view
        v-if="showQuote"
        class="action-item"
        @click="handleQuote"
      >
        <text class="action-icon">💬</text>
        <text class="action-text">引用回复</text>
      </view>
      <view
        v-if="showCopy"
        class="action-item"
        @click="handleCopy"
      >
        <text class="action-icon">📋</text>
        <text class="action-text">复制</text>
      </view>
      <view
        v-if="showForward"
        class="action-item"
        @click="handleForward"
      >
        <text class="action-icon">📤</text>
        <text class="action-text">转发</text>
      </view>
      <view
        v-if="showDelete"
        class="action-item action-delete"
        @click="handleDelete"
      >
        <text class="action-icon">🗑️</text>
        <text class="action-text">删除</text>
      </view>
    </view>
  </view>
</template>

<script>
import { textType, imgType, voiceType, recallType, editType, quoteType, canRecallMessage } from '@/helpers/chat.js'

/**
 * message-actions 消息操作菜单组件
 * @description 长按消息弹出的操作菜单，支持撤回、编辑、引用回复、复制、转发、删除等操作
 * @property {Boolean} visible 是否显示菜单
 * @property {Object} message 当前消息对象
 * @property {Boolean} isOwn 是否是自己发送的消息
 * @property {Object} position 弹出位置 { x, y }
 * @property {Number} windowWidth 窗口宽度
 *
 * @event {Function} close 关闭菜单
 * @event {Function} recall 撤回消息
 * @event {Function} edit 编辑消息
 * @event {Function} quote 引用回复
 * @event {Function} copy 复制消息
 * @event {Function} forward 转发消息
 * @event {Function} delete 删除消息
 */
export default {
  name: 'message-actions',

  props: {
    visible: {
      type: Boolean,
      default: false
    },
    message: {
      type: Object,
      default: () => null
    },
    isOwn: {
      type: Boolean,
      default: false
    },
    position: {
      type: Object,
      default: () => ({ x: 0, y: 0 })
    },
    windowWidth: {
      type: Number,
      default: 375
    }
  },

  computed: {
    msgType() {
      if (!this.message || !this.message.msg) return ''
      return this.message.msg.type
    },

    isRecalled() {
      if (!this.message || !this.message.msg) return false
      return this.message.msg.isRecalled
    },

    canRecall() {
      if (!this.isOwn || !this.message) return false
      if (this.isRecalled) return false
      return canRecallMessage(this.message)
    },

    canEdit() {
      if (!this.isOwn || !this.message) return false
      if (this.isRecalled) return false
      return this.msgType === textType || this.msgType === editType
    },

    canQuote() {
      if (!this.message) return false
      if (this.isRecalled) return false
      return this.msgType !== voiceType
    },

    canCopy() {
      if (!this.message) return false
      if (this.isRecalled) return false
      return this.msgType === textType || this.msgType === editType || this.msgType === quoteType
    },

    canForward() {
      if (!this.message) return false
      if (this.isRecalled) return false
      return this.msgType !== voiceType
    },

    showRecall() {
      return this.isOwn && this.canRecall
    },

    showEdit() {
      return this.isOwn && this.canEdit
    },

    showQuote() {
      return this.canQuote
    },

    showCopy() {
      return this.canCopy
    },

    showForward() {
      return this.canForward
    },

    showDelete() {
      return true
    },

    popupStyle() {
      const { x, y } = this.position
      const popupWidth = 120
      const popupHeight = 50
      const padding = 20

      let left = x - popupWidth / 2
      let top = y - popupHeight

      if (left < padding) {
        left = padding
      } else if (left + popupWidth > this.windowWidth - padding) {
        left = this.windowWidth - padding - popupWidth
      }

      if (top < padding) {
        top = y + padding
      }

      return {
        left: left + 'rpx',
        top: top + 'rpx'
      }
    }
  },

  methods: {
    close() {
      this.$emit('close')
    },

    handleRecall() {
      if (!this.canRecall) return
      uni.showModal({
        title: '提示',
        content: '确定要撤回这条消息吗？',
        confirmText: '撤回',
        confirmColor: '#ff6b00',
        success: (res) => {
          if (res.confirm) {
            this.$emit('recall', this.message)
          }
          this.close()
        },
        fail: () => {
          this.close()
        }
      })
    },

    handleEdit() {
      if (!this.canEdit) return
      this.$emit('edit', this.message)
      this.close()
    },

    handleQuote() {
      if (!this.canQuote) return
      this.$emit('quote', this.message)
      this.close()
    },

    handleCopy() {
      if (!this.canCopy) return
      const content = this.message.msg.content?.text || ''
      if (content) {
        uni.setClipboardData({
          data: content,
          success: () => {
            uni.showToast({
              title: '复制成功',
              icon: 'success'
            })
          }
        })
      }
      this.close()
    },

    handleForward() {
      if (!this.canForward) return
      this.$emit('forward', this.message)
      this.close()
    },

    handleDelete() {
      uni.showModal({
        title: '提示',
        content: '确定要删除这条消息吗？',
        confirmText: '删除',
        confirmColor: '#ff4d4f',
        success: (res) => {
          if (res.confirm) {
            this.$emit('delete', this.message)
          }
          this.close()
        },
        fail: () => {
          this.close()
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.message-actions-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.3);
  z-index: 9999;
}

.message-actions-popup {
  position: absolute;
  display: flex;
  flex-direction: column;
  background-color: #2a2a2a;
  border-radius: 16rpx;
  padding: 8rpx;
  min-width: 200rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.3);
  z-index: 10000;

  .action-item {
    display: flex;
    align-items: center;
    padding: 16rpx 24rpx;
    border-radius: 8rpx;
    transition: background-color 0.2s;

    &:active {
      background-color: rgba(255, 255, 255, 0.1);
    }

    & + & {
      margin-top: 4rpx;
      border-top: 1rpx solid rgba(255, 255, 255, 0.1);
      padding-top: 20rpx;
    }

    &.action-delete {
      .action-text {
        color: #ff4d4f;
      }
    }

    .action-icon {
      font-size: 32rpx;
      margin-right: 16rpx;
    }

    .action-text {
      font-size: 28rpx;
      color: #ffffff;
    }
  }
}
</style>
