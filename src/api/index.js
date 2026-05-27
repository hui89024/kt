import axios from 'axios'
import router from '@/router'

const api = axios.create({
  baseURL: '/api'
})

// 请求拦截器
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器：401 时清除登录状态并跳转登录页
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response && error.response.status === 401) {
      // 动态导入避免循环依赖
      import('@/stores/auth').then(({ useAuthStore }) => {
        const authStore = useAuthStore()
        authStore.logout()
        if (router.currentRoute.value.path !== '/login') {
          router.push('/login')
        }
      })
    }
    return Promise.reject(error)
  }
)

export default api
