import $request from '@/helpers/request.js'

/**
 * 获取小火人状态
 * @param {string} toUserId - 对方用户ID
 * */
export function getFirePersonStatus(toUserId) {
	return $request('/firePerson/getStatus', {
		params: {
			toUserId
		}
	})
}

/**
 * 更新小火人聊天记录（发送消息时调用）
 * @param {string} toUserId - 对方用户ID
 * */
export function updateFirePersonChat(toUserId) {
	return $request('/firePerson/updateChat', {
		method: 'POST',
		data: {
			toUserId
		}
	})
}

/**
 * 获取所有小火人状态列表
 * */
export function getFirePersonList() {
	return $request('/firePerson/getList', {})
}
