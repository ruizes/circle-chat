import {
	websocketUrl,
	receiveOneType,
	receiveCircleType,
	chatListName,
	textType,
	imgType,
	voiceType,
	recallType,
	editType,
	quoteType,
	MSG_STATUS_SENDING,
	MSG_STATUS_SENT,
	MSG_STATUS_READ,
	MSG_STATUS_FAILED,
	readReceiptType,
	receiveReadReceiptType,
	recallMsgType,
	receiveRecallMsgType,
	editMsgType,
	receiveEditMsgType,
	typingType,
	receiveTypingType,
	msgDetailName
} from '@/config/config.js'
import localStore from '@/helpers/localStore.js'
import {
	chatFormat,
	updateNoReadNum,
	initTabBarBadge,
	formatMsg,
	chatListFormat,
	generateMsgId,
	canRecallMessage,
	createRecallMessage,
	createEditMessage,
	markMsgAsRead,
	markMsgAsSent,
	markMsgAsFailed
} from '@/helpers/chat.js'
import { getOldChatList, getNoReadNum, readMsg } from '@/api/chat.js'

const state = {
	isOpen: false,
	isCircle: false,
	toClose: false,
	SocketTask: false,
	lockReconnect: false,
	reconnectTimer: false,
	clientTimer: false,
	serverTimer: false,
	CurrentToUser: {
		userId: 0,
		username: '',
		avatar: ''
	},
	CurrentToCircle: {
		circleId: 0,
		circleName: '',
		circleAvatar: '',
		circleType: '',
		notice: '',
		userId: 0
	},
	typingUsers: {},
	currentTypingUser: null,
	lastReadMsgId: 0
}

const getters = {
	getChatDetail: (state) => (targetId, isCircle = false) => {
		const key = isCircle ? msgDetailName + 'circle_' + targetId : msgDetailName + 'user_' + targetId
		return localStore.get(key) || []
	},

	getMsgById: (state, getters) => (targetId, msgId, isCircle = false) => {
		const list = getters.getChatDetail(targetId, isCircle)
		return list.find(item => item.msg && item.msg.id === msgId)
	},

	getLastSendMsg: (state, getters) => (targetId, userId, isCircle = false) => {
		const list = getters.getChatDetail(targetId, isCircle)
		return list.filter(item => item.msg && item.msg.userinfo && item.msg.userinfo.uid === userId).pop()
	},

	getUnreadMsgs: (state, getters) => (targetId, lastReadMsgId, isCircle = false) => {
		const list = getters.getChatDetail(targetId, isCircle)
		return list.filter(item => item.msg && item.msg.id > lastReadMsgId)
	},

	isTyping: (state) => (userId) => {
		const typing = state.typingUsers[userId]
		if (!typing) return false
		const now = Date.now()
		return (now - typing.timestamp) < 5000
	}
}

const mutations = {
	setIsOpen(state, isOpen) {
		state.isOpen = isOpen
	},
	setToClose(state, toClose) {
		state.toClose = toClose
	},
	setLockReconnect(state, lockReconnect) {
		state.lockReconnect = lockReconnect
	},
	setReconnectTimer(state, timer) {
		state.reconnectTimer = timer
	},
	setClientTimer(state, timer) {
		state.clientTimer = timer
	},
	setServerTimer(state, timer) {
		state.serverTimer = timer
	},
	setIsCircle(state, isCircle) {
		state.isCircle = isCircle
	},
	setSocketTask(state, SocketTask) {
		state.SocketTask = SocketTask
	},
	setCurrentToUser(state, { userId, username, avatar }) {
		state.CurrentToUser.userId = userId
		state.CurrentToUser.username = username
		state.CurrentToUser.avatar = avatar
	},
	setCurrentToCircle(
		state,
		{ circleId, circleName, circleAvatar, circleType, notice, userId }
	) {
		state.CurrentToCircle.circleId = circleId
		state.CurrentToCircle.circleName = circleName
		state.CurrentToCircle.circleAvatar = circleAvatar
		state.CurrentToCircle.circleType = circleType
		state.CurrentToCircle.notice = notice
		state.CurrentToCircle.userId = userId
	},
	setTypingUser(state, { userId, username, isTyping }) {
		if (isTyping) {
			state.typingUsers[userId] = {
				userId,
				username,
				timestamp: Date.now()
			}
			state.currentTypingUser = { userId, username }
		} else {
			delete state.typingUsers[userId]
			if (state.currentTypingUser && state.currentTypingUser.userId === userId) {
				const typingUsers = Object.values(state.typingUsers)
				state.currentTypingUser = typingUsers.length > 0 ? typingUsers[0] : null
			}
		}
	},
	setLastReadMsgId(state, msgId) {
		state.lastReadMsgId = msgId
	}
}

