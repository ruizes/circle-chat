<template>
  <view>
    <!-- 导航栏 -->
    <u-navbar
      back-text="返回"
      customBack
      @customBack="back"
      @titleClick="titleClick"
    >
      <view slot="title" class="navbar-title" @click="titleClick">
        <text class="title-text">{{ title }}</text>
        <fire-person
          v-if="!isCircle && firePersonStatus.consecutiveDays > 0"
          :consecutive-days="firePersonStatus.consecutiveDays"
          :experience="firePersonStatus.experience"
          :is-active="firePersonStatus.isActive"
          :show-info="false"
          size="small"
          @click="showFirePersonDetail"
        ></fire-person>
      </view>
    </u-navbar>
    <u-mask :show="showMask" :mask-click-able="true" @click="maskClick">
      <view class="to_title">
        <view class="title-img">
          <image style="width: 200rpx; height: 200rpx" :src="to_title"></image>
        </view>
        <text class="text-white text-xl padding-xs"
          >点击顶部标题，即可进入设置页</text
        >
      </view>
    </u-mask>
    <!-- 公告 -->
    <view class="notice" v-if="CurrentToCircle.notice">
      <view
        class="notice-content"
        :class="['animation-' + noticeAnimation]"
        ref="notice"
      >
        <view class="cu-dialog">
          <view class="cu-bar bg-white justify-end">
            <view class="content">圈公告</view>
          </view>
          <view class="padding-xl">{{ CurrentToCircle.notice }}</view>
        </view>
      </view>
      <button
        class="cu-btn round notice-btn"
        :class="{
          'bg-blue': CurrentToCircle.circleType === '交友圈',
          'bg-yellow': CurrentToCircle.circleType === '固定圈',
          'bg-red': CurrentToCircle.circleType === '紧急圈'
        }"
        @click="noticeClick"
      >
        <text class="lg text-white cuIcon-right"></text>
      </button>
    </view>
    <!-- 寻人寻启事 -->
    <view class="cu-modal" :class="showUrgent ? 'show' : ''">
      <view class="cu-dialog">
        <view class="cu-bar bg-white justify-end">
          <view class="content">
            {{ urgent.type === 'person' ? '寻人启事' : '寻物启事' }}</view
          >
          <view class="action" @tap="showUrgent = false">
            <text class="cuIcon-close text-red"></text>
          </view>
        </view>
        <view class="padding-xl text-left">
          <view v-if="urgent.name" class="margin-bottom-xs text-cut">
            <text>{{ urgent.type === 'person' ? '姓名：' : '名称：' }}</text>
            <text>{{ urgent.name }}</text>
          </view>
          <view v-if="urgent.size" class="margin-tb-xs text-cut">
            <text>{{ urgent.type === 'person' ? '年龄：' : '尺寸：' }}</text>
            <text>{{ urgent.size }}</text>
          </view>
          <view v-if="urgent.form" class="margin-tb-xs text-cut">
            <text>{{
              urgent.type === 'person' ? '穿着打扮：' : '物品形状：'
            }}</text>
            <text>{{ urgent.form }}</text>
          </view>
          <view v-if="urgent.properties" class="margin-tb-xs text-cut">
            <text>{{
              urgent.type === 'person' ? '性格特征：' : '物品特征：'
            }}</text>
            <text>{{ urgent.properties }}</text>
          </view>
          <view v-if="urgent.supply" class="margin-tb-xs text-cut">
            <text>补充说明：</text>
            <text>{{ urgent.supply }}</text>
          </view>
          <view v-if="urgent.createTime" class="margin-tb-xs text-cut">
            <text>{{
              urgent.type === 'person' ? '走失时间：' : '丢失时间：'
            }}</text>
            <text>{{ urgent.createTime }}</text>
          </view>

          <view v-if="urgent.picture" class="margin-top-lg">
            <u-image width="100%" height="300rpx" :src="urgent.picture"
              ><u-loading slot="loading"></u-loading
            ></u-image>
          </view>
        </view>
        <view class="cu-bar bg-white">
          <view class="action margin-0 flex-sub" @tap="toFindNoticeView"
            >查看详情</view
          >
        </view>
      </view>
    </view>
    <!-- 内容 -->
    <view class="content" @touchstart="hideDrawer">
      <scroll-view
        class="msg-list"
        :style="style"
        :scroll-y="true"
        :adjust-position="false"
        :scroll-with-animation="scrollAnimation"
        :scroll-top="scrollTop"
        :scroll-into-view="scrollToView"
        @scrolltoupper="loadHistory"
        @scroll="scroll"
        upper-threshold="50"
      >
        <!-- 加载历史数据waitingUI -->
        <view class="loading" v-if="showLoading">
          <view class="spinner">
            <view class="rect1"></view>
            <view class="rect2"></view>
            <view class="rect3"></view>
            <view class="rect4"></view>
            <view class="rect5"></view>
          </view>
        </view>
        <view
          class="row"
          v-for="(row, index) in msgList"
          :key="index"
          :id="'msg' + row.msg.id"
        >
          <!-- 系统消息 -->
          <block v-if="row.type == 'system'">
            <view class="system">
              <!-- 文字消息 -->
              <view v-if="row.msg.type == 'text' && !row.msg.isRecalled" class="text">
                {{ row.msg.content.text }}
              </view>
              <!-- 撤回消息 -->
              <view v-if="row.msg.type == 'recall' || row.msg.isRecalled" class="text recall-msg">
                <text class="recall-icon">↩️</text>
                <text>{{ row.msg.content?.text || '撤回了一条消息' }}</text>
              </view>
            </view>
          </block>
          <!-- 用户消息 -->
          <block v-if="row.type == 'user'">
            <!-- 时间 -->
            <view
              v-show="row.msg.showTime"
              class="text-sm text-gray text-center margin-tb-sm"
              style="width: 100%"
              >{{ formatTime(row.msg.time) }}</view
            >
            <!-- 自己发出的消息（未撤回） -->
            <view 
              class="my" 
              v-if="row.msg.userinfo.uid == myuid && !row.msg.isRecalled"
              @longpress="showMsgActions(row, $event)"
            >
              <!-- 左-消息和状态 -->
              <view class="left">
                <!-- 引用回复显示 -->
                <view v-if="row.msg.quote" class="quote-preview my-quote">
                  <view class="quote-header">
                    <text class="quote-username">回复 {{ row.msg.quote.userinfo?.username || '某人' }}</text>
                  </view>
                  <view class="quote-content">
                    <text class="quote-text">{{ row.msg.quote.content || '' }}</text>
                  </view>
                </view>
                
                <!-- 文字消息 -->
                <view
                  v-if="(row.msg.type == 'text' || row.msg.type == 'edit')"
                  class="bubble"
                  style="white-space: pre-wrap"
                >
                  <rich-text :nodes="row.msg.content.text"></rich-text>
                  <text v-if="row.msg.isEdited" class="edit-mark">(已编辑)</text>
                </view>
                <!-- 引用文字消息 -->
                <view
                  v-if="row.msg.type == 'quote'"
                  class="bubble"
                  style="white-space: pre-wrap"
                >
                  <rich-text :nodes="row.msg.content.text"></rich-text>
                </view>
                <!-- 语言消息 -->
                <view
                  v-if="row.msg.type == 'voice'"
                  class="bubble voice"
                  @tap="playVoice(row.msg)"
                  :class="playMsgid == row.msg.id ? 'play' : ''"
                >
                  <view class="length">{{ row.msg.content.length }}</view>
                  <view class="icon my-voice"></view>
                </view>
                <!-- 图片消息 -->
                <view
                  v-if="row.msg.type == 'img'"
                  class="bubble img"
                  @tap="showPic(row.msg)"
                >
                  <u-image
                    :src="row.msg.content.url"
                    :width="row.msg.content.w + 'px'"
                    :height="row.msg.content.h + 'px'"
                    mode="scaleToFill"
                    ><u-loading slot="loading"></u-loading
                  ></u-image>
                </view>
                
                <!-- 消息状态显示 -->
                <view class="msg-status">
                  <!-- 发送中 -->
                  <view v-if="row.msg.status === 'sending'" class="status-icon sending">
                    <text class="status-text">发送中</text>
                  </view>
                  <!-- 已发送 -->
                  <view v-if="row.msg.status === 'sent'" class="status-icon sent">
                    <text class="status-text">✓</text>
                  </view>
                  <!-- 已读 -->
                  <view v-if="row.msg.status === 'read'" class="status-icon read">
                    <text class="status-text">✓✓</text>
                  </view>
                  <!-- 发送失败 -->
                  <view v-if="row.msg.status === 'failed'" class="status-icon failed">
                    <text class="status-text">!</text>
                  </view>
                </view>
              </view>
              <!-- 右-头像 -->
              <view class="right" @tap="toPersonInfo(myuid)">
                <image :src="row.msg.userinfo.face"></image>
              </view>
            </view>
            
            <!-- 自己撤回的消息 -->
            <view 
              class="my recalled" 
              v-if="row.msg.userinfo.uid == myuid && row.msg.isRecalled"
            >
              <view class="system">
                <view class="text recall-msg">
                  <text class="recall-icon">↩️</text>
                  <text>{{ row.msg.content?.text || '你撤回了一条消息' }}</text>
                </view>
              </view>
            </view>
            <!-- 别人发出的消息（未撤回） -->
            <view 
              class="other" 
              v-if="row.msg.userinfo.uid != myuid && !row.msg.isRecalled"
              @longpress="showMsgActions(row, $event)"
            >
              <!-- 左-头像 -->
              <view class="left" @tap="toPersonInfo(row.msg.userinfo.uid)">
                <image :src="row.msg.userinfo.face"></image>
              </view>
              <!-- 右-用户名称-时间-消息 -->
              <view class="right">
                <view class="username" v-if="isCircle">
                  <view
                    v-if="row.msg.userinfo.uid === CurrentToCircle.userId"
                    class="cu-tag radius sm bg-yellow text-white margin-right-xs"
                    >圈主</view
                  >
                  <view class="name">{{ row.msg.userinfo.username }}</view>
                  <!-- <view class="time">{{ formatTime(row.msg.time) }}</view> -->
                </view>
                
                <!-- 引用回复显示 -->
                <view v-if="row.msg.quote" class="quote-preview other-quote">
                  <view class="quote-header">
                    <text class="quote-username">回复 {{ row.msg.quote.userinfo?.username || '某人' }}</text>
                  </view>
                  <view class="quote-content">
                    <text class="quote-text">{{ row.msg.quote.content || '' }}</text>
                  </view>
                </view>
                
                <!-- 文字消息 -->
                <view v-if="(row.msg.type == 'text' || row.msg.type == 'edit')" class="bubble">
                  <rich-text
                    :nodes="row.msg.content.text"
                    style="white-space: pre-wrap"
                  ></rich-text>
                  <text v-if="row.msg.isEdited" class="edit-mark other-edit-mark">(已编辑)</text>
                </view>
                <!-- 引用文字消息 -->
                <view v-if="row.msg.type == 'quote'" class="bubble">
                  <rich-text
                    :nodes="row.msg.content.text"
                    style="white-space: pre-wrap"
                  ></rich-text>
                </view>
                <!-- 语音消息 -->
                <view
                  v-if="row.msg.type == 'voice'"
                  class="bubble voice"
                  @tap="playVoice(row.msg)"
                  :class="playMsgid == row.msg.id ? 'play' : ''"
                >
                  <view class="icon other-voice"></view>
                  <view class="length">{{ row.msg.content.length }}</view>
                </view>
                <!-- 图片消息 -->
                <view
                  v-if="row.msg.type == 'img'"
                  class="bubble img"
                  @tap="showPic(row.msg)"
                >
                  <u-image
                    :src="row.msg.content.url"
                    :width="row.msg.content.w + 'px'"
                    :height="row.msg.content.h + 'px'"
                    mode="scaleToFill"
                    ><u-loading slot="loading"></u-loading
                  ></u-image>
                </view>
              </view>
            </view>
            
            <!-- 别人撤回的消息 -->
            <view 
              class="other recalled" 
              v-if="row.msg.userinfo.uid != myuid && row.msg.isRecalled"
            >
              <view class="system">
                <view class="text recall-msg">
                  <text class="recall-icon">↩️</text>
                  <text>{{ row.msg.content?.text || (row.msg.userinfo?.username || '对方') + '撤回了一条消息' }}</text>
                </view>
              </view>
            </view>
          </block>
        </view>
      </scroll-view>
    </view>
    <!-- 抽屉栏 -->
    <view
      class="popup-layer"
      :class="popupLayerClass"
      @touchmove.stop.prevent="discard"
    >
      <!-- 表情 -->
      <swiper
        class="emoji-swiper"
        :class="{ hidden: hideEmoji }"
        indicator-dots="true"
        duration="150"
      >
        <!--
        <swiper-item v-for="(page, pid) in emojiList" :key="pid">
          <view v-for="(em, eid) in page" :key="eid" @tap="addEmoji(em)">
            <image
              mode="widthFix"
              :src="'/static/chat/img/emoji/' + em.url"
            ></image>
          </view>
        </swiper-item>
         -->
        <swiper-item v-for="(page, pid) in emojis" :key="pid">
          <view
            v-for="(emoji, eid) in page"
            :key="eid"
            @tap="addEmoji(emoji.em)"
          >
            <view class="text-xxl">{{ emoji.em }}</view>
          </view>
        </swiper-item>
      </swiper>
      <!-- 更多功能 相册-拍照 -->
      <view class="more-layer" :class="{ hidden: hideMore }">
        <view class="list">
          <view class="box" @tap="chooseImage"
            ><view class="icon tupian2"></view
          ></view>
          <view class="box" @tap="camera"
            ><view class="icon paizhao"></view
          ></view>
        </view>
      </view>
    </view>
    <!-- 底部输入栏 -->
    <view
      class="input-box"
      :class="popupLayerClass"
      @touchmove.stop.prevent="discard"
    >
      <!-- H5下不能录音，输入栏布局改动一下 -->
      <!-- #ifndef H5 -->
      <view class="voice">
        <view
          class="icon"
          :class="isVoice ? 'jianpan' : 'yuyin'"
          @tap="switchVoice"
        ></view>
      </view>
      <!-- #endif -->
      <!-- #ifdef H5 -->
      <view class="more" @tap="showMore">
        <view class="icon add"></view>
      </view>
      <!-- #endif -->
      <view class="textbox">
        <view
          class="voice-mode"
          :class="[isVoice ? '' : 'hidden', recording ? 'recording' : '']"
          @touchstart="voiceBegin"
          @touchmove.stop.prevent="voiceIng"
          @touchend="voiceEnd"
          @touchcancel="voiceCancel"
          >{{ voiceTis }}</view
        >
        <view class="text-mode" :class="isVoice ? 'hidden' : ''">
          <view class="box">
            <textarea
              :auto-height="true"
              :show-confirm-bar="false"
              :cursor-spacing="30"
              :maxlength="341"
              v-model="textMsg"
              @focus="textareaFocus"
            />
          </view>
          <view class="em" @tap="chooseEmoji">
            <view class="icon biaoqing"></view>
          </view>
        </view>
      </view>
      <!-- #ifndef H5 -->
      <view class="more" @tap="showMore">
        <view class="icon add"></view>
      </view>
      <!-- #endif -->
      <view class="send" :class="isVoice ? 'hidden' : ''" @tap="sendText">
        <view class="btn">发送</view>
      </view>
    </view>
    <!-- 录音UI效果 -->
    <view class="record" :class="recording ? '' : 'hidden'">
      <view class="ing" :class="willStop ? 'hidden' : ''"
        ><view class="icon luyin2"></view
      ></view>
      <view class="cancel" :class="willStop ? '' : 'hidden'"
        ><view class="icon chehui"></view
      ></view>
      <view class="tis" :class="willStop ? 'change' : ''">{{ recordTis }}</view>
    </view>
    
    <!-- 引用回复预览 -->
    <view v-if="showQuotePreview" class="quote-preview-bar">
      <view class="quote-preview-content">
        <view class="quote-preview-header">
          <text class="quote-preview-title">回复消息</text>
          <view class="quote-preview-close" @tap="cancelQuoteReply">
            <text class="close-icon">✕</text>
          </view>
        </view>
        <view class="quote-preview-text">
          <text>{{ quotePreviewText }}</text>
        </view>
      </view>
    </view>
    
    <!-- 对方输入状态显示 -->
    <view v-if="isOtherTyping" class="typing-status-bar">
      <view class="typing-indicator">
        <view class="typing-dot"></view>
        <view class="typing-dot"></view>
        <view class="typing-dot"></view>
      </view>
      <text class="typing-text">{{ otherTypingName }}正在输入...</text>
    </view>
    
    <!-- 消息操作菜单 -->
    <message-actions
      v-if="showActionsMenu"
      :visible="showActionsMenu"
      :message="actionMenuMessage"
      :is-own="actionMenuMessage?.msg?.userinfo?.uid === myuid"
      :position="actionMenuPosition"
      :window-width="windowWidth"
      @close="closeActionsMenu"
      @recall="handleRecallMsg"
      @edit="handleEditMsg"
      @quote="handleQuoteReply"
      @copy="handleCopyMsg"
      @forward="handleForwardMsg"
      @delete="handleDeleteMsg"
    ></message-actions>
  </view>
