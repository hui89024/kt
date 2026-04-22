import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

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
    name: 'SelectMode',
    component: () => import('@/views/SelectMode.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/attend/sequential/:sessionId',
    name: 'SequentialAttend',
    component: () => import('@/views/SequentialAttend.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/attend/random/:sessionId',
    name: 'RandomAttend',
    component: () => import('@/views/RandomAttend.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/attend/batch/:sessionId',
    name: 'BatchAttend',
    component: () => import('@/views/BatchAttend.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/sessions/:id/result',
    name: 'Result',
    component: () => import('@/views/Result.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/records',
    name: 'Records',
    component: () => import('@/views/Records.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/records/:id',
    name: 'RecordDetail',
    component: () => import('@/views/RecordDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/stats/:classId',
    name: 'Stats',
    component: () => import('@/views/Stats.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/Settings.vue'),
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
  
  if (to.meta.requiresAuth && !authStore.isLoggedIn) {
    next('/login')
  } else if (to.path === '/login' && authStore.isLoggedIn) {
    next('/')
  } else {
    next()
  }
})

export default router