const actions = {
	async init({ dispatch }) {
		await dispatch('createWebSocket')
	},

	createWebSocket({ state: { SocketTask }, commit, dispatch, rootGetters }) {
		if (SocketTask) return
		try {
			const socket = uni.connectSocket({
				url: `${websocketUrl}?user=${rootGetters['user/userId']}`,
				success: () => console.log('连接成功'),
				fail: (e) => {
					console.log('连接失败', e)
					uni.showToast({
						title: e.errMsg,
						icon: 'none'
					})
				}
			})
			commit('setSocketTask', socket)
			dispatch('socketInit')
		} catch (e) {
			console.log('连接异常', e)
			dispatch('reconnect')
		}
	},

	socketInit({ state: { SocketTask, toClose }, commit, dispatch }) {
		if (toClose) commit('setToClose', false)

		SocketTask.onOpen(() => {
			console.log('开启')
			dispatch('heartCheck')
		})
		dispatch('message')
		SocketTask.onClose(() => {
			console.log('关闭')
			commit('setSocketTask', false)
			dispatch('reconnect')
		})
		SocketTask.onError((e) => {
			console.log('发生错误', e)
			commit('setSocketTask', false)
			dispatch('reconnect')
		})
	},

	reconnect({
		state: { lockReconnect, toClose, reconnectTimer },
		commit,
		dispatch
	}) {
		if (lockReconnect || toClose) return
		commit('setLockReconnect', true)
		reconnectTimer && clearTimeout(reconnectTimer)
		commit(
			'setReconnectTimer',
			setTimeout(() => {
				dispatch('createWebSocket')
				commit('setLockReconnect', false)
			}, 3000)
		)
	},

	heartCheck({ state: { clientTimer, serverTimer, SocketTask }, commit }) {
		console.log('start')
		clientTimer && clearTimeout(clientTimer)
		serverTimer && clearTimeout(serverTimer)
		commit(
			'setClientTimer',
			setTimeout(() => {
				console.log('发送心跳')
				SocketTask.send({
					data: JSON.stringify({
						type: 'SEND_HEART_TEST_REQUEST',
						body: {
							message: '心跳检测'
						}
					}),
					success: () => console.log('发送心跳成功'),
					fail: (e) => console.log('发送心跳失败', e)
				})
				commit(
					'setServerTimer',
					setTimeout(() => {
						console.log('服务器超时, 关闭连接')
						if (SocketTask) {
							SocketTask.close()
							commit('setSocketTask', false)
						}
					}, 3000)
				)
			}, 3000)
		)
	},

	close({ state: { SocketTask }, commit }) {
		if (SocketTask) {
			SocketTask.close()
			commit('setToClose', true)
			commit('setSocketTask', false)
		}
	},

	message({ dispatch, state: { SocketTask, CurrentToUser, CurrentToCircle }, rootGetters }) {
		SocketTask.onMessage((e) => {
			dispatch('heartCheck')

			const res = JSON.parse(e.data)
			initTabBarBadge()
			dispatch('getChatMessages')

			if (res.type === receiveOneType) {
				uni.$emit('UserChat', res)
				dispatch('updateChatList', { res })
				dispatch('updateChatDetail', { res })
				if (CurrentToUser.userId !== res.body.userId) {
					updateNoReadNum({ type: 'add' })
				}
			} else if (res.type === receiveCircleType) {
				uni.$emit('UserChat', res)
				dispatch('updateChatList', { res, isCircle: true })
				dispatch('updateChatDetail', { res, isCircle: true })
				if (CurrentToCircle.circleId !== res.body.circleId) {
					updateNoReadNum({ type: 'add' })
				}
			} else if (res.type === receiveReadReceiptType) {
				uni.$emit('ReadReceipt', res)
				dispatch('handleReadReceipt', res)
			} else if (res.type === receiveRecallMsgType) {
				uni.$emit('RecallMessage', res)
				dispatch('handleRecallMessage', res)
			} else if (res.type === receiveEditMsgType) {
				uni.$emit('EditMessage', res)
				dispatch('handleEditMessage', res)
			} else if (res.type === receiveTypingType) {
				uni.$emit('TypingStatus', res)
				dispatch('handleTypingStatus', res)
			}
		})
	},

	send({ dispatch, rootGetters, state: { SocketTask, isCircle } }, res) {
		let data
		if (isCircle) {
			data = {
				circleId: state.CurrentToCircle.circleId,
				circleName: state.CurrentToCircle.circleName,
				circleAvatar: state.CurrentToCircle.circleAvatar,
				circleType: state.CurrentToCircle.circleType,
				userId: rootGetters['user/userId'],
				avatar: rootGetters['user/avatar']
			}
		} else {
			data = {
				userId: rootGetters['user/userId'],
				username: rootGetters['user/username'],
				avatar: rootGetters['user/avatar'],
				toUser: state.CurrentToUser.userId
			}
		}
		const sendData = chatFormat(res, { type: 'send', isCircle }, data)
		
		if (res.msg) {
			res.msg.status = MSG_STATUS_SENDING
			dispatch('updateChatDetail', { 
				res: sendData, 
				isSend: true, 
				isCircle,
				originalMsg: res
			})
		}

		try {
			SocketTask.send({
				data: JSON.stringify(sendData),
				success: () => {
					console.log('发送成功')
					if (res.msg) {
						res.msg.status = MSG_STATUS_SENT
						dispatch('updateMsgStatus', {
							msgId: res.msg.id,
							status: MSG_STATUS_SENT,
							targetId: isCircle ? state.CurrentToCircle.circleId : state.CurrentToUser.userId,
							isCircle
						})
					}
				},
				fail: (e) => {
					uni.showToast({
						title: '发送失败',
						icon: 'none'
					})
					console.log('发送失败', e)
					if (res.msg) {
						res.msg.status = MSG_STATUS_FAILED
						dispatch('updateMsgStatus', {
							msgId: res.msg.id,
							status: MSG_STATUS_FAILED,
							targetId: isCircle ? state.CurrentToCircle.circleId : state.CurrentToUser.userId,
							isCircle
						})
					}
				}
			})
			dispatch('updateChatList', { res: sendData, isSend: true, isCircle })
		} catch (error) {
			uni.showToast({
				title: '发送失败',
				icon: 'none'
			})
			console.log(error)
			if (res.msg) {
				res.msg.status = MSG_STATUS_FAILED
			}
		}
	},

	sendReadReceipt({ state: { SocketTask, isCircle, CurrentToUser, CurrentToCircle }, rootGetters }, { msgId, targetId }) {
		const myUserId = rootGetters['user/userId']
		const data = {
			type: readReceiptType,
			body: {
				msgId,
				userId: myUserId,
				targetId,
				isCircle,
				toUser: isCircle ? CurrentToCircle.circleId : CurrentToUser.userId
			}
		}

		try {
			SocketTask.send({
				data: JSON.stringify(data),
				success: () => console.log('发送已读回执成功'),
				fail: (e) => console.log('发送已读回执失败', e)
			})
		} catch (e) {
			console.log('发送已读回执异常', e)
		}
	},

	handleReadReceipt({ state, getters }, res) {
		const { msgId, userId, isCircle, targetId } = res.body
		const list = getters.getChatDetail(targetId, isCircle)
		const index = list.findIndex(item => item.msg && item.msg.id === msgId)
		if (index !== -1) {
			list[index].msg.status = MSG_STATUS_READ
			const key = isCircle ? msgDetailName + 'circle_' + targetId : msgDetailName + 'user_' + targetId
			localStore.set(key, list)
			uni.$emit('MsgStatusUpdated', { msgId, status: MSG_STATUS_READ })
		}
	},

	sendRecallMessage({ state: { SocketTask, isCircle, CurrentToUser, CurrentToCircle }, rootGetters, getters }, { msgId, targetId }) {
		const myUserId = rootGetters['user/userId']
		const msg = getters.getMsgById(targetId, msgId, isCircle)
		
		if (!msg || !canRecallMessage(msg)) {
			uni.showToast({
				title: '无法撤回该消息',
				icon: 'none'
			})
			return false
		}

		const data = {
			type: recallMsgType,
			body: {
				msgId,
				userId: myUserId,
				targetId,
				isCircle,
				toUser: isCircle ? CurrentToCircle.circleId : CurrentToUser.userId
			}
		}

		try {
			SocketTask.send({
				data: JSON.stringify(data),
				success: () => {
					console.log('发送撤回消息成功')
					const recalledMsg = createRecallMessage(msg)
					const list = getters.getChatDetail(targetId, isCircle)
					const index = list.findIndex(item => item.msg && item.msg.id === msgId)
					if (index !== -1) {
						list[index] = recalledMsg
						const key = isCircle ? msgDetailName + 'circle_' + targetId : msgDetailName + 'user_' + targetId
						localStore.set(key, list)
						uni.$emit('MsgRecalled', { msgId, targetId, isCircle })
					}
				},
				fail: (e) => {
					console.log('发送撤回消息失败', e)
					uni.showToast({
						title: '撤回失败',
						icon: 'none'
					})
				}
			})
			return true
		} catch (e) {
			console.log('发送撤回消息异常', e)
			return false
		}
	},

	handleRecallMessage({ state, getters }, res) {
		const { msgId, targetId, isCircle } = res.body
		const msg = getters.getMsgById(targetId, msgId, isCircle)
		if (msg) {
			const recalledMsg = createRecallMessage(msg)
			const list = getters.getChatDetail(targetId, isCircle)
			const index = list.findIndex(item => item.msg && item.msg.id === msgId)
			if (index !== -1) {
				list[index] = recalledMsg
				const key = isCircle ? msgDetailName + 'circle_' + targetId : msgDetailName + 'user_' + targetId
				localStore.set(key, list)
				uni.$emit('MsgRecalled', { msgId, targetId, isCircle })
			}
		}
	},

	sendEditMessage({ state: { SocketTask, isCircle, CurrentToUser, CurrentToCircle }, rootGetters, getters }, { msgId, targetId, newContent }) {
		const myUserId = rootGetters['user/userId']
		const msg = getters.getMsgById(targetId, msgId, isCircle)
		
		if (!msg || msg.msg.isRecalled) {
			uni.showToast({
				title: '无法编辑该消息',
				icon: 'none'
			})
			return false
		}

		const data = {
			type: editMsgType,
			body: {
				msgId,
				userId: myUserId,
				targetId,
				isCircle,
				toUser: isCircle ? CurrentToCircle.circleId : CurrentToUser.userId,
				newContent: { text: newContent }
			}
		}

		try {
			SocketTask.send({
				data: JSON.stringify(data),
				success: () => {
					console.log('发送编辑消息成功')
					const editedMsg = createEditMessage(msg, newContent)
					const list = getters.getChatDetail(targetId, isCircle)
					const index = list.findIndex(item => item.msg && item.msg.id === msgId)
					if (index !== -1) {
						list[index] = editedMsg
						const key = isCircle ? msgDetailName + 'circle_' + targetId : msgDetailName + 'user_' + targetId
						localStore.set(key, list)
						uni.$emit('MsgEdited', { msgId, targetId, isCircle, newContent })
					}
				},
				fail: (e) => {
					console.log('发送编辑消息失败', e)
					uni.showToast({
						title: '编辑失败',
						icon: 'none'
					})
				}
			})
			return true
		} catch (e) {
			console.log('发送编辑消息异常', e)
			return false
		}
	},

	handleEditMessage({ state, getters }, res) {
		const { msgId, targetId, isCircle, newContent } = res.body
		const msg = getters.getMsgById(targetId, msgId, isCircle)
		if (msg && !msg.msg.isRecalled) {
			const editedMsg = createEditMessage(msg, newContent.text)
			const list = getters.getChatDetail(targetId, isCircle)
			const index = list.findIndex(item => item.msg && item.msg.id === msgId)
			if (index !== -1) {
				list[index] = editedMsg
				const key = isCircle ? msgDetailName + 'circle_' + targetId : msgDetailName + 'user_' + targetId
				localStore.set(key, list)
				uni.$emit('MsgEdited', { msgId, targetId, isCircle, newContent })
			}
		}
	},

	sendTypingStatus({ state: { SocketTask, isCircle, CurrentToUser, CurrentToCircle }, rootGetters }, { isTyping }) {
		const myUserId = rootGetters['user/userId']
		const myUsername = rootGetters['user/username']
		const data = {
			type: typingType,
			body: {
				userId: myUserId,
				username: myUsername,
				isTyping,
				isCircle,
				toUser: isCircle ? CurrentToCircle.circleId : CurrentToUser.userId
			}
		}

		try {
			SocketTask.send({
				data: JSON.stringify(data),
				success: () => console.log('发送输入状态成功'),
				fail: (e) => console.log('发送输入状态失败', e)
			})
		} catch (e) {
			console.log('发送输入状态异常', e)
		}
	},

	handleTypingStatus({ commit }, res) {
		const { userId, username, isTyping } = res.body
		commit('setTypingUser', { userId, username, isTyping })
	},

	getChatMessages() {},

	updateChatDetail({ state, getters }, { res, isSend = false, isCircle = false, originalMsg = null }) {
		let chatDetail = []
		let targetId
		if (isCircle) {
			targetId = isSend ? state.CurrentToCircle.circleId : res.body?.circleId
			if (!targetId) return
			chatDetail = localStore.get(msgDetailName + 'circle_' + targetId) || []
		} else {
			targetId = isSend ? state.CurrentToUser.userId : res.body?.userId
			if (!targetId) return
			chatDetail = localStore.get(msgDetailName + 'user_' + targetId) || []
		}

		let list = chatDetail.length > 0 ? [...chatDetail] : []

		let newMsg
		if (originalMsg) {
			newMsg = originalMsg
		} else {
			newMsg = chatFormat(res, {
				type: 'chatDetail',
				oldData: list,
				isCircle
			})
			if (newMsg && newMsg.msg) {
				newMsg.msg.status = MSG_STATUS_SENT
			}
		}

		if (newMsg) {
			list.push(newMsg)
		}

		const key = isCircle ? msgDetailName + 'circle_' + targetId : msgDetailName + 'user_' + targetId
		localStore.set(key, list)
	},

	updateMsgStatus({ getters }, { msgId, status, targetId, isCircle = false }) {
		const list = getters.getChatDetail(targetId, isCircle)
		const index = list.findIndex(item => item.msg && item.msg.id === msgId)
		if (index !== -1) {
			list[index].msg.status = status
			const key = isCircle ? msgDetailName + 'circle_' + targetId : msgDetailName + 'user_' + targetId
			localStore.set(key, list)
			uni.$emit('MsgStatusUpdated', { msgId, status })
		}
	},

	updateChatList(
		{ rootGetters, state },
		{ res, isSend = false, isCircle = false }
	) {
		let chatList = localStore.get(chatListName) || []
		if (isSend) {
			if (isCircle) {
				const { circleId, userId, content, createTime } = res.body
				const index = chatList?.findIndex((item) => item?.circleId == circleId)
				if (index === -1) {
					const user = {
						userId
					}
					let obj = chatFormat(res, { type: 'chatList', isCircle }, user)
					chatList.unshift(obj)
				} else {
					let item = chatList[index]
					item.data = formatMsg(res.body.type, {
						content,
						isCircle,
						isMe: true
					})
					item.time = createTime

					chatList.splice(index, 1)
					chatList.unshift(item)
				}
			} else {
				const { userId, toUser, content, createTime } = res.body
				const index = chatList?.findIndex((item) => item.userId == toUser)
				if (index === -1) {
					const user = {
						userId,
						toUser,
						toUserName: state.CurrentToUser.username,
						toUserAvatar: state.CurrentToUser.avatar
					}
					let obj = chatFormat(res, { type: 'chatList' }, user)
					chatList.unshift(obj)
				} else {
					let item = chatList[index]
					item.data = formatMsg(res.body.type, { content })
					item.time = createTime

					chatList.splice(index, 1)
					chatList.unshift(item)
				}
			}
		} else {
			if (isCircle) {
				const { circleId, userId, username, content, createTime } = res.body
				const index = chatList?.findIndex((item) => item?.circleId == circleId)
				if (index === -1) {
					const user = {
						userId: rootGetters['user/userId']
					}
					let obj = chatFormat(res, { type: 'chatList', isCircle }, user)
					obj.noReadNum = 1
					chatList.unshift(obj)
				} else {
					let item = chatList[index]
					item.data = formatMsg(res.body.type, {
						username,
						content,
						isCircle
					})
					item.time = createTime
					if (
						userId !== rootGetters['user/userId'] &&
						state.CurrentToCircle.circleId !== item.circleId
					) {
						item.noReadNum++
					}

					chatList.splice(index, 1)
					chatList.unshift(item)
				}
			} else {
				const { userId, content, createTime } = res.body
				const index = chatList?.findIndex((item) => item.userId == userId)
				if (index === -1) {
					const user = {
						userId: rootGetters['user/userId']
					}
					let obj = chatFormat(res, { type: 'chatList' }, user)
					obj.noReadNum = 1
					chatList.unshift(obj)
				} else {
					let item = chatList[index]
					item.data = formatMsg(res.body.type, { content })
					item.time = createTime
					if (
						userId !== rootGetters['user/userId'] &&
						state.CurrentToUser.userId !== item.userId
					) {
						item.noReadNum++
					}

					chatList.splice(index, 1)
					chatList.unshift(item)
				}
			}
		}

		localStore.set(chatListName, chatList)
	},

	async getOldChatList({}, type) {
		const list = await getOldChatList(type)
		const chatList = chatListFormat(list)
		localStore.set(chatListName, chatList)
	},

	async getNoReadNum({}) {
		const noReadNum = await getNoReadNum()
		if (noReadNum > 0) {
			uni.setTabBarBadge({
				index: 0,
				text: noReadNum > 99 ? '99+' : noReadNum.toString()
			})
		} else {
			uni.removeTabBarBadge({
				index: 0
			})
		}
		localStore.set('noReadNum', noReadNum)
	},

	async readMsg({}, data) {
		await readMsg(data)
	},

	clearChatDetail({ state }, { targetId, isCircle = false }) {
		const key = isCircle ? msgDetailName + 'circle_' + targetId : msgDetailName + 'user_' + targetId
		localStore.remove(key)
	}
}

export default {
	state,
	getters,
	mutations,
	actions
}
