module.exports = {
	baseUrl: 'https://www.circlechat.top/api',
	websocketUrl: 'wss://www.circlechat.top/websocket',
	emojiUrl: 'https://www.circlechat.top/files/emoji/',
	createCircleMapUrl:
		'https://www.circlechat.top/hybrid/html/create-circle-map.html',
	createCircleMapUrl_baidu:
		'https://www.circlechat.top/baidu/html/create-circle-map_baidu.html',
	nearbyCircleMapUrl:
		'https://www.circlechat.top/hybrid/html/nearby-circle-map.html',
	nearbyCircleMapUrl_baidu:
		'https://www.circlechat.top/baidu/html/nearby-circle-map_baidu.html',
	uploadImgUrl: 'https://www.circlechat.top/api/down/upload',
	uploadUrgentImgUrl:
		'https://www.circlechat.top/api/down/uploadUrgentCircleImage',
	uploadFixedCircleImage:
		'https://www.circlechat.top/api/down/uploadFixedCircleImage',
	tabBarIndex: 0, // 消息提示tabBar索引
	sendOneType: 'SEND_TO_ONE_REQUEST',
	receiveOneType: 'SEND_TO_USER_REQUEST',
	sendCircleType: 'SEND_TO_ALL_REQUEST',
	receiveCircleType: 'SEND_TO_CIRCLE_REQUEST',
	chatListName: 'chatList',
	noReadNumName: 'noReadNum',
	textType: 'text',
	imgType: 'img',
	voiceType: 'voice',

	// ========== 消息增强功能 ==========
	// 消息状态
	MSG_STATUS_SENDING: 'sending',
	MSG_STATUS_SENT: 'sent',
	MSG_STATUS_READ: 'read',
	MSG_STATUS_FAILED: 'failed',

	// 撤回消息类型（系统消息）
	recallType: 'recall',
	// 编辑消息类型
	editType: 'edit',
	// 引用回复消息类型
	quoteType: 'quote',

	// WebSocket 消息类型 - 已读回执
	readReceiptType: 'READ_RECEIPT_REQUEST',
	receiveReadReceiptType: 'READ_RECEIPT_RESPONSE',

	// WebSocket 消息类型 - 撤回消息
	recallMsgType: 'RECALL_MESSAGE_REQUEST',
	receiveRecallMsgType: 'RECALL_MESSAGE_RESPONSE',

	// WebSocket 消息类型 - 编辑消息
	editMsgType: 'EDIT_MESSAGE_REQUEST',
	receiveEditMsgType: 'EDIT_MESSAGE_RESPONSE',

	// WebSocket 消息类型 - 输入状态
	typingType: 'TYPING_STATUS_REQUEST',
	receiveTypingType: 'TYPING_STATUS_RESPONSE',

	// 撤回时间限制（毫秒）- 2分钟
	recallTimeLimit: 2 * 60 * 1000,

	// 存储键名
	msgDetailName: 'msgDetail_'
}