</template>

<script>
import localStore from '@/helpers/localStore.js'
import Time from '@/helpers/time.js'
import {
  chatFormat,
  chatDetailFormat,
  canRecallMessage,
  textType,
  imgType,
  voiceType,
  recallType,
  editType,
  quoteType,
  MSG_STATUS_SENDING,
  MSG_STATUS_SENT,
  MSG_STATUS_READ,
  MSG_STATUS_FAILED
} from '@/helpers/chat.js'
import { mapGetters, mapState } from 'vuex'
import { emojiUrl, receiveOneType, receiveCircleType, recallTimeLimit } from '@/config/config.js'
import { getOldChatDetailPrivate, getOldChatDetailCircle } from '@/api/chat.js'
import firePerson from '@/components/fire-person/fire-person.vue'
import messageActions from '@/components/message-actions/message-actions.vue'

export default {
  components: {
    firePerson,
    messageActions
  },
  data() {
    return {
      // mask显示
      showMask: false,
      to_title: '/static/guide/to_title.png',
      // 圈公告动画
      noticeAnimation: '',
      showNotice: false,
      // 寻人寻物启事
      showUrgent: false,
      // 标题
      title: '',
      // 小火人状态
      firePersonStatus: {
        consecutiveDays: 0,
        experience: 0,
        isActive: false
      },
      // loading
      showLoading: false,
      //文字消息
      textMsg: '',
      //消息列表
      isHistoryLoading: false,
      scrollAnimation: false,
      scrollTop: 0,
      scrollToView: '',
      msgList: [],
      msgImgList: [],
      myuid: 0,
      toUserId: 0,
      // 历史聊天记录分页
      defaultOffset: 1,
      offset: 2,
      // 是否位于页面最底部
      isBottom: true,

      //录音相关参数
      // #ifndef H5
      //H5不能录音
      RECORDER: uni.getRecorderManager(),
      // #endif
      isVoice: false,
      voiceTis: '按住 说话',
      recordTis: '手指上滑 取消发送',
      recording: false,
      willStop: false,
      initPoint: { identifier: 0, Y: 0 },
      recordTimer: null,
      recordLength: 0,

      //播放语音相关参数
      AUDIO: uni.createInnerAudioContext(),
      playMsgid: null,
      VoiceTimer: null,
      // 抽屉参数
      popupLayerClass: '',
      // more参数
      hideMore: true,
      //表情定义
      hideEmoji: true,
      emojiList: [
        [
          { url: '100.gif', alt: '[微笑]' },
          { url: '101.gif', alt: '[伤心]' },
          { url: '102.gif', alt: '[美女]' },
          { url: '103.gif', alt: '[发呆]' },
          { url: '104.gif', alt: '[墨镜]' },
          { url: '105.gif', alt: '[哭]' },
          { url: '106.gif', alt: '[羞]' },
          { url: '107.gif', alt: '[哑]' },
          { url: '108.gif', alt: '[睡]' },
          { url: '109.gif', alt: '[哭]' },
          { url: '110.gif', alt: '[囧]' },
          { url: '111.gif', alt: '[怒]' },
          { url: '112.gif', alt: '[调皮]' },
          { url: '113.gif', alt: '[笑]' },
          { url: '114.gif', alt: '[惊讶]' },
          { url: '115.gif', alt: '[难过]' },
          { url: '116.gif', alt: '[酷]' },
          { url: '117.gif', alt: '[汗]' },
          { url: '118.gif', alt: '[抓狂]' },
          { url: '119.gif', alt: '[吐]' },
          { url: '120.gif', alt: '[笑]' },
          { url: '121.gif', alt: '[快乐]' },
          { url: '122.gif', alt: '[奇]' },
          { url: '123.gif', alt: '[傲]' }
        ],
        [
          { url: '124.gif', alt: '[饿]' },
          { url: '125.gif', alt: '[累]' },
          { url: '126.gif', alt: '[吓]' },
          { url: '127.gif', alt: '[汗]' },
          { url: '128.gif', alt: '[高兴]' },
          { url: '129.gif', alt: '[闲]' },
          { url: '130.gif', alt: '[努力]' },
          { url: '131.gif', alt: '[骂]' },
          { url: '132.gif', alt: '[疑问]' },
          { url: '133.gif', alt: '[秘密]' },
          { url: '134.gif', alt: '[乱]' },
          { url: '135.gif', alt: '[疯]' },
          { url: '136.gif', alt: '[哀]' },
          { url: '137.gif', alt: '[鬼]' },
          { url: '138.gif', alt: '[打击]' },
          { url: '139.gif', alt: '[bye]' },
          { url: '140.gif', alt: '[汗]' },
          { url: '141.gif', alt: '[抠]' },
          { url: '142.gif', alt: '[鼓掌]' },
          { url: '143.gif', alt: '[糟糕]' },
          { url: '144.gif', alt: '[恶搞]' },
          { url: '145.gif', alt: '[什么]' },
          { url: '146.gif', alt: '[什么]' },
          { url: '147.gif', alt: '[累]' }
        ],
        [
          { url: '148.gif', alt: '[看]' },
          { url: '149.gif', alt: '[难过]' },
          { url: '150.gif', alt: '[难过]' },
          { url: '151.gif', alt: '[坏]' },
          { url: '152.gif', alt: '[亲]' },
          { url: '153.gif', alt: '[吓]' },
          { url: '154.gif', alt: '[可怜]' },
          { url: '155.gif', alt: '[刀]' },
          { url: '156.gif', alt: '[水果]' },
          { url: '157.gif', alt: '[酒]' },
          { url: '158.gif', alt: '[篮球]' },
          { url: '159.gif', alt: '[乒乓]' },
          { url: '160.gif', alt: '[咖啡]' },
          { url: '161.gif', alt: '[美食]' },
          { url: '162.gif', alt: '[动物]' },
          { url: '163.gif', alt: '[鲜花]' },
          { url: '164.gif', alt: '[枯]' },
          { url: '165.gif', alt: '[唇]' },
          { url: '166.gif', alt: '[爱]' },
          { url: '167.gif', alt: '[分手]' },
          { url: '168.gif', alt: '[生日]' },
          { url: '169.gif', alt: '[电]' },
          { url: '170.gif', alt: '[炸弹]' },
          { url: '171.gif', alt: '[刀子]' }
        ],
        [
          { url: '172.gif', alt: '[足球]' },
          { url: '173.gif', alt: '[瓢虫]' },
          { url: '174.gif', alt: '[翔]' },
          { url: '175.gif', alt: '[月亮]' },
          { url: '176.gif', alt: '[太阳]' },
          { url: '177.gif', alt: '[礼物]' },
          { url: '178.gif', alt: '[抱抱]' },
          { url: '179.gif', alt: '[拇指]' },
          { url: '180.gif', alt: '[贬低]' },
          { url: '181.gif', alt: '[握手]' },
          { url: '182.gif', alt: '[剪刀手]' },
          { url: '183.gif', alt: '[抱拳]' },
          { url: '184.gif', alt: '[勾引]' },
          { url: '185.gif', alt: '[拳头]' },
          { url: '186.gif', alt: '[小拇指]' },
          { url: '187.gif', alt: '[拇指八]' },
          { url: '188.gif', alt: '[食指]' },
          { url: '189.gif', alt: '[ok]' },
          { url: '190.gif', alt: '[情侣]' },
          { url: '191.gif', alt: '[爱心]' },
          { url: '192.gif', alt: '[蹦哒]' },
          { url: '193.gif', alt: '[颤抖]' },
          { url: '194.gif', alt: '[怄气]' },
          { url: '195.gif', alt: '[跳舞]' }
        ],
        [
          { url: '196.gif', alt: '[发呆]' },
          { url: '197.gif', alt: '[背着]' },
          { url: '198.gif', alt: '[伸手]' },
          { url: '199.gif', alt: '[耍帅]' },
          { url: '200.png', alt: '[微笑]' },
          { url: '201.png', alt: '[生病]' },
          { url: '202.png', alt: '[哭泣]' },
          { url: '203.png', alt: '[吐舌]' },
          { url: '204.png', alt: '[迷糊]' },
          { url: '205.png', alt: '[瞪眼]' },
          { url: '206.png', alt: '[恐怖]' },
          { url: '207.png', alt: '[忧愁]' },
          { url: '208.png', alt: '[眨眉]' },
          { url: '209.png', alt: '[闭眼]' },
          { url: '210.png', alt: '[鄙视]' },
          { url: '211.png', alt: '[阴暗]' },
          { url: '212.png', alt: '[小鬼]' },
          { url: '213.png', alt: '[礼物]' },
          { url: '214.png', alt: '[拜佛]' },
          { url: '215.png', alt: '[力量]' },
          { url: '216.png', alt: '[金钱]' },
          { url: '217.png', alt: '[蛋糕]' },
          { url: '218.png', alt: '[彩带]' },
          { url: '219.png', alt: '[礼物]' }
        ]
      ],
      emojis: [
        [
          { em: '😋' },
          { em: '😌' },
          { em: '😍' },
          { em: '😏' },
          { em: '😜' },
          { em: '😝' },
          { em: '😞' },
          { em: '😔' },
          { em: '😪' },
          { em: '😭' },
          { em: '😁' },
          { em: '😂' },
          { em: '😃' },
          { em: '😅' },
          { em: '😆' },
          { em: '👿' },
          { em: '😒' },
          { em: '😓' },
          { em: '😖' },
          { em: '😘' },
          { em: '😚' },
          { em: '😡' },
          { em: '😢' },
          { em: '😣' }
        ],
        [
          { em: '😤' },
          { em: '😨' },
          { em: '😳' },
          { em: '😵' },
          { em: '😷' },
          { em: '😸' },
          { em: '😻' },
          { em: '😼' },
          { em: '😽' },
          { em: '😾' },
          { em: '😿' },
          { em: '🙊' },
          { em: '🙋' },
          { em: '🙏' },
          { em: '✈' },
          { em: '🚇' },
          { em: '🚃' },
          { em: '🚌' },
          { em: '🍄' },
          { em: '🍅' },
          { em: '🍆' },
          { em: '🍇' },
          { em: '🍈' },
          { em: '🍉' }
        ],
        [
          { em: '🍑' },
          { em: '🍒' },
          { em: '🍓' },
          { em: '🐔' },
          { em: '🐶' },
          { em: '🐷' },
          { em: '👦' },
          { em: '👧' },
          { em: '👱' },
          { em: '👩' },
          { em: '👰' },
          { em: '👨' },
          { em: '👲' },
          { em: '👳' },
          { em: '💃' },
          { em: '💄' },
          { em: '💅' },
          { em: '💆' },
          { em: '🌹' },
          { em: '💑' },
          { em: '💓' },
          { em: '💘' },
          { em: '🚲' },
          { em: '🐛' }
        ],
        [
          { em: '✊' },
          { em: '✋' },
          { em: '✌' },
          { em: '👊' },
          { em: '👍' },
          { em: '☝' },
          { em: '👆' },
          { em: '👇' },
          { em: '👈' },
          { em: '👉' },
          { em: '👋' },
          { em: '👏' },
          { em: '👌' },
          { em: '👎' },
          { em: '👐' },
          { em: '🐌' },
          { em: '🐍' },
          { em: '🐎' },
          { em: '🐫' },
          { em: '🐗' },
          { em: '🐘' },
          { em: '🐨' },
          { em: '🐒' },
          { em: '🐑' }
        ],
        [
          { em: '☀' },
          { em: '☁' },
          { em: '☔' },
          { em: '⛄' },
          { em: '⚡' },
          { em: '🌀' },
          { em: '🌂' },
          { em: '🌄' },
          { em: '🌈' },
          { em: '❄' },
          { em: '⛅' },
          { em: '🌕' },
          { em: '🌛' },
          { em: '👀' },
          { em: '👃' },
          { em: '👻' },
          { em: '👽' }
        ]
      ],
      // 消息操作菜单
      showActionsMenu: false,
      actionMenuMessage: null,
      actionMenuPosition: { x: 0, y: 0 },
      windowWidth: 750,
      // 引用回复
      quoteMessage: null,
      // 编辑消息
      editingMessage: null,
      // 输入状态
      typingTimer: null,
      isTyping: false,
      // 对方输入状态
      otherTyping: false,
      otherTypingUser: null
    }
  },

  computed: {
    ...mapState(['imageUrl', 'uploadUrl']),
    ...mapGetters('user', ['userId', 'username', 'avatar', 'personinfo']),
    ...mapState('chat', ['CurrentToUser', 'CurrentToCircle', 'isCircle', 'typingUsers', 'currentTypingUser']),
    ...mapGetters('circle', ['circleInfo', 'urgent']),
    ...mapGetters('firePerson', ['getFirePersonByUserId', 'isFirePersonActive', 'getFirePersonExp', 'getConsecutiveDays']),
    ...mapGetters('chat', ['getChatDetail', 'getMsgById', 'isTyping']),
    style() {
      const CustomBar = this.CustomBar
      const style = `padding-top:${CustomBar}px;`
      return style
    },
    hasUrgent() {
      return Object.keys(this.urgent).length > 0 && !this.urgent.handle
    },
    targetId() {
      return this.isCircle ? this.CurrentToCircle.circleId : this.CurrentToUser.userId
    },
    showQuotePreview() {
      return this.quoteMessage !== null
    },
    quotePreviewText() {
      if (!this.quoteMessage || !this.quoteMessage.msg) return ''
      const msg = this.quoteMessage.msg
      const type = msg.type
      let text = ''
      if (type === textType || type === editType) {
        text = msg.content?.text || ''
      } else if (type === imgType) {
        text = '[图片]'
      } else if (type === voiceType) {
        text = '[语音]'
      } else if (type === quoteType) {
        text = msg.content?.text || ''
      }
      return text.length > 20 ? text.substring(0, 20) + '...' : text
    },
    isOtherTyping() {
      if (!this.currentTypingUser) return false
      const userId = this.currentTypingUser.userId
      return userId && userId !== this.userId
    },
    otherTypingName() {
      return this.currentTypingUser?.username || '对方'
    }
  },

  watch: {
    hasUrgent(val) {
      this.showUrgent = val
    }
  },

  onReady() {
    if (!uni.getStorageSync('chatMaskShowed')) this.showMask = true
    // 显示寻人寻物启事
    this.$nextTick(() => {
      if (this.hasUrgent) this.showUrgent = true
    })
    // 开启监听
    uni.$on('UserChat', (data) => {
      if (
        (this.CurrentToUser.userId === data.body.userId &&
          data.type === receiveOneType) ||
        (this.CurrentToCircle.circleId === data.body.circleId &&
          data.type === receiveCircleType)
      ) {
        let msg = chatFormat(data, {
          type: 'chatDetail',
          oldData: this.msgList,
          isCircle: this.isCircle
        })
        this.screenMsg(msg)
      }
    })

    // 监听消息状态更新
    uni.$on('MsgStatusUpdated', (data) => {
      const { msgId, status } = data
      const index = this.msgList.findIndex(item => item.msg && item.msg.id === msgId)
      if (index !== -1) {
        this.msgList[index].msg.status = status
      }
    })

    // 监听消息撤回
    uni.$on('MsgRecalled', (data) => {
      const { msgId, targetId, isCircle } = data
      if (targetId !== this.targetId || isCircle !== this.isCircle) return
      const index = this.msgList.findIndex(item => item.msg && item.msg.id === msgId)
      if (index !== -1) {
        this.msgList[index].msg.isRecalled = true
        this.msgList[index].msg.type = recallType
        this.msgList[index].msg.content = { text: '撤回了一条消息' }
      }
    })

    // 监听消息编辑
    uni.$on('MsgEdited', (data) => {
      const { msgId, targetId, isCircle, newContent } = data
      if (targetId !== this.targetId || isCircle !== this.isCircle) return
      const index = this.msgList.findIndex(item => item.msg && item.msg.id === msgId)
      if (index !== -1) {
        this.msgList[index].msg.isEdited = true
        if (this.msgList[index].msg.content) {
          this.msgList[index].msg.content.originalText = this.msgList[index].msg.content.text
          this.msgList[index].msg.content.text = newContent
        }
      }
    })
  },

  async onLoad(options) {
    // 初始化窗口宽度
    try {
      const systemInfo = uni.getSystemInfoSync()
      this.windowWidth = systemInfo.screenWidth * 2
    } catch (e) {
      this.windowWidth = 750
    }

    // this.showLoading = true //开启 loading 动画
    if (options.personInfo) {
      const personInfo = JSON.parse(decodeURIComponent(options.personInfo))
      // this.toUserId = options.personId
      // await this.$store.dispatch('user/getPersonInfo', options.personId)
      const { userId, username, img: avatar } = personInfo
      this.toUserId = userId
      this.$store.commit('chat/setCurrentToUser', { userId, username, avatar })
      // 修改标题
      this.title = username
      // 修改圈状态
      this.$store.commit('chat/setIsCircle', false)
      // 清空寻人寻物启事
      this.$store.commit('circle/setUrgent', {})
    } else if (options.circleInfo) {
      const circleInfo = JSON.parse(decodeURIComponent(options.circleInfo))
      // await this.$store.dispatch('circle/getCircleInfo', options.circleId)
      const {
        circleId,
        circleName,
        img: circleAvatar,
        type: circleType,
        member,
        notice,
        userId
      } = circleInfo
      this.$store.commit('chat/setCurrentToCircle', {
        circleId,
        circleName,
        circleAvatar,
        circleType,
        notice,
        userId
      })
      // 修改标题
      this.title = `${circleName}`
      // 修改圈状态
      this.$store.commit('chat/setIsCircle', true)
      // 紧急圈寻人寻物启事
      if (circleType === '紧急圈') {
        this.$store.dispatch('circle/getUrgent', circleId)
      } else {
        // 清空寻人寻物启事
        this.$store.commit('circle/setUrgent', {})
      }
    } else {
      uni.showToast({ title: '不存在的用户或圈', icon: 'none' })
      return uni.navigateBack()
    }

    // 初始化聊天对象
    this.myuid = this.userId

    // 初始化小火人状态
    if (!this.isCircle && this.toUserId) {
      this.initFirePersonStatus()
    }

    // 获取聊天记录
    this.getMsgList()

    //语音自然播放结束
    this.AUDIO.onEnded((res) => {
      this.playMsgid = null
    })
    // #ifndef H5
    //录音开始事件
    this.RECORDER.onStart((e) => {
      this.recordBegin(e)
    })
    //录音结束事件
    this.RECORDER.onStop((e) => {
      this.recordEnd(e)
    })
    // #endif
  },

  onUnload() {
    // 读取消息
    this.readMsg()
    if (this.isCircle) {
      // 重置圈聊天对象
      this.$store.commit('chat/setCurrentToCircle', {
        circleId: 0,
        circleName: '',
        circleAvatar: '',
        circleType: '',
        userId: 0
      })
      // 修改圈状态
      this.$store.commit('chat/setIsCircle', false)
    } else {
      // 重置单人聊天对象
      this.$store.commit('chat/setCurrentToUser', {
        userId: 0,
        username: '',
        avatar: ''
      })
    }
  },

  async onShow() {
    this.scrollTop = 9999999
    /*
    if (this.toUserId) {
      await this.$store.dispatch('user/getPersonInfo', this.toUserId)
      const { isFocus } = this.personinfo
      if (isFocus !== 3) {
        uni.showToast({
          title: '双方关注才可聊天',
          icon: 'none'
        })
        setTimeout(() => {
          uni.switchTab({
            url: '/pages/msg/msg'
          })
        }, 1000)
      }
      this.scrollTop = 9999999
		}
		 */
  },

  onHide() {
    // 读取消息
    this.readMsg()
  },

  methods: {
    maskClick() {
      this.showMask = false
      uni.setStorageSync('chatMaskShowed', true)
    },

    noticeClick() {
      if (!this.showNotice) {
        this.showNotice = true
        this.noticeAnimation = 'notice-slide-right'
      } else {
        this.showNotice = false
        this.noticeAnimation = ''
      }
    },

    back() {
      uni.switchTab({
        url: '/pages/msg/msg'
      })
    },

    toPersonInfo(id) {
      this.$u.route({
        type: 'redirect',
        url: '/pages/components/person-info/person-info',
        params: {
          id
        }
      })
    },

    titleClick() {
      if (this.isCircle) {
        this.$u.route({
          type: 'redirect',
          url: '/pages/components/circle-setting/circle-setting',
          params: {
            circleId: this.CurrentToCircle.circleId
          }
        })
      } else {
        this.toPersonInfo(this.CurrentToUser.userId)
      }
    },

    toFindNoticeView() {
      this.$u.route({
        type: 'redirect',
        url: '/pages/components/find-notice/find-notice-view',
        params: {
          circleId: this.CurrentToCircle.circleId,
          ownerId: this.CurrentToCircle.userId
        }
      })
    },

    // 时间格式化
    formatTime(time) {
      if (time) return Time.getDetailTime(Number(time))
    },

    // 接受消息(筛选处理)
    screenMsg(msg) {
      //从长连接处转发给这个方法，进行筛选处理
      if (msg.type == 'system') {
        // 系统消息
        switch (msg.msg.type) {
          case 'text':
            this.addSystemTextMsg(msg)
            break
          // case 'redEnvelope':	// 红包消息
          //   this.addSystemRedEnvelopeMsg(msg)
          //   break
        }
      } else if (msg.type == 'user') {
        // 用户消息
        switch (msg.msg.type) {
          case 'text':
            this.addTextMsg(msg)
            break
          case 'voice':
            this.addVoiceMsg(msg)
            break
          case 'img':
            this.addImgMsg(msg)
            break
          // case 'redEnvelope':
          //   this.addRedEnvelopeMsg(msg)
          //   break
        }
        console.log('用户消息')
        //非自己的消息震动
        if (msg.msg.userinfo.uid != this.myuid) {
          console.log('振动')
          uni.vibrateLong()
          
          // 更新小火人状态（仅私聊）
          if (!this.isCircle && this.toUserId) {
            this.updateFirePersonChat()
          }
        }
      }
      if (this.isBottom) {
        this.$nextTick(() => {
          // 滚动到底
          this.scrollToView = 'msg' + msg.msg.id
        })
      }
    },

    // 读取消息
    async readMsg() {
      if (this.isCircle) {
        await this.$store.dispatch('chat/readMsg', {
          circleId: this.CurrentToCircle.circleId
        })
      } else {
        await this.$store.dispatch('chat/readMsg', {
          toUserId: this.CurrentToUser.userId
        })
      }
    },

    // 获取分页消息
    async getOffsetMsgList(offset) {
      let detail
      if (this.isCircle) {
        detail = await getOldChatDetailCircle({
          circleId: this.CurrentToCircle.circleId,
          offset
        })
      } else {
        detail = await getOldChatDetailPrivate({
          toUserId: this.CurrentToUser.userId,
          offset
        })
      }
      const detailList = chatDetailFormat(detail)
      return detailList
    },

    //触发滑动到顶部(加载历史信息记录)
    async loadHistory(e) {
      this.isBottom = false // 页面不在最底部了
      if (this.isHistoryLoading || this.showLoading) {
        return
      }
      this.isHistoryLoading = true //参数作为进入请求标识，防止重复请求
      this.showLoading = true //开启 loading 动画
      this.scrollAnimation = false //关闭滑动动画
      let Viewid = this.msgList[0].msg.id //记住第一个信息ID
      // 获取历史记录
      const detailList = await this.getOffsetMsgList(this.offset)
      this.showLoading = false
      let list = []
      if (detailList.length > 0) {
        this.offset++
        list = detailList
      } else {
        return
      }
      // 获取消息中的图片,并处理显示尺寸
      for (let i = 0; i < list.length; i++) {
        if (list[i].type == 'user' && list[i].msg.type == 'img') {
          list[i].msg.content = this.setPicSize(list[i].msg.content)
          this.msgImgList.unshift(list[i].msg.content.url)
        }
      }
      this.msgList = [...list, ...this.msgList]

      //这段代码很重要，不然每次加载历史数据都会跳到顶部
      this.$nextTick(() => {
        this.scrollToView = 'msg' + Viewid //跳转上次的第一行信息位置
        this.$nextTick(() => {
          this.scrollAnimation = true //恢复滚动动画
        })
      })
      this.isHistoryLoading = false
    },

    scroll(e) {
      // 监听页面滚动
      if (e.detail.deltaY > 0) {
        this.isBottom = false
      } else {
        this.isBottom = true
      }
    },

    // 加载初始页面消息
    async getMsgList() {
      // 消息列表
      const detailList = await this.getOffsetMsgList(this.defaultOffset)
      if (detailList.length > 0) {
        const list = detailList || []
        // 获取消息中的图片,并处理显示尺寸
        for (let i = 0; i < list.length; i++) {
          if (list[i].type == 'user' && list[i].msg.type == 'img') {
            list[i].msg.content = this.setPicSize(list[i].msg.content)
            this.msgImgList.push(list[i].msg.content.url)
          }
        }
        this.msgList = list
      }
      // 加入系统消息
      if (this.isCircle) {
        let sysMsg = {
          type: 'system',
          msg: {
            id: 0,
            type: 'text',
            content: { text: `欢迎进入 ${this.title} 聊天室` }
          }
        }
        this.screenMsg(sysMsg)
      }
      // 滚动到底部
      this.$nextTick(() => {
        //进入页面滚动到底部
        this.scrollTop = 9999
        this.$nextTick(() => {
          this.scrollAnimation = true
        })
      })
    },

    //处理图片尺寸，如果不处理宽高，新进入页面加载图片时候会闪
    setPicSize(content) {
      // 让图片最长边等于设置的最大长度，短边等比例缩小，图片控件真实改变，区别于aspectFit方式。
      let maxW = uni.upx2px(350) //350是定义消息图片最大宽度
      let maxH = uni.upx2px(350) //350是定义消息图片最大高度
      if (content.w > maxW || content.h > maxH) {
        let scale = content.w / content.h
        content.w = scale > 1 ? maxW : maxH * scale
        content.h = scale > 1 ? maxW / scale : maxH
      }
      return content
    },

    //更多功能(点击+弹出)
    showMore() {
      this.isVoice = false
      this.hideEmoji = true
      if (this.hideMore) {
        this.hideMore = false
        this.openDrawer()
      } else {
        this.hideDrawer()
      }
    },
    // 打开抽屉
    openDrawer() {
      this.popupLayerClass = 'showLayer'
    },
    // 隐藏抽屉
    hideDrawer() {
      this.popupLayerClass = ''
      setTimeout(() => {
        this.hideMore = true
        this.hideEmoji = true
      }, 150)
    },
    // 选择图片发送
    chooseImage() {
      this.getImage('album')
    },
    //拍照发送
    camera() {
      this.getImage('camera')
    },

    //选照片 or 拍照
    getImage(type) {
      this.hideDrawer()
      uni.chooseImage({
        sourceType: [type],
        sizeType: ['original', 'compressed'], //可以指定是原图还是压缩图，默认二者都有
        success: (res) => {
          uni.showLoading({
            title: '发送中...'
          })
          for (let i = 0; i < res.tempFilePaths.length; i++) {
            uni.getImageInfo({
              src: res.tempFilePaths[i],
              success: (image) => {
                console.log(image.width)
                console.log(image.height)
                this.$store
                  .dispatch('uploadFile', {
                    filePath: res.tempFilePaths[i],
                    type: 'image',
                    userId: this.userId
                  })
                  .then(() => {
                    console.log(this.uploadUrl)
                    let msg = {
                      url: this.uploadUrl,
                      w: image.width,
                      h: image.height
                    }
                    uni.hideLoading()
                    this.sendMsg(msg, 'img')
                  })
                  .catch(() => uni.hideLoading())
              }
            })
          }
        }
      })
    },
    // 选择表情
    chooseEmoji() {
      this.hideMore = true
      if (this.hideEmoji) {
        this.hideEmoji = false
        this.openDrawer()
      } else {
        this.hideDrawer()
      }
    },
    //添加表情
    addEmoji(em) {
      // this.textMsg += em.alt
      this.textMsg += em
    },

    //获取焦点，如果不是选表情ing,则关闭抽屉
    textareaFocus() {
      if (this.popupLayerClass == 'showLayer' && this.hideMore == false) {
        this.hideDrawer()
      }
    },
    // 发送文字消息
    sendText() {
      this.hideDrawer() //隐藏抽屉
      if (!this.textMsg) {
        return
      }
      // let content = this.replaceEmoji(this.textMsg)
      // let msg = { text: content }
      let msg = { text: this.textMsg }
      this.sendMsg(msg, 'text')
      this.textMsg = '' //清空输入框
    },
    //替换表情符号为图片
    replaceEmoji(str) {
      let replacedStr = str.replace(/\[([^(\]|\[)]*)\]/g, (item, index) => {
        console.log('item: ' + item)
        for (let i = 0; i < this.emojiList.length; i++) {
          let row = this.emojiList[i]
          for (let j = 0; j < row.length; j++) {
            let EM = row[j]
            if (EM.alt == item) {
              //在线表情路径，图文混排必须使用网络路径，请上传一份表情到你的服务器后再替换此路径
              //比如你上传服务器后，你的100.gif路径为https://www.xxx.com/emoji/100.gif 则替换onlinePath填写为https://www.xxx.com/emoji/
              let onlinePath = emojiUrl
              let imgstr =
                '<img style="vertical-align:middle;" src="' +
                onlinePath +
                EM.url +
                '">'
              console.log('imgstr: ' + imgstr)
              return imgstr
            }
          }
        }
      })
      return replacedStr
    },

    // 发送消息
    async sendMsg(content, type) {
      //实际应用中，此处应该提交长连接，模板仅做本地处理。
      var nowDate = new Date().getTime()
      const userMsgList = this.msgList.filter((i) => i.type === 'user')
      const lastTime =
        userMsgList?.length > 0
          ? [...userMsgList].reverse().find((i) => i.msg.time).msg.time
          : 0
      let lastid =
        userMsgList?.length > 0
          ? userMsgList[userMsgList.length - 1].msg.id
          : -1
      lastid++
      let msg = {
        type: 'user',
        msg: {
          id: lastid,
          showTime: Time.noFormatChatTime(nowDate, lastTime),
          time: nowDate,
          type: type,
          userinfo: {
            uid: this.userId,
            username: this.username,
            face: this.avatar
          },
          content: content
        }
      }
      // 发送消息
      try {
        await this.$store.dispatch('chat/send', msg)

        // 更新小火人状态（仅私聊）
        if (!this.isCircle && this.toUserId) {
          await this.updateFirePersonChat()
        }

        // 给添加到页面的消息添加样式
        // let message = _.cloneDeep(msg)
        /*
        let message = cloneLoop(msg)
        let item =
          '<div style="display: flex;align-items: center;word-wrap:break-word;">' +
          content +
          '</div>'
				message.msg.content = item
				 */
        this.screenMsg(msg)
      } catch (error) {
        uni.showToast({
          icon: 'none',
          title: '发送失败'
        })
      }
    },

    // 添加文字消息到列表
    addTextMsg(msg) {
      this.msgList.push(msg)
    },
    // 添加语音消息到列表
    addVoiceMsg(msg) {
      this.msgList.push(msg)
    },
    // 添加图片消息到列表
    addImgMsg(msg) {
      msg.msg.content = this.setPicSize(msg.msg.content)
      this.msgImgList.push(msg.msg.content.url)
      this.msgList.push(msg)
    },
    addRedEnvelopeMsg(msg) {
      this.msgList.push(msg)
    },
    // 添加系统文字消息到列表
    addSystemTextMsg(msg) {
      this.msgList.push(msg)
    },
    // 预览图片
    showPic(msg) {
      uni.previewImage({
        indicator: 'none',
        current: msg.content.url,
        urls: this.msgImgList
      })
    },
    // 播放语音
    playVoice(msg) {
      this.playMsgid = msg.id
      this.AUDIO.src = msg.content.url
      this.$nextTick(function () {
        this.AUDIO.play()
      })
    },
    // 录音开始
    voiceBegin(e) {
      if (e.touches.length > 1) {
        return
      }
      this.initPoint.Y = e.touches[0].clientY
      this.initPoint.identifier = e.touches[0].identifier
      this.RECORDER.start({ format: 'mp3' }) //录音开始,
    },
    //录音开始UI效果
    recordBegin(e) {
      this.recording = true
      this.voiceTis = '松开 结束'
      this.recordLength = 0
      this.recordTimer = setInterval(() => {
        this.recordLength++
      }, 1000)
    },
    // 录音被打断
    voiceCancel() {
      this.recording = false
      this.voiceTis = '按住 说话'
      this.recordTis = '手指上滑 取消发送'
      this.willStop = true //不发送录音
      this.RECORDER.stop() //录音结束
    },
    // 录音中(判断是否触发上滑取消发送)
    voiceIng(e) {
      if (!this.recording) {
        return
      }
      let touche = e.touches[0]
      //上滑一个导航栏的高度触发上滑取消发送
      if (this.initPoint.Y - touche.clientY >= uni.upx2px(100)) {
        this.willStop = true
        this.recordTis = '松开手指 取消发送'
      } else {
        this.willStop = false
        this.recordTis = '手指上滑 取消发送'
      }
    },
    // 结束录音
    voiceEnd(e) {
      if (!this.recording) {
        return
      }
      this.recording = false
      this.voiceTis = '按住 说话'
      this.recordTis = '手指上滑 取消发送'
      this.RECORDER.stop() //录音结束
    },
    //录音结束(回调文件)
    recordEnd(e) {
      clearInterval(this.recordTimer)
      if (!this.willStop) {
        console.log('e: ' + JSON.stringify(e))
        this.$store
          .dispatch('uploadFile', {
            filePath: e.tempFilePath,
            type: 'voice',
            userId: this.userId
          })
          .then(() => {
            console.log(this.uploadUrl)

            let msg = {
              length: 0,
              url: this.uploadUrl
            }
            let min = parseInt(this.recordLength / 60)
            let sec = this.recordLength % 60
            min = min < 10 ? '0' + min : min
            sec = sec < 10 ? '0' + sec : sec
            msg.length = min + ':' + sec
            this.sendMsg(msg, 'voice')
          })
      } else {
        console.log('取消发送录音')
      }
      this.willStop = false
    },
    // 切换语音/文字输入
    switchVoice() {
      this.hideDrawer()
      this.isVoice = this.isVoice ? false : true
    },
    discard() {
      return
    },

    // 初始化小火人状态
    async initFirePersonStatus() {
      // 先从本地 store 获取
      const localStatus = this.getFirePersonByUserId(this.toUserId)
      if (localStatus) {
        this.firePersonStatus = { ...localStatus }
      }

      // 尝试从服务器获取最新状态
      try {
        const serverStatus = await this.$store.dispatch('firePerson/fetchFirePersonStatus', this.toUserId)
        if (serverStatus) {
          this.firePersonStatus = { ...serverStatus }
        }
      } catch (e) {
        console.log('从服务器获取小火人状态失败', e)
      }
    },

    // 更新小火人聊天状态
    async updateFirePersonChat() {
      try {
        const newStatus = await this.$store.dispatch('firePerson/updateChat', this.toUserId)
        if (newStatus) {
          this.firePersonStatus = { ...newStatus }
        }
      } catch (e) {
        console.log('更新小火人状态失败', e)
      }
    },

    // 显示小火人详情
    showFirePersonDetail() {
      const { consecutiveDays, experience, isActive } = this.firePersonStatus
      let title = isActive ? '🔥 小火人模式' : '🕯️ 养火中'
      let content = `连续聊天 ${consecutiveDays} 天\n`
      
      if (isActive) {
        content += `当前经验: ${experience}\n`
        content += `距离升级还需: ${100 - (experience % 100)} 经验`
      } else {
        const remainingDays = 10 - consecutiveDays
        if (remainingDays > 0) {
          content += `再连续聊天 ${remainingDays} 天即可开启小火人模式`
        }
      }

      uni.showModal({
        title: title,
        content: content,
        showCancel: false,
        confirmText: '知道了'
      })
    },

    // ========== 消息增强功能 ==========

    // 显示消息操作菜单
    showMsgActions(msg, event) {
      if (!msg || !msg.msg) return
      
      this.actionMenuMessage = msg
      
      if (event && event.touches && event.touches.length > 0) {
        const touch = event.touches[0]
        this.actionMenuPosition = {
          x: touch.clientX * 2,
          y: touch.clientY * 2
        }
      } else {
        this.actionMenuPosition = {
          x: this.windowWidth / 2,
          y: 400
        }
      }
      
      this.showActionsMenu = true
    },

    // 关闭消息操作菜单
    closeActionsMenu() {
      this.showActionsMenu = false
      this.actionMenuMessage = null
    },

    // 处理消息撤回
    async handleRecallMsg(msg) {
      if (!msg || !msg.msg) return
      
      if (!canRecallMessage(msg)) {
        uni.showToast({
          title: '已超过撤回时间限制',
          icon: 'none'
        })
        return
      }

      const result = await this.$store.dispatch('chat/sendRecallMessage', {
        msgId: msg.msg.id,
        targetId: this.targetId
      })

      if (result === false) {
        uni.showToast({
          title: '撤回失败',
          icon: 'none'
        })
      } else {
        uni.showToast({
          title: '已撤回',
          icon: 'success'
        })
      }

      this.closeActionsMenu()
    },

    // 处理消息编辑
    handleEditMsg(msg) {
      if (!msg || !msg.msg) return
      
      if (msg.msg.type !== textType && msg.msg.type !== editType && msg.msg.type !== quoteType) {
        uni.showToast({
          title: '只能编辑文字消息',
          icon: 'none'
        })
        return
      }

      this.editingMessage = msg
      this.textMsg = msg.msg.content?.text || ''
      
      uni.showModal({
        title: '编辑消息',
        content: this.textMsg,
        editable: true,
        placeholderText: '请输入新内容',
        success: async (res) => {
          if (res.confirm) {
            const newContent = res.content || this.textMsg
            if (newContent.trim() === '') {
              uni.showToast({
                title: '消息内容不能为空',
                icon: 'none'
              })
              return
            }

            const result = await this.$store.dispatch('chat/sendEditMessage', {
              msgId: msg.msg.id,
              targetId: this.targetId,
              newContent: newContent
            })

            if (result === false) {
              uni.showToast({
                title: '编辑失败',
                icon: 'none'
              })
            } else {
              uni.showToast({
                title: '已编辑',
                icon: 'success'
              })
            }
          }
        }
      })

      this.closeActionsMenu()
    },

    // 处理引用回复
    handleQuoteReply(msg) {
      if (!msg || !msg.msg) return
      
      if (msg.msg.isRecalled) {
        uni.showToast({
          title: '无法引用已撤回的消息',
          icon: 'none'
        })
        return
      }

      this.quoteMessage = msg
      this.editingMessage = null
      this.textMsg = ''
      
      uni.showToast({
        title: '已选择引用回复',
        icon: 'none'
      })

      this.closeActionsMenu()
    },

    // 取消引用回复
    cancelQuoteReply() {
      this.quoteMessage = null
      this.editingMessage = null
      this.textMsg = ''
    },

    // 处理复制消息
    handleCopyMsg(msg) {
      if (!msg || !msg.msg) return
      
      const content = msg.msg.content?.text || ''
      if (content) {
        uni.setClipboardData({
          data: content,
          success: () => {
            uni.showToast({
              title: '已复制',
              icon: 'success'
            })
          }
        })
      } else {
        uni.showToast({
          title: '该消息类型无法复制',
          icon: 'none'
        })
      }

      this.closeActionsMenu()
    },

    // 处理转发消息
    handleForwardMsg(msg) {
      if (!msg || !msg.msg) return
      
      if (msg.msg.isRecalled) {
        uni.showToast({
          title: '无法转发已撤回的消息',
          icon: 'none'
        })
        return
      }

      uni.showActionSheet({
        itemList: ['转发给好友', '转发到圈子'],
        success: (res) => {
          if (res.tapIndex === 0) {
            uni.showToast({
              title: '选择要转发的好友',
              icon: 'none'
            })
          } else if (res.tapIndex === 1) {
            uni.showToast({
              title: '选择要转发的圈子',
              icon: 'none'
            })
          }
        }
      })

      this.closeActionsMenu()
    },

    // 处理删除消息
    handleDeleteMsg(msg) {
      if (!msg || !msg.msg) return
      
      uni.showModal({
        title: '删除消息',
        content: '确定要删除这条消息吗？',
        confirmText: '删除',
        confirmColor: '#ff4d4f',
        success: (res) => {
          if (res.confirm) {
            const index = this.msgList.findIndex(item => item.msg && item.msg.id === msg.msg.id)
            if (index !== -1) {
              this.msgList.splice(index, 1)
              uni.showToast({
                title: '已删除',
                icon: 'success'
              })
            }
          }
        }
      })

      this.closeActionsMenu()
    },

    // 发送输入状态
    sendTypingStatus(isTyping) {
      if (!this.targetId) return
      
      this.$store.dispatch('chat/sendTypingStatus', { isTyping })
    }
  }
}
</script>
<style lang="scss">
@import './style.scss';

