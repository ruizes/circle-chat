<template>
  <view class="fire-person" @click="showDetail">
    <view class="fire-icon" :class="{ active: isActive, inactive: !isActive && consecutiveDays > 0 }">
      <text class="fire-emoji">{{ fireEmoji }}</text>
      <view v-if="consecutiveDays > 0" class="days-badge">
        <text class="days-text">{{ consecutiveDays }}</text>
      </view>
    </view>
    <view v-if="showInfo && isActive" class="fire-info">
      <view class="exp-bar">
        <view class="exp-fill" :style="{ width: expPercent + '%' }"></view>
      </view>
      <text class="exp-text">经验: {{ experience }}</text>
    </view>
  </view>
</template>

<script>
/**
 * fire-person 小火人组件
 * @description 仿照抖音火花的小火人组件，显示连续聊天天数和经验值
 * @property {Number} consecutiveDays 连续聊天天数
 * @property {Number} experience 经验值
 * @property {Boolean} isActive 是否激活小火人模式
 * @property {Boolean} showInfo 是否显示详细信息（经验条等）
 * @property {Number} size 组件大小（small|medium|large）
 *
 * @event {Function} click 点击小火人
 */
export default {
  name: 'fire-person',

  props: {
    consecutiveDays: {
      type: Number,
      default: 0
    },
    experience: {
      type: Number,
      default: 0
    },
    isActive: {
      type: Boolean,
      default: false
    },
    showInfo: {
      type: Boolean,
      default: false
    },
    size: {
      type: String,
      default: 'medium'
    }
  },

  computed: {
    fireEmoji() {
      if (this.isActive) {
        return '🔥'
      } else if (this.consecutiveDays > 0) {
        return '🕯️'
      }
      return ''
    },
    expPercent() {
      const maxExp = 100
      return Math.min(100, (this.experience % maxExp) / maxExp * 100)
    }
  },

  methods: {
    showDetail() {
      this.$emit('click')
    }
  }
}
</script>

<style lang="scss" scoped>
.fire-person {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10rpx;

  .fire-icon {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 60rpx;
    height: 60rpx;
    border-radius: 50%;
    transition: all 0.3s ease;

    &.active {
      animation: fireGlow 1.5s ease-in-out infinite;
      background: radial-gradient(circle, rgba(255, 100, 0, 0.3) 0%, transparent 70%);
    }

    &.inactive {
      opacity: 0.7;
    }

    .fire-emoji {
      font-size: 40rpx;
    }

    .days-badge {
      position: absolute;
      top: -8rpx;
      right: -8rpx;
      background: linear-gradient(135deg, #ff6b00 0%, #ff9500 100%);
      border-radius: 20rpx;
      min-width: 32rpx;
      height: 32rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 6rpx;
      box-shadow: 0 2rpx 8rpx rgba(255, 107, 0, 0.4);

      .days-text {
        font-size: 18rpx;
        color: #ffffff;
        font-weight: bold;
      }
    }
  }

  .fire-info {
    margin-top: 8rpx;
    display: flex;
    flex-direction: column;
    align-items: center;

    .exp-bar {
      width: 80rpx;
      height: 8rpx;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 4rpx;
      overflow: hidden;

      .exp-fill {
        height: 100%;
        background: linear-gradient(90deg, #ff6b00 0%, #ffcc00 100%);
        border-radius: 4rpx;
        transition: width 0.3s ease;
      }
    }

    .exp-text {
      font-size: 20rpx;
      color: #ff9500;
      margin-top: 4rpx;
    }
  }
}

@keyframes fireGlow {
  0%, 100% {
    transform: scale(1);
    filter: brightness(1);
  }
  50% {
    transform: scale(1.1);
    filter: brightness(1.2);
  }
}
</style>
