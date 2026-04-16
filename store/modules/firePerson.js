import localStore from '@/helpers/localStore.js'
import { getFirePersonStatus, updateFirePersonChat, getFirePersonList } from '@/api/firePerson.js'

const FIRE_PERSON_STORAGE_KEY = 'firePersonList'
const CONSECUTIVE_DAYS_THRESHOLD = 10
const EXP_PER_CHAT = 10
const EXP_DEDUCT_PER_DAY = 5

const state = {
	firePersonList: [],
	currentFirePerson: null
}

const getters = {
	getFirePersonByUserId: (state) => (userId) => {
		return state.firePersonList.find(item => item.toUserId === userId)
	},
	isFirePersonActive: (state, getters) => (userId) => {
		const fp = getters.getFirePersonByUserId(userId)
		return fp ? fp.isActive : false
	},
	getFirePersonExp: (state, getters) => (userId) => {
		const fp = getters.getFirePersonByUserId(userId)
		return fp ? fp.experience : 0
	},
	getConsecutiveDays: (state, getters) => (userId) => {
		const fp = getters.getFirePersonByUserId(userId)
		return fp ? fp.consecutiveDays : 0
	}
}

const mutations = {
	setFirePersonList(state, list) {
		state.firePersonList = list
		localStore.set(FIRE_PERSON_STORAGE_KEY, list)
	},
	setCurrentFirePerson(state, firePerson) {
		state.currentFirePerson = firePerson
	},
	updateFirePerson(state, { toUserId, data }) {
		const index = state.firePersonList.findIndex(item => item.toUserId === toUserId)
		if (index !== -1) {
			state.firePersonList[index] = { ...state.firePersonList[index], ...data }
		} else {
			state.firePersonList.push({
				toUserId,
				consecutiveDays: 0,
				isActive: false,
				experience: 0,
				lastChatDate: '',
				todayChatCount: 0,
				...data
			})
		}
		localStore.set(FIRE_PERSON_STORAGE_KEY, state.firePersonList)
	},
	clearFirePersonList(state) {
		state.firePersonList = []
		localStore.remove(FIRE_PERSON_STORAGE_KEY)
	}
}

const actions = {
	initFirePersonList({ commit }) {
		const savedList = localStore.get(FIRE_PERSON_STORAGE_KEY) || []
		commit('setFirePersonList', savedList)
	},

	async fetchFirePersonStatus({ commit, rootGetters }, toUserId) {
		try {
			const myUserId = rootGetters['user/userId']
			const res = await getFirePersonStatus(toUserId)
			if (res && res.code === 200) {
				commit('updateFirePerson', { toUserId, data: res.data })
				commit('setCurrentFirePerson', res.data)
				return res.data
			}
		} catch (e) {
			console.log('获取小火人状态失败，使用本地数据', e)
		}
		return null
	},

	async fetchFirePersonList({ commit }) {
		try {
			const res = await getFirePersonList()
			if (res && res.code === 200) {
				commit('setFirePersonList', res.data)
				return res.data
			}
		} catch (e) {
			console.log('获取小火人列表失败', e)
		}
		return null
	},

	async updateChat({ commit, state, rootGetters }, toUserId) {
		const today = new Date().toISOString().split('T')[0]
		const myUserId = rootGetters['user/userId']
		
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
		
		if (lastChatDate === '') {
			firePerson.consecutiveDays = 1
		} else if (lastChatDate !== today) {
			const lastDate = new Date(lastChatDate)
			const currentDate = new Date(today)
			const diffDays = Math.floor((currentDate - lastDate) / (1000 * 60 * 60 * 24))
			
			if (diffDays === 1) {
				firePerson.consecutiveDays += 1
			} else if (diffDays > 1) {
				if (firePerson.isActive) {
					firePerson.experience = Math.max(0, firePerson.experience - EXP_DEDUCT_PER_DAY * (diffDays - 1))
				}
				firePerson.consecutiveDays = 1
			}
		}

		if (firePerson.consecutiveDays >= CONSECUTIVE_DAYS_THRESHOLD && !firePerson.isActive) {
			firePerson.isActive = true
			uni.showToast({
				title: '恭喜！小火人模式已开启！',
				icon: 'none',
				duration: 2000
			})
		}

		if (firePerson.isActive) {
			if (firePerson.todayChatCount === 0 || lastChatDate !== today) {
				firePerson.experience += EXP_PER_CHAT
				firePerson.todayChatCount = 1
			}
		}

		firePerson.lastChatDate = today

		commit('updateFirePerson', { toUserId, data: firePerson })
		commit('setCurrentFirePerson', firePerson)

		try {
			await updateFirePersonChat(toUserId)
		} catch (e) {
			console.log('同步小火人状态到服务器失败', e)
		}

		return firePerson
	},

	checkDailyReset({ commit, state }) {
		const today = new Date().toISOString().split('T')[0]
		const updatedList = state.firePersonList.map(fp => {
			if (fp.lastChatDate && fp.lastChatDate !== today) {
				const lastDate = new Date(fp.lastChatDate)
				const currentDate = new Date(today)
				const diffDays = Math.floor((currentDate - lastDate) / (1000 * 60 * 60 * 24))
				
				if (diffDays > 1) {
					if (fp.isActive) {
						fp.experience = Math.max(0, fp.experience - EXP_DEDUCT_PER_DAY * (diffDays - 1))
					}
					fp.consecutiveDays = 0
					fp.todayChatCount = 0
				}
			}
			return fp
		})
		
		commit('setFirePersonList', updatedList)
	}
}

export default {
	state,
	getters,
	mutations,
	actions
}