.navbar-title {
  display: flex;
  align-items: center;
  justify-content: center;

  .title-text {
    font-size: 34rpx;
    font-weight: 500;
    color: #333333;
    margin-right: 10rpx;
  }
}

.to-create {
  .create-img {
    position: relative;
    left: 40%;
    top: -15rpx;
  }
}

.to_title {
  width: 100%;
  text-align: center;
  position: fixed;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);

  .title-img {
    position: absolute;
    top: -300rpx;
    left: 50%;
    transform: translateX(-50%);
  }
}

.notice {
  position: fixed;
  right: 0;
  bottom: 50%;
  z-index: 999;

  .notice-content {
    position: fixed;
    top: 25%;
    left: 100%;
  }

  @keyframes notice-slide-right {
    0% {
      opacity: 0;
      left: 100%;
    }

    100% {
      opacity: 1;
      left: 50%;
      transform: translateX(-50%);
    }
  }

  .notice-btn {
    position: relative;
    left: 30%;
  }
}

// ========== 消息增强功能样式 ==========

// 撤回消息样式
.recall-msg {
  .recall-icon {
    margin-right: 10rpx;
    font-size: 28rpx;
  }
}

// 撤回的消息行
.recalled {
  width: 100%;
  display: flex;
  justify-content: center;
  margin: 20rpx 0;
}

