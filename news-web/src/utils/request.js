import axios from 'axios'
import { useNewsStore } from '@/stores/index.js'
import router from '@/router'
import { getToken,removeToken } from '@/utils/cookie'
import { logoutApi} from '@/api/auth/index.js'

const service = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API,
  timeout: 5000,
  headers: { 'Content-Type': 'application/json;charset=utf-8' }
})

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 可以在这里添加请求头等配置
    const token = getToken()
    if (token) {
      config.headers['Authorization'] = token
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

service.interceptors.response.use(
  response => {
    const res = response.data
    // 1. 用 res.code 判断状态码（而非 res.data）
    if (res.code === 200) {  // 成功状态
      return res
    } else if (res.code === 404) {  // 路径不存在
      return Promise.reject(new Error('请求路径不存在'))
    } else if (res.code === 401) {  // 登录过期
      logoutApi()
      removeToken()
      const userStore = useNewsStore()
      userStore.removeUserInfo() // 清除用户信息
      router.push('/')

      return Promise.reject(new Error('当前登录已过期，请重新登录'))
    } else {  // 其他错误
      return Promise.reject(new Error(res.message || '请求失败'))
    }
  },
  error => {
    // 可以补充处理网络错误、超时等非业务错误
    return Promise.reject(error)
  }
)




export default service
