import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isMonitor = computed(() => user.value?.role === 'monitor')
  
  // 权限配置（管理员默认全部拥有）
  const permissions = computed(() => user.value?.permissions || null)
  
  // 检查是否有某个权限（管理员始终为 true）
  function hasPermission(perm) {
    if (isAdmin.value) return true
    return !!permissions.value?.[perm]
  }
  
  // 各功能权限
  const canAttendance = computed(() => hasPermission('attendance'))
  const canPhoneDuty = computed(() => hasPermission('phoneDuty'))
  const canViewData = computed(() => hasPermission('viewData'))
  
  // 获取显示名称
  const displayName = computed(() => {
    if (!user.value) return ''
    return user.value.customRoleName || user.value.name || user.value.username
  })
  
  // 获取角色显示文本
  const roleText = computed(() => {
    if (!user.value) return ''
    if (user.value.role === 'admin') return '管理员'
    return user.value.customRoleName || '班委'
  })

  async function login(username, password) {
    const res = await api.post('/auth/login', { username, password })
    token.value = res.data.token
    user.value = res.data.user
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    return res.data
  }

  async function register(username, password, name, role = 'monitor', customRoleName = '') {
    const res = await api.post('/auth/register', { username, password, name, role, customRoleName })
    token.value = res.data.token
    user.value = res.data.user
    localStorage.setItem('token', res.data.token)
    localStorage.setItem('user', JSON.stringify(res.data.user))
    return res.data
  }

  async function fetchMe() {
    try {
      const res = await api.get('/auth/me')
      user.value = res.data
      localStorage.setItem('user', JSON.stringify(res.data))
      return res.data
    } catch (e) {
      logout()
      throw e
    }
  }

  async function updateProfile(name, customRoleName) {
    const res = await api.put('/auth/profile', { name, customRoleName })
    user.value = res.data
    localStorage.setItem('user', JSON.stringify(res.data))
    return res.data
  }

  async function changePassword(oldPassword, newPassword) {
    await api.put('/auth/password', { oldPassword, newPassword })
  }

  // 用户管理
  async function fetchUsers() {
    const res = await api.get('/auth/users')
    return res.data
  }

  async function createUser(username, password, name, role, customRoleName, permissions) {
    const data = { username, password, name, role, customRoleName, permissions }
    const res = await api.post('/auth/users', data)
    return res.data
  }

  async function updateUser(id, name, role, customRoleName, password, permissions) {
    const data = { name, role, customRoleName, permissions }
    if (password) data.password = password
    const res = await api.put(`/auth/users/${id}`, data)
    return res.data
  }

  async function deleteUser(id) {
    await api.delete(`/auth/users/${id}`)
  }

  // 用户-班级关联
  async function setUserClasses(userId, classIds) {
    const res = await api.put(`/auth/users/${userId}/classes`, { classIds })
    return res.data
  }

  async function fetchMyClasses() {
    const res = await api.get('/auth/me/classes')
    return res.data
  }

  function logout() {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  return {
    token,
    user,
    isLoggedIn,
    isAdmin,
    isMonitor,
    permissions,
    hasPermission,
    canAttendance,
    canPhoneDuty,
    canViewData,
    displayName,
    roleText,
    login,
    register,
    fetchMe,
    updateProfile,
    changePassword,
    fetchUsers,
    createUser,
    updateUser,
    deleteUser,
    setUserClasses,
    fetchMyClasses,
    logout
  }
})