// 引用回复预览
.quote-preview {
  width: 100%;
  margin-bottom: 8rpx;
  padding: 12rpx 16rpx;
  border-radius: 12rpx;
  background-color: rgba(0, 0, 0, 0.05);
  border-left: 4rpx solid #f06c7a;
  box-sizing: border-box;

  .quote-header {
    display: flex;
    align-items: center;
    margin-bottom: 6rpx;

    .quote-username {
      font-size: 24rpx;
      color: #999999;
      font-weight: 500;
    }
  }

  .quote-content {
    display: flex;
    align-items: center;

    .quote-text {
      font-size: 26rpx;
      color: #666666;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 100%;
    }
  }
}

// 自己的引用预览
.my-quote {
  background-color: rgba(255, 255, 255, 0.2);
  border-left: 4rpx solid #ffffff;
}

// 别人的引用预览
.other-quote {
  background-color: rgba(240, 108, 122, 0.05);
  border-left: 4rpx solid #f06c7a;
}

// 编辑标记
.edit-mark {
  font-size: 22rpx;
  color: rgba(255, 255, 255, 0.6);
  margin-left: 10rpx;
  vertical-align: super;
}

// 别人的编辑标记
.other-edit-mark {
  color: rgba(102, 102, 102, 0.6);
}

// 消息状态
.msg-status {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-top: 6rpx;
  padding-right: 10rpx;

  .status-icon {
    display: flex;
    align-items: center;
    justify-content: center;

    .status-text {
      font-size: 20rpx;
      color: #999999;
    }
  }

  // 发送中
  .sending {
    .status-text {
      color: #999999;
      animation: sendingPulse 1s ease-in-out infinite;
    }
  }

  // 已发送
  .sent {
    .status-text {
      color: #999999;
    }
  }

  // 已读
  .read {
    .status-text {
      color: #1890ff;
    }
  }

  // 发送失败
  .failed {
    .status-text {
      color: #ff4d4f;
      font-weight: bold;
    }
  }
}

