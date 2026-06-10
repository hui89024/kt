import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// 检查 JWT token 是否已过期
function isTokenExpired() {
  const token = localStorage.getItem('token')
  if (!token) return true
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    // exp 是秒级时间戳
    return payload.exp * 1000 < Date.now()
  } catch {
    return true
  }
}

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/classes/:id',
    name: 'ClassDetail',
    component: () => import('@/views/ClassDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/classes/:id/attend',
    name: 'Attend',
    component: () => import('@/views/Attend.vue'),
    meta: { requiresAuth: true, permission: 'attendance' }
  },
  {
    path: '/sessions/:id/result',
    name: 'Result',
    component: () => import('@/views/Result.vue'),
    meta: { requiresAuth: true, permission: 'viewData' }
  },
  {
    path: '/records',
    name: 'Records',
    component: () => import('@/views/Records.vue'),
    meta: { requiresAuth: true, permission: 'viewData' }
  },
  {
    path: '/records/:id',
    name: 'RecordDetail',
    component: () => import('@/views/RecordDetail.vue'),
    meta: { requiresAuth: true, permission: 'viewData' }
  },
  {
    path: '/stats/:classId',
    name: 'Stats',
    component: () => import('@/views/Stats.vue'),
    meta: { requiresAuth: true, permission: 'viewData' }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/Settings.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/users',
    name: 'Users',
    component: () => import('@/views/UserManage.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/schedules',
    name: 'Schedules',
    component: () => import('@/views/ScheduleManage.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/no-permission',
    name: 'NoPermission',
    component: () => import('@/views/NoPermission.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  // 如果 token 已过期，先清除登录状态
  if (authStore.isLoggedIn && isTokenExpired()) {
    authStore.logout()
  }

  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    next('/login')
  } else if (to.meta.requiresAdmin && !authStore.isAdmin) {
    next('/')
  } else if (to.meta.permission && !authStore.hasPermission(to.meta.permission)) {
    next('/no-permission')
  } else if (to.path === '/login' && authStore.isLoggedIn) {
    next('/')
  } else {
    next()
  }
})

export default router
