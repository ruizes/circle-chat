# Circle-Chat 圈聊项目说明文档

## 项目简介

这是一个基于 uni-app 开发的跨平台附近聊天交友产品，名为"圈聊"。用户可以通过位置信息发现附近的圈子，加入感兴趣的圈子进行交流，也可以与其他用户进行一对一私聊。

---

## 目录

- [技术栈](#技术栈)
- [项目结构](#项目结构)
- [核心功能](#核心功能)
- [核心代码分析](#核心代码分析)
- [技术特点](#技术特点)
- [存在的问题](#存在的问题)
- [快速开始](#快速开始)

---

## 技术栈

### 核心框架
| 技术 | 说明 |
|------|------|
| **uni-app** | 跨平台开发框架，基于 Vue 2.x |
| **Vuex** | 状态管理 |
| **Vue Router** | 路由管理（uni-app 内置） |

### UI 框架
| 技术 | 说明 |
|------|------|
| **uView UI** | 主要 UI 组件库，提供丰富的组件 |
| **ColorUI** | 自定义导航栏、样式工具等 |

### 网络与通信
| 技术 | 说明 |
|------|------|
| **luch-request** | 基于 Promise 的 uni-app 请求库，封装 HTTP 请求 |
| **WebSocket** | 实时消息通信 |

### 工具库
| 技术 | 说明 |
|------|------|
| **lodash** | 实用工具函数库 |
| **crypto-js** | 加密解密库 |
| **腾讯地图 SDK** | 地图服务（H5 端） |

### 支持平台
- **H5** (Web 端)
- **微信小程序**
- **百度小程序**
- **App** (Android / iOS)

---

## 项目结构

```
circle-chat/
├── api/                          # API 接口层
│   ├── chat.js                  # 聊天相关接口
│   ├── circle.js                # 圈子相关接口
│   ├── common.js                # 通用接口
│   ├── focus.js                 # 关注相关接口
│   ├── invite.js                # 邀请相关接口
│   └── user.js                  # 用户相关接口
│
├── components/                   # 自定义组件
│   ├── custom-avatar/           # 自定义头像组件
│   ├── custom-circle-detail/    # 圈子详情组件
│   ├── custom-circle-list/      # 圈子列表组件
│   ├── custom-focus-list/       # 关注列表组件
│   ├── custom-nearby-circle-list/  # 附近圈子列表
│   ├── custom-previewImage/     # 图片预览组件
│   ├── custom-update-avatar/    # 更新头像组件
│   ├── custom-update-info/      # 更新信息组件
│   ├── fire-person/             # 小火人组件（新增）
│   ├── mehaotian-search-revision/  # 搜索组件
│   ├── skeleton/                 # 骨架屏组件
│   ├── uni-badge/                # 角标组件
│   ├── uni-icons/                # 图标组件
│   ├── uni-list/                 # 列表组件
│   ├── uni-nav-bar/              # 导航栏组件
│   └── watch-login/              # 登录监听组件
│
├── config/                       # 配置文件
│   └── config.js                # 全局配置（API地址、常量等）
│
├── helpers/                      # 辅助函数
│   ├── chat.js                  # 聊天相关工具（消息格式化等）
│   ├── localStore.js            # 本地存储封装
│   ├── request.js               # HTTP 请求封装
│   ├── time.js                  # 时间处理工具
│   └── utils.js                 # 通用工具函数
│
├── hybrid/                       # 混合页面（地图相关）
│   └── html/
│       ├── create-circle-map.html      # 创建圈地图页
│       ├── create-circle-map_baidu.html # 百度小程序创建圈地图
│       ├── nearby-circle-map.html      # 附近圈地图页
│       ├── nearby-circle-map_baidu.html # 百度小程序附近圈地图
│       ├── css/
│       ├── font/
│       └── js/
│
├── pages/                        # 页面文件
│   ├── circle/                   # Tab页 - 附近的圈
│   │   └── circle.vue
│   ├── login/                    # 登录相关页面
│   │   ├── login.vue            # 普通登录
│   │   ├── login-baidu/         # 百度小程序登录
│   │   ├── forget.vue           # 忘记密码
│   │   └── register.vue         # 注册
│   ├── me/                       # Tab页 - 我的
│   │   └── me.vue
│   ├── msg/                      # Tab页 - 消息
│   │   └── msg.vue
│   └── components/               # 子页面
│       ├── chat/                 # 聊天页面
│       │   ├── chat.vue
│       │   └── style.scss
│       ├── circle-album/         # 圈相册
│       ├── circle-detail/        # 圈详情
│       ├── circle-member/        # 圈成员
│       ├── circle-setting/       # 圈设置
│       ├── create-circle/        # 创建圈
│       ├── create-circle-map/    # 创建圈地图
│       ├── edit-circle-info/     # 编辑圈信息
│       ├── find-notice/          # 寻人寻物启事
│       ├── focus-list/           # 关注列表
│       ├── info/                 # 个人信息
│       ├── invite-member/        # 邀请成员
│       ├── manage-circle/        # 管理圈
│       ├── map-mode/             # 地图模式
│       ├── my-create-circle/     # 我创建的圈
│       ├── my-join-circle/       # 我加入的圈
│       ├── nearby-circle-map/    # 附近圈地图
│       ├── person-info/          # 个人资料
│       ├── person-signature/     # 个性签名
│       ├── receive-invite-list/  # 受邀列表
│       ├── search/               # 搜索
│       └── setting/              # 设置
│
├── static/                       # 静态资源
│   ├── HM-search/               # 搜索相关图标
│   ├── guide/                   # 引导图
│   ├── tabbar/                  # 底部导航图标
│   └── logo.png
│
├── store/                        # Vuex 状态管理
│   ├── modules/
│   │   ├── chat.js              # 聊天状态（WebSocket、消息等）
│   │   ├── circle.js            # 圈子状态
│   │   ├── firePerson.js        # 小火人状态（新增）
│   │   ├── focus.js             # 关注状态
│   │   ├── invite.js            # 邀请状态
│   │   └── user.js              # 用户状态
│   ├── index.js                 # Store 入口
│   ├── getters.js
│   ├── mutations.js
│   └── actions.js
│
├── uview-ui/                     # uView UI 框架源码
├── utils/                        # 第三方工具库
│   ├── crypto-js/
│   ├── image-tools/
│   ├── lodash/
│   └── luch-request/
│
├── App.vue                       # 应用入口组件
├── main.js                       # 主入口文件
├── pages.json                    # 页面配置（路由、tabbar等）
├── manifest.json                 # 应用配置（跨平台配置）
├── uni.scss                      # 全局样式变量
└── README.md
```

---

## 核心功能

### 1. 用户系统

#### 登录方式
- **邮箱登录**: 邮箱 + 密码
- **百度小程序授权登录**: 百度账号一键登录
- **注册流程**: 邮箱验证 → 设置密码 → 完善信息

#### 用户信息管理
- 头像上传与裁剪
- 昵称、性别、生日
- 个性签名
- 位置信息（自动获取并上报）

#### 特色功能
- **签到功能**: 每日签到
- **积分系统**: 用户积分
- **关注/粉丝**: 社交关系

---

### 2. 社交系统

#### 关注机制
- 单向关注
- **双向关注才能聊天**: 需要双方互相关注才能发起私聊

#### 个人主页
- 查看他人基本信息
- 关注状态显示
- 发起关注/取消关注

---

### 3. 圈子系统

#### 三种圈类型

| 类型 | 颜色 | 说明 |
|------|------|------|
| **交友圈** | 蓝色 | 普通社交圈 |
| **固定圈** | 黄色 | 固定场所/兴趣圈 |
| **紧急圈** | 红色 | 紧急情况通知圈 |

#### 圈功能

- **创建圈**:
  - 设置圈名称、类型、位置
  - 上传圈头像
  - 地图选点（腾讯地图）

- **加入圈**:
  - 搜索附近的圈
  - 地图模式查看
  - 列表模式查看

- **圈管理**（圈主）:
  - 编辑圈信息
  - 邀请成员
  - 管理成员
  - 发布公告

- **圈特色功能**:
  - **圈相册**: 固定圈专属相册
  - **紧急启事**: 紧急圈的寻人寻物功能
  - **圈公告**: 圈主发布公告

---

### 4. 聊天系统

#### 聊天类型
- **私聊**: 一对一聊天（需双向关注）
- **群聊**: 圈聊（圈内所有成员）

#### 消息类型
- **文字消息**: 支持表情
- **图片消息**: 支持拍照和相册选择
- **语音消息**: 按住录音，上滑取消

#### 实时通信（WebSocket）

核心特性：
- **心跳检测**: 定期发送心跳包保持连接
- **断线重连**: 连接断开后自动重连
- **消息类型区分**: 私聊消息 / 圈聊消息

消息流程：
```
发送方 → WebSocket → 服务器 → WebSocket → 接收方
                ↓
           本地存储（聊天列表、未读数）
```

#### 消息管理
- **未读数统计**: 全局未读数 + 会话未读数
- **会话置顶**: 新消息自动置顶
- **历史消息**: 分页加载历史记录
- **已读回执**: 进入聊天页标记为已读

---

### 5. 地图功能

#### 腾讯地图集成
- **附近的圈地图**: 地图上显示附近的圈子
- **创建圈选点**: 在地图上选择圈的位置
- **地图模式/列表模式切换**: 两种查看方式

---

### 6. 小火人功能（新增）

#### 功能说明
仿照抖音火花功能，增加用户粘性。

#### 核心规则
- **开启条件**: 两人连续聊天 **10 天** 自动开启
- **经验增加**: 每天第一次相互聊天 +10 经验
- **经验扣除**: 连续聊天中断，每天 -5 经验（最低为 0）
- **连续天数中断**: 超过 1 天未聊天，连续天数重置为 0

#### 显示位置
- 聊天页面导航栏标题旁
- 消息列表的私聊会话项

---

## 核心代码分析

### 1. 状态管理（Vuex）

#### 用户模块 (`store/modules/user.js`)

**核心状态**:
```javascript
state: {
    userId: '',           // 用户ID
    username: '',         // 用户名
    avatar: '',           // 头像
    sex: '',              // 性别
    birthday: '',         // 生日
    autograph: '',        // 个性签名
    myFocus: 0,           // 关注数
    myFans: 0,            // 粉丝数
    points: 0,            // 积分
    longitude: '',        // 经度
    latitude: '',         // 纬度
    setting: {},          // 用户设置
    isInit: false         // 是否已初始化
}
```

**核心方法**:
- `init()`: 初始化用户信息、位置、WebSocket
- `getPosition()`: 获取并上报位置信息（每 5 分钟一次）
- `login()`: 登录流程
- `getUserInfo()`: 获取用户详情
- `logout()`: 登出流程

---

#### 聊天模块 (`store/modules/chat.js`)

**这是最核心的模块之一**，管理 WebSocket 连接和消息。

**核心状态**:
```javascript
state: {
    isOpen: false,              // WebSocket 是否已打开
    isCircle: false,            // 当前是否是圈聊
    SocketTask: false,          // WebSocket 任务对象
    lockReconnect: false,       // 避免重复连接
    reconnectTimer: false,      // 重连定时器
    clientTimer: false,         // 客户端心跳定时器
    serverTimer: false,         // 服务端心跳定时器
    CurrentToUser: { ... },     // 当前私聊对象
    CurrentToCircle: { ... }    // 当前圈聊对象
}
```

**核心方法**:

1. **WebSocket 连接管理**:
   - `createWebSocket()`: 创建 WebSocket 连接
   - `socketInit()`: 初始化连接监听
   - `reconnect()`: 断线重连
   - `close()`: 关闭连接

2. **心跳检测**:
   ```javascript
   heartCheck({ state: { clientTimer, serverTimer, SocketTask }, commit }) {
       clientTimer && clearTimeout(clientTimer)
       serverTimer && clearTimeout(serverTimer)
       commit('setClientTimer', setTimeout(() => {
           // 发送心跳
           SocketTask.send({
               data: JSON.stringify({
                   type: 'SEND_HEART_TEST_REQUEST',
                   body: { message: '心跳检测' }
               })
           })
           // 等待服务端响应，超时则关闭
           commit('setServerTimer', setTimeout(() => {
               SocketTask.close()
           }, 3000))
       }, 3000))
   }
   ```

3. **消息处理**:
   - `message()`: 监听消息接收
   - `send()`: 发送消息
   - `updateChatList()`: 更新聊天列表
   - `updateChatDetail()`: 更新聊天详情

---

#### 圈子模块 (`store/modules/circle.js`)

**核心状态**:
```javascript
state: {
    circleList: [ ... ],        // 附近的圈列表（按类型分类）
    myJoinCircle: [],           // 我加入的圈
    myCreateCircle: [],         // 我创建的圈
    circleInfo: {},             // 当前圈详情
    circleMember: [],           // 圈成员列表
    urgent: {},                 // 紧急启事
    circleAlbum: []             // 圈相册
}
```

---

#### 小火人模块 (`store/modules/firePerson.js`)

**核心状态**:
```javascript
state: {
    firePersonList: [],         // 所有小火人状态列表
    currentFirePerson: null     // 当前聊天对象的小火人状态
}
```

**核心配置常量**:
```javascript
const CONSECUTIVE_DAYS_THRESHOLD = 10   // 开启小火人需要的连续天数
const EXP_PER_CHAT = 10                  // 每次聊天增加的经验
const EXP_DEDUCT_PER_DAY = 5             // 每天扣除的经验
```

**核心方法**:
- `initFirePersonList()`: 初始化本地存储的小火人列表
- `fetchFirePersonStatus()`: 从服务器获取状态
- `updateChat()`: 更新聊天记录（核心逻辑）
- `checkDailyReset()`: 检查每日重置

**更新逻辑（核心）**:
```javascript
async updateChat({ commit, state, rootGetters }, toUserId) {
    const today = new Date().toISOString().split('T')[0]
    let firePerson = state.firePersonList.find(item => item.toUserId === toUserId)
    
    if (!firePerson) {
        firePerson = {
            toUserId,
            consecutiveDays: 0,
            isActive: false,
            experience: 0,
            lastChatDate: '',
            todayChatCount: 0
        }
    }

    const lastChatDate = firePerson.lastChatDate
    
    // 计算连续天数
    if (lastChatDate === '') {
        firePerson.consecutiveDays = 1
    } else if (lastChatDate !== today) {
        const lastDate = new Date(lastChatDate)
        const currentDate = new Date(today)
        const diffDays = Math.floor((currentDate - lastDate) / (1000 * 60 * 60 * 24))
        
        if (diffDays === 1) {
            firePerson.consecutiveDays += 1  // 连续聊天
        } else if (diffDays > 1) {
            // 连续聊天中断
            if (firePerson.isActive) {
                firePerson.experience = Math.max(0, firePerson.experience - EXP_DEDUCT_PER_DAY * (diffDays - 1))
            }
            firePerson.consecutiveDays = 1  // 重置
        }
    }

    // 检查是否开启小火人模式
    if (firePerson.consecutiveDays >= CONSECUTIVE_DAYS_THRESHOLD && !firePerson.isActive) {
        firePerson.isActive = true
        uni.showToast({
            title: '恭喜！小火人模式已开启！',
            icon: 'none',
            duration: 2000
        })
    }

    // 增加经验（每天第一次聊天）
    if (firePerson.isActive) {
        if (firePerson.todayChatCount === 0 || lastChatDate !== today) {
            firePerson.experience += EXP_PER_CHAT
            firePerson.todayChatCount = 1
        }
    }

    firePerson.lastChatDate = today
    commit('updateFirePerson', { toUserId, data: firePerson })
    
    return firePerson
}
```

---

### 2. 网络请求封装 (`helpers/request.js`)

基于 `luch-request` 封装，提供统一的请求处理。

**核心配置**:
```javascript
const http = new Request()

// 设置基础URL
http.setConfig((config) => {
    config.baseURL = baseUrl  // 从 config.js 读取
    return config
})
```

**请求拦截器**:
```javascript
http.interceptors.request.use(
    (config) => {
        // 自动注入 sessionId
        const sessionId = uni.getStorageSync('sessionId')
        if (sessionId) config.header.sessionId = sessionId
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)
```

**响应拦截器**:
```javascript
http.interceptors.response.use(
    (response) => {
        const { code } = response.data
        // 401 未授权，自动跳转登录
        if (code == 401) {
            uni.clearStorageSync()
            uni.reLaunch({ url: '/pages/login/login' })
        }
        return response
    },
    (error) => {
        // 统一错误提示
        if (error && error.statusCode) {
            switch (error.statusCode) {
                case 403: error.msg = '拒绝访问'; break
                case 404: error.msg = '请求错误,未找到该资源'; break
                case 500: error.msg = error.response.data.msg; break
                default: error.msg = `连接错误 ${error.statusCode}`
            }
        } else {
            error.msg = '连接到服务器失败'
        }
        uni.showToast({ icon: 'none', title: error.msg })
        return Promise.reject(error)
    }
)
```

**统一请求方法**:
```javascript
const $request = (url, Options) => {
    return new Promise((resolve, reject) => {
        http.middleware({
            method: Options.method || 'GET',
            data: Options.data,      // POST 参数
            params: Options.params,  // GET 参数
            url,
            ...Options
        }).then((res) => {
            // 统一处理响应格式
            if (res?.data?.code == 0) {
                resolve(res.data.data)
            } else {
                uni.showToast({ icon: 'none', title: res?.data?.msg })
                reject(res?.data)
            }
        }).catch((err) => {
            reject(err)
        })
    })
}
```

---

### 3. 聊天页面 (`pages/components/chat/chat.vue`)

**核心功能**:
- 消息列表渲染
- 输入框处理（文字、语音、表情、图片）
- 历史消息分页加载
- 语音录制与播放

**关键方法**:

1. **发送消息**:
```javascript
async sendMsg(content, type) {
    // 构建消息对象
    let msg = {
        type: 'user',
        msg: {
            id: lastid,
            showTime: Time.noFormatChatTime(nowDate, lastTime),
            time: nowDate,
            type: type,  // text/img/voice
            userinfo: { ... },
            content: content
        }
    }
    
    // 发送到 WebSocket
    await this.$store.dispatch('chat/send', msg)
    
    // 更新小火人状态（仅私聊）
    if (!this.isCircle && this.toUserId) {
        await this.updateFirePersonChat()
    }
    
    // 添加到页面显示
    this.screenMsg(msg)
}
```

2. **接收消息**:
```javascript
// 在 onReady 中监听
uni.$on('UserChat', (data) => {
    if (
        (this.CurrentToUser.userId === data.body.userId &&
         data.type === receiveOneType) ||  // 私聊消息
        (this.CurrentToCircle.circleId === data.body.circleId &&
         data.type === receiveCircleType)   // 圈聊消息
    ) {
        let msg = chatFormat(data, { ... })
        
        // 如果是对方发来的消息，更新小火人状态
        if (msg.msg.userinfo.uid != this.myuid) {
            if (!this.isCircle && this.toUserId) {
                this.updateFirePersonChat()
            }
        }
        
        this.screenMsg(msg)
    }
})
```

3. **消息筛选处理**:
```javascript
screenMsg(msg) {
    if (msg.type == 'system') {
        // 系统消息
        switch (msg.msg.type) {
            case 'text': this.addSystemTextMsg(msg); break
        }
    } else if (msg.type == 'user') {
        // 用户消息
        switch (msg.msg.type) {
            case 'text': this.addTextMsg(msg); break
            case 'voice': this.addVoiceMsg(msg); break
            case 'img': this.addImgMsg(msg); break
        }
        
        // 非自己的消息震动
        if (msg.msg.userinfo.uid != this.myuid) {
            uni.vibrateLong()
        }
    }
}
```

---

### 4. 配置文件 (`config/config.js`)

```javascript
module.exports = {
    // 基础配置
    baseUrl: 'https://www.circlechat.top/api',
    websocketUrl: 'wss://www.circlechat.top/websocket',
    emojiUrl: 'https://www.circlechat.top/files/emoji/',
    
    // 地图页面
    createCircleMapUrl: 'https://www.circlechat.top/hybrid/html/create-circle-map.html',
    nearbyCircleMapUrl: 'https://www.circlechat.top/hybrid/html/nearby-circle-map.html',
    
    // 上传地址
    uploadImgUrl: 'https://www.circlechat.top/api/down/upload',
    uploadUrgentImgUrl: 'https://www.circlechat.top/api/down/uploadUrgentCircleImage',
    
    // WebSocket 消息类型
    sendOneType: 'SEND_TO_ONE_REQUEST',        // 发送私聊
    receiveOneType: 'SEND_TO_USER_REQUEST',     // 接收私聊
    sendCircleType: 'SEND_TO_ALL_REQUEST',      // 发送圈聊
    receiveCircleType: 'SEND_TO_CIRCLE_REQUEST', // 接收圈聊
    
    // 消息类型
    textType: 'text',
    imgType: 'img',
    voiceType: 'voice',
    
    // 存储键名
    chatListName: 'chatList',
    noReadNumName: 'noReadNum'
}
```

---

## 技术特点

### 1. 跨平台支持

通过 uni-app 框架，一套代码支持多平台：
- **H5**: 响应式 Web 页面
- **微信小程序**: 微信生态
- **百度小程序**: 百度智能小程序
- **App**: Android / iOS 原生应用

### 2. 条件编译

大量使用 uni-app 的条件编译特性，针对不同平台做差异化处理：

```javascript
// 示例：百度小程序特定逻辑
// #ifdef MP-BAIDU
uni.checkSession({ ... })
// #endif

// 示例：非百度小程序逻辑
// #ifndef MP-BAIDU
uni.reLaunch({ url: '/pages/login/login' })
// #endif
```

**主要差异点**:
- 登录方式不同（百度小程序授权 vs 普通邮箱登录）
- 位置获取方式不同
- 页面导航方式略有差异

### 3. 本地存储策略

使用 `uni.getStorageSync` / `uni.setStorageSync` 进行本地缓存：

**缓存内容**:
- `userinfo`: 用户基本信息
- `chatList`: 聊天会话列表
- `noReadNum`: 总未读数
- `sessionId`: 会话标识
- `firePersonList`: 小火人状态列表（新增）

**缓存优点**:
- 减少网络请求
- 提升用户体验（离线也能看到历史消息）
- 快速恢复应用状态

### 4. WebSocket 实时通信

**架构设计**:
```
┌─────────────┐     WebSocket      ┌─────────────┐
│   客户端 A   │ ◄────────────────► │   服务器    │
└─────────────┘                    └─────────────┘
       ▲                                  ▲
       │                                  │
       │         WebSocket                │
       ▼                                  ▼
┌─────────────┐                    ┌─────────────┐
│   客户端 B   │ ◄────────────────► │   服务器    │
└─────────────┘                    └─────────────┘
```

**核心机制**:
1. **心跳检测**: 每 3 秒发送心跳，超时则重连
2. **断线重连**: 连接断开后自动尝试重连（每 3 秒一次）
3. **消息队列**: 发送失败的消息处理
4. **状态同步**: 服务器主动推送消息更新

### 5. 模块化设计

**目录模块化**:
- `api/`: 接口层，与后端一一对应
- `store/modules/`: 状态管理，按功能模块划分
- `pages/`: 页面层，按业务模块组织
- `components/`: 组件层，可复用 UI 组件

**优点**:
- 职责清晰
- 便于维护
- 易于扩展

---

## 存在的问题

### 1. 技术栈混乱

**UI 框架混用**:
- 同时使用 **uView UI** 和 **ColorUI**
- 两套框架样式可能冲突
- 增加包体积

**建议**:
- 统一使用一套 UI 框架（推荐 uView UI，功能更完善）
- 或者使用 Tailwind CSS 等原子化 CSS 方案

### 2. 条件编译过多

**问题表现**:
- 代码中大量 `#ifdef MP-BAIDU` / `#ifndef MP-BAIDU`
- 不同平台逻辑分散，难以维护
- 增加测试复杂度

**建议**:
- 抽象平台差异到统一的接口层
- 使用适配器模式封装平台特定逻辑
- 如果不需要支持百度小程序，可以移除相关代码

### 3. 缺少类型安全

**问题表现**:
- 纯 JavaScript 项目
- 没有 TypeScript
- 大型项目中容易出现类型错误

**建议**:
- 迁移到 TypeScript
- 或者使用 JSDoc 注释提供类型提示
- 定义接口和类型声明文件

### 4. 代码质量问题

**问题表现**:
- 部分代码缺少注释
- 部分逻辑可以进一步抽象
- 错误处理不够完善
- 缺少单元测试

**建议**:
- 添加关键逻辑的代码注释
- 提取公共逻辑到工具函数
- 完善错误处理和边界情况
- 增加单元测试覆盖

### 5. 缺少构建优化

**问题表现**:
- 没有看到高级的打包配置
- 可能存在代码冗余
- 首屏加载优化不足

**建议**:
- 配置代码分割
- 使用 Tree Shaking
- 优化图片资源
- 配置 CDN 加速

---

## 快速开始

### 环境准备

1. **安装 HBuilderX**: uni-app 官方推荐 IDE
2. **或者使用 VS Code**: 配合 uni-app 插件

### 安装依赖

```bash
# 目前项目没有使用 npm 管理依赖，直接使用 uni-app 内置
# 如果需要添加 npm 依赖，可以：
npm init -y
npm install
```

### 运行项目

#### 方式一：使用 HBuilderX

1. 打开项目目录
2. 菜单栏选择「运行」→「运行到浏览器」→ Chrome
3. 或者「运行」→「运行到小程序模拟器」→ 微信开发者工具

#### 方式二：使用命令行（需要配置）

```bash
# H5
npm run dev:h5

# 微信小程序
npm run dev:mp-weixin

# App
npm run dev:app
```

### 配置修改

修改 `config/config.js` 中的后端地址：

```javascript
module.exports = {
    baseUrl: 'https://www.circlechat.top/api',  // 修改为你的后端地址
    websocketUrl: 'wss://www.circlechat.top/websocket',  // WebSocket 地址
    // ...
}
```

修改 `manifest.json` 中的小程序 appid：

```json
{
    "mp-weixin": {
        "appid": "touristappid"  // 修改为你的微信小程序 appid
    },
    "mp-baidu": {
        "appid": "22864830"  // 修改为你的百度小程序 appid
    }
}
```

### 后端接口说明

项目需要配合后端服务使用，主要接口包括：

#### 用户相关
- `POST /user/login` - 登录
- `POST /user/register` - 注册
- `GET /user/getUserIdFromToken` - 获取用户信息
- `POST /user/updatePosition` - 更新位置

#### 聊天相关
- `GET /chat/getChatList` - 获取聊天列表
- `GET /chat/queryPrivateChatByPage` - 获取私聊历史
- `GET /chat/queryCircleChatByPage` - 获取圈聊历史
- `POST /chat/readMsg` - 标记消息已读

#### 圈子相关
- `GET /circle/nearlyCircle` - 获取附近的圈
- `POST /circle/creatCircle` - 创建圈
- `POST /circle/joinCircle` - 加入圈
- `GET /circle/getCircleInfo` - 获取圈详情

#### WebSocket 消息类型
- `SEND_TO_ONE_REQUEST` - 发送私聊
- `SEND_TO_ALL_REQUEST` - 发送圈聊
- `SEND_HEART_TEST_REQUEST` - 心跳检测

---

## 总结

这是一个功能相对完善的社交聊天应用，具备以下特点：

**优点**:
- ✅ 跨平台支持（H5、小程序、App）
- ✅ 实时聊天功能（WebSocket）
- ✅ 位置社交（附近的圈）
- ✅ 模块化设计
- ✅ 完善的状态管理

**待改进**:
- ⚠️ 技术栈可统一
- ⚠️ 条件编译可优化
- ⚠️ 缺少类型安全
- ⚠️ 代码质量可提升
- ⚠️ 缺少测试覆盖

**适合场景**:
- 作为学习 uni-app 开发的参考项目
- 作为社交类应用的基础框架
- 学习 WebSocket 实时通信的实现

---

## 更新日志

### 2026-04-16 - 新增小火人功能

**新增文件**:
- `api/firePerson.js` - 小火人 API 接口
- `store/modules/firePerson.js` - 小火人状态管理
- `components/fire-person/fire-person.vue` - 小火人 UI 组件

**修改文件**:
- `pages/components/chat/chat.vue` - 聊天页面集成小火人
- `pages/msg/msg.vue` - 消息列表显示小火人标识

**功能说明**:
- 连续聊天 10 天开启小火人模式
- 每天第一次聊天 +10 经验
- 连续中断每天 -5 经验
- 在聊天页和消息列表显示小火人状态

---

*文档最后更新: 2026-04-16*