// 发送中动画
@keyframes sendingPulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

// 引用回复预览栏
.quote-preview-bar {
  position: fixed;
  bottom: 100rpx;
  left: 0;
  right: 0;
  background-color: #ffffff;
  border-top: 1rpx solid #eeeeee;
  z-index: 30;
  padding: 16rpx 20rpx;

  .quote-preview-content {
    display: flex;
    flex-direction: column;
    width: 100%;

    .quote-preview-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 8rpx;

      .quote-preview-title {
        font-size: 26rpx;
        color: #f06c7a;
        font-weight: 500;
      }

      .quote-preview-close {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 8rpx;

        .close-icon {
          font-size: 28rpx;
          color: #999999;
        }
      }
    }

    .quote-preview-text {
      display: flex;
      align-items: center;
      width: 100%;

      text {
        font-size: 28rpx;
        color: #666666;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 100%;
      }
    }
  }
}

// 对方输入状态显示
.typing-status-bar {
  position: fixed;
  bottom: 100rpx;
  left: 20rpx;
  background-color: rgba(255, 255, 255, 0.95);
  border-radius: 30rpx;
  padding: 12rpx 20rpx;
  display: flex;
  align-items: center;
  z-index: 30;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.1);

  .typing-indicator {
    display: flex;
    align-items: center;
    margin-right: 12rpx;

    .typing-dot {
      width: 10rpx;
      height: 10rpx;
      background-color: #f06c7a;
      border-radius: 50%;
      margin-right: 6rpx;
      animation: typingBounce 1.4s ease-in-out infinite;

      &:nth-child(1) {
        animation-delay: 0s;
      }

      &:nth-child(2) {
        animation-delay: 0.2s;
      }

      &:nth-child(3) {
        animation-delay: 0.4s;
        margin-right: 0;
      }
    }
  }

  .typing-text {
    font-size: 24rpx;
    color: #666666;
  }
}

// 输入状态动画
@keyframes typingBounce {
  0%, 60%, 100% {
    transform: translateY(0);
  }
  30% {
    transform: translateY(-8rpx);
  }
}

// 调整输入栏位置（当有引用预览或输入状态时）
.input-box {
  &.showLayer {
    bottom: 200rpx;
  }
}
</style>
