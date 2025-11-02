import { defineStore } from 'pinia'
import { loginApi, logoutApi, getUserInfoApi } from '@/api/auth/index.js'
import { getToken, setToken, removeToken } from '@/utils/cookie'

export const useNewsStore = defineStore('news', {
  state: () => ({
    userInfo: sessionStorage.getItem('userInfo') ? JSON.parse(sessionStorage.getItem('userInfo')) : null,
    token: getToken() || '',
    loginModalVisible: false
  }),

  getters: {
    // 判断是否可以评论
    canComment: (state) => !!state.userInfo,

    // 判断是否已登录
    isLoggedIn: (state) => !!state.userInfo && !!state.token,

    // 获取用户昵称
    userNickname: (state) => state.userInfo?.nickname || state.userInfo?.username || '游客',

    // 获取登录弹窗显示状态
    isLoginModalVisible: (state) => state.loginModalVisible
  },

  actions: {

    setToken(token) {
      this.token = token
      setToken(token)
    },
    setUserInfo(userInfo) {
      this.userInfo = userInfo
      sessionStorage.setItem('userInfo', JSON.stringify(userInfo))
    },
    removeUserInfo() {
      this.userInfo = null
      sessionStorage.removeItem('userInfo')
    },
    setLoading(status) {
      this.isLoading = status
    },
    setNotice(notice) {
      this.notice = notice
    },
    async getUserInfo() {
      if (getToken()) {
        try {
          const res = await getUserInfoApi()
          this.setUserInfo(res.data)
        } catch {
          // 获取用户信息失败，清除本地状态
          this.removeUserInfo()
          removeToken()
        }
      }
    },
    async loginAction(loginData) {
      try {
        const res = await loginApi(loginData)
        if (res.data) {
          this.setToken(res.data.token)
          this.setUserInfo(res.data)
          return Promise.resolve(res)
        }
        return Promise.reject(res)
      } catch (error) {
        return Promise.reject(error)
      }
    },
    async logout() {
      try {
        await logoutApi()
      } catch {
        // 退出登录API调用失败，继续清除本地状态
      } finally {
        removeToken()
        this.removeUserInfo()
        this.token = ''
      }
    },
    showLoading() {
      this.setLoading(true)
    },
    hideLoading() {
      this.setLoading(false)
    },
    // 登录弹窗控制方法
    showLoginModal() {
      this.loginModalVisible = true
    },
    hideLoginModal() {
      this.loginModalVisible = false
    },
    toggleLoginModal() {
      this.loginModalVisible = !this.loginModalVisible
    }
  }
})
