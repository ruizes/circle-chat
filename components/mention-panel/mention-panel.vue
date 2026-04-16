<template>
  <view v-if="visible" class="mention-panel" @touchmove.stop.prevent>
    <scroll-view 
      class="mention-scroll" 
      scroll-y 
      :style="{ maxHeight: maxHeight + 'rpx' }"
    >
      <view 
        v-if="showAllMembers"
        class="mention-item all-members" 
        @click="selectAllMembers"
      >
        <view class="mention-avatar all-avatar">
          <text class="all-icon">👥</text>
        </view>
        <view class="mention-info">
          <text class="mention-name">@全体成员</text>
          <text class="mention-desc">通知群内所有成员</text>
        </view>
      </view>
      
      <view 
        v-for="(member, index) in filteredMembers" 
        :key="index"
        class="mention-item" 
        @click="selectMember(member)"
      >
        <image class="mention-avatar" :src="member.img || defaultAvatar" mode="aspectFill"></image>
        <view class="mention-info">
          <text class="mention-name">{{ member.username || member.name }}</text>
          <text class="mention-desc" v-if="isCircleOwner(member)">圈主</text>
        </view>
      </view>
      
      <view v-if="filteredMembers.length === 0 && !showAllMembers" class="mention-empty">
        <text>没有找到匹配的成员</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
/**
 * mention-panel @成员选择面板组件
 * @description 输入 @ 符号时弹出的成员选择面板，支持搜索筛选、选择成员
 * @property {Boolean} visible 是否显示面板
 * @property {Array} members 成员列表
 * @property {String} keyword 搜索关键词
 * @property {Number} circleOwnerId 圈主ID（用于标记圈主）
 * @property {Number} maxHeight 面板最大高度
 * @property {String} defaultAvatar 默认头像
 * @property {Boolean} isCircle 是否是群聊（决定是否显示@全体成员）
 *
 * @event {Function} select 选择成员事件，参数为选中的成员对象
 * @event {Function} selectAll 选择全体成员事件
 */
export default {
  name: 'mention-panel',

  props: {
    visible: {
      type: Boolean,
      default: false
    },
    members: {
      type: Array,
      default: () => []
    },
    keyword: {
      type: String,
      default: ''
    },
    circleOwnerId: {
      type: Number,
      default: 0
    },
    maxHeight: {
      type: Number,
      default: 400
    },
    defaultAvatar: {
      type: String,
      default: '/static/logo.png'
    },
    isCircle: {
      type: Boolean,
      default: true
    }
  },

  computed: {
    showAllMembers() {
      return this.isCircle && (!this.keyword || '全体成员'.includes(this.keyword))
    },
    
    filteredMembers() {
      if (!this.keyword) {
        return this.members
      }
      const keyword = this.keyword.toLowerCase()
      return this.members.filter(member => {
        const name = (member.username || member.name || '').toLowerCase()
        return name.includes(keyword)
      })
    }
  },

  methods: {
    isCircleOwner(member) {
      return member.userId === this.circleOwnerId || member.uid === this.circleOwnerId
    },
    
    selectMember(member) {
      this.$emit('select', member)
    },
    
    selectAllMembers() {
      this.$emit('selectAll')
    }
  }
}
</script>

<style lang="scss" scoped>
.mention-panel {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 100%;
  background-color: #ffffff;
  border-top: 1rpx solid #e5e5e5;
  z-index: 1000;
  
  .mention-scroll {
    width: 100%;
  }
  
  .mention-item {
    display: flex;
    align-items: center;
    padding: 24rpx 30rpx;
    border-bottom: 1rpx solid #f0f0f0;
    
    &:active {
      background-color: #f5f5f5;
    }
    
    &.all-members {
      .mention-avatar {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      }
    }
    
    .mention-avatar {
      width: 80rpx;
      height: 80rpx;
      border-radius: 50%;
      margin-right: 24rpx;
      background-color: #f0f0f0;
      
      &.all-avatar {
        display: flex;
        align-items: center;
        justify-content: center;
        
        .all-icon {
          font-size: 40rpx;
        }
      }
    }
    
    .mention-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      
      .mention-name {
        font-size: 30rpx;
        color: #333333;
        margin-bottom: 6rpx;
      }
      
      .mention-desc {
        font-size: 24rpx;
        color: #999999;
      }
    }
  }
  
  .mention-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 60rpx;
    color: #999999;
    font-size: 28rpx;
  }
}
</style>
