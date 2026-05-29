<template>
  <div class="app-layout">
    <!-- 桌面端左侧导航 -->
    <aside class="sidebar safe-area-left">
      <div class="sidebar-inner">
        <!-- Logo / 品牌 -->
        <div class="sidebar-brand">
          <img src="/logo.svg" alt="云课班" class="brand-logo" />
          <span class="brand-text">云课班</span>
        </div>

        <!-- 导航菜单 -->
        <nav class="sidebar-nav">
          <RouterLink to="/" class="nav-item" :class="{ active: isActive('/') }">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />
            </svg>
            <span class="nav-label">首页</span>
          </RouterLink>

          <!-- 点名入口（桌面端侧边栏） -->
          <button @click="showAttendPicker = true" class="nav-item nav-attend">
            <div class="nav-attend-icon">
              <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <span class="nav-label">点名</span>
          </button>

          <RouterLink to="/records" class="nav-item" :class="{ active: isActive('/records') }">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span class="nav-label">记录</span>
          </RouterLink>

          <RouterLink v-if="authStore.isAdmin" to="/schedules" class="nav-item" :class="{ active: isActive('/schedules') }">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span class="nav-label">课表</span>
          </RouterLink>

          <RouterLink v-if="authStore.isAdmin" to="/users" class="nav-item" :class="{ active: isActive('/users') }">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <span class="nav-label">用户</span>
          </RouterLink>

          <RouterLink to="/settings" class="nav-item" :class="{ active: isActive('/settings') }">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span class="nav-label">设置</span>
          </RouterLink>
        </nav>

        <!-- 底部用户信息 -->
        <div class="sidebar-footer">
          <div class="user-info">
            <div class="user-avatar">{{ authStore.displayName?.[0] || '?' }}</div>
            <div class="user-detail">
              <div class="user-name">{{ authStore.displayName }}</div>
              <div class="user-role">{{ authStore.roleText }}</div>
            </div>
          </div>
        </div>
      </div>
    </aside>

    <!-- 主内容区 -->
    <div class="main-area">
      <div class="main-scroll">
        <slot />
      </div>

      <!-- 移动端底部导航 -->
      <nav class="bottom-tab-bar safe-area-bottom">
        <RouterLink to="/" class="tab-item" :class="{ active: isActive('/') }">
          <svg class="tab-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />
          </svg>
          <span class="tab-label">首页</span>
        </RouterLink>

        <RouterLink to="/records" class="tab-item" :class="{ active: isActive('/records') }">
          <svg class="tab-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span class="tab-label">记录</span>
        </RouterLink>

        <!-- 中间点名 FAB -->
        <button @click="showAttendPicker = true" class="tab-fab">
          <svg class="tab-fab-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
        </button>

        <RouterLink v-if="authStore.isAdmin" to="/schedules" class="tab-item" :class="{ active: isActive('/schedules') }">
          <svg class="tab-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span class="tab-label">课表</span>
        </RouterLink>

        <RouterLink to="/settings" class="tab-item" :class="{ active: isActive('/settings') }">
          <svg class="tab-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span class="tab-label">设置</span>
        </RouterLink>
      </nav>
    </div>

    <!-- 点名班级选择弹窗 -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showAttendPicker" class="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center" @click.self="showAttendPicker = false">
          <div class="attend-picker card w-full max-w-sm rounded-b-none sm:rounded-2xl animate-slide-up">
            <!-- 头部 -->
            <div class="flex items-center justify-between p-5 pb-0">
              <div>
                <h2 class="text-lg font-bold text-gray-900 dark:text-white">开始点名</h2>
                <p class="text-xs text-gray-500 mt-0.5">选择要点名的班级</p>
              </div>
              <button @click="showAttendPicker = false"
                class="p-1.5 -mr-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- 班级列表 -->
            <div class="p-5">
              <div v-if="classStore.classes.length === 0" class="text-center py-8">
                <div class="w-14 h-14 bg-gray-100 dark:bg-slate-700 rounded-2xl mx-auto mb-3 flex items-center justify-center">
                  <svg class="w-7 h-7 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <p class="text-sm text-gray-500 font-medium">暂无班级</p>
                <p class="text-xs text-gray-400 mt-1">
                  {{ authStore.isAdmin ? '请先创建班级' : '请联系管理员创建班级' }}
                </p>
              </div>

              <div v-else class="space-y-2">
                <button v-for="cls in classStore.classes" :key="cls.id"
                  @click="goAttend(cls.id)"
                  class="attend-class-item w-full">
                  <div class="attend-class-avatar" :style="{ background: getClassColor(cls.id).bg, color: getClassColor(cls.id).text }">
                    {{ cls.name.charAt(0) }}
                  </div>
                  <div class="flex-1 min-w-0 text-left">
                    <h3 class="text-sm font-semibold text-gray-900 dark:text-white truncate">{{ cls.name }}</h3>
                    <p class="text-xs text-gray-500">{{ cls.student_count || 0 }} 名学生</p>
                  </div>
                  <div class="attend-class-go">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useClassStore } from '@/stores/class'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const classStore = useClassStore()

const showAttendPicker = ref(false)

function isActive(path) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

const classColors = [
  { bg: 'rgba(79,70,229,0.1)', text: '#4F46E5' },
  { bg: 'rgba(16,185,129,0.1)', text: '#10B981' },
  { bg: 'rgba(245,158,11,0.1)', text: '#F59E0B' },
  { bg: 'rgba(239,68,68,0.1)', text: '#EF4444' },
  { bg: 'rgba(139,92,246,0.1)', text: '#8B5CF6' },
  { bg: 'rgba(6,182,212,0.1)', text: '#06B6D4' },
]

function getClassColor(id) {
  return classColors[(id - 1) % classColors.length]
}

function goAttend(classId) {
  showAttendPicker.value = false
  router.push(`/classes/${classId}/attend`)
}

onMounted(() => {
  classStore.fetchClasses()
})
</script>

<style scoped>
/* ========== 整体布局 ========== */
.app-layout {
  display: flex;
  min-height: 100vh;
  min-height: 100dvh;
}

/* ========== 桌面端左侧导航 ========== */
.sidebar {
  display: none;
  width: 220px;
  flex-shrink: 0;
  background: white;
  border-right: 1px solid #E5E7EB;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 30;
}

:deep(.dark) .sidebar,
.dark .sidebar {
  background: #1E293B;
  border-right-color: #334155;
}

.sidebar-inner {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px 12px;
}

/* 品牌 */
.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  margin-bottom: 24px;
}

.brand-logo {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  flex-shrink: 0;
}

.brand-text {
  font-size: 16px;
  font-weight: 700;
  color: #111827;
}

:deep(.dark) .brand-text,
.dark .brand-text {
  color: #F8FAFC;
}

/* 导航项 */
.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 500;
  color: #6B7280;
  text-decoration: none;
  transition: all 0.15s;
  background: none;
  border: none;
  cursor: pointer;
  width: 100%;
  text-align: left;
}

.nav-item:hover {
  background: #F3F4F6;
  color: #374151;
}

:deep(.dark) .nav-item:hover,
.dark .nav-item:hover {
  background: #334155;
  color: #E2E8F0;
}

.nav-item.active {
  background: #EEF2FF;
  color: #4F46E5;
  font-weight: 600;
}

:deep(.dark) .nav-item.active,
.dark .nav-item.active {
  background: rgba(79, 70, 229, 0.15);
  color: #818CF8;
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.nav-label {
  white-space: nowrap;
}

/* 侧边栏点名按钮 */
.nav-attend {
  background: linear-gradient(135deg, #4F46E5, #7C3AED) !important;
  color: white !important;
  margin: 4px 0;
  box-shadow: 0 2px 8px rgba(79, 70, 229, 0.3);
}

.nav-attend:hover {
  background: linear-gradient(135deg, #4338CA, #6D28D9) !important;
  color: white !important;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.4);
}

.nav-attend-icon {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* 底部用户 */
.sidebar-footer {
  border-top: 1px solid #F3F4F6;
  padding-top: 16px;
}

:deep(.dark) .sidebar-footer,
.dark .sidebar-footer {
  border-top-color: #334155;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
  flex-shrink: 0;
}

.user-detail {
  min-width: 0;
}

.user-name {
  font-size: 13px;
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:deep(.dark) .user-name,
.dark .user-name {
  color: #F8FAFC;
}

.user-role {
  font-size: 11px;
  color: #9CA3AF;
}

/* ========== 主内容区 ========== */
.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.main-scroll {
  flex: 1;
  overflow-y: auto;
}

/* ========== 移动端底部 Tab ========== */
.bottom-tab-bar {
  display: flex;
  background: white;
  border-top: 1px solid #E5E7EB;
  padding: 4px 0;
  padding-bottom: calc(4px + env(safe-area-inset-bottom, 0px));
  position: sticky;
  bottom: 0;
  z-index: 30;
  align-items: flex-end;
}

:deep(.dark) .bottom-tab-bar,
.dark .bottom-tab-bar {
  background: #1E293B;
  border-top-color: #334155;
}

.tab-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 4px 0;
  color: #9CA3AF;
  text-decoration: none;
  transition: color 0.15s;
  min-height: 48px;
}

.tab-item.active {
  color: #4F46E5;
}

:deep(.dark) .tab-item.active,
.dark .tab-item.active {
  color: #818CF8;
}

.tab-icon {
  width: 22px;
  height: 22px;
}

.tab-label {
  font-size: 10px;
  font-weight: 500;
}

/* 中间 FAB 按钮 */
.tab-fab {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: -20px;
  box-shadow: 0 4px 16px rgba(79, 70, 229, 0.4);
  transition: all 0.2s;
  flex-shrink: 0;
  position: relative;
}

.tab-fab:active {
  transform: scale(0.92);
}

.tab-fab:hover {
  box-shadow: 0 6px 20px rgba(79, 70, 229, 0.5);
  transform: translateY(-1px);
}

.tab-fab-icon {
  width: 26px;
  height: 26px;
}

/* ========== 班级选择弹窗 ========== */
.attend-picker {
  max-height: 70vh;
  overflow-y: auto;
}

.attend-class-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: 12px;
  background: #F9FAFB;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.15s;
}

.attend-class-item:hover {
  border-color: #4F46E5;
  background: #EEF2FF;
}

.dark .attend-class-item {
  background: #1E293B;
}

.dark .attend-class-item:hover {
  background: rgba(79, 70, 229, 0.15);
  border-color: #4F46E5;
}

.attend-class-item:active {
  transform: scale(0.98);
}

.attend-class-avatar {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 16px;
  flex-shrink: 0;
}

.attend-class-go {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: rgba(79, 70, 229, 0.1);
  color: #4F46E5;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* ========== 响应式 ========== */
@media (min-width: 768px) {
  .sidebar {
    display: block;
  }

  .main-area {
    margin-left: 220px;
  }

  .bottom-tab-bar {
    display: none;
  }
}

@media (max-width: 767px) {
  .main-scroll {
    padding-bottom: 80px; /* 为底部 tab + FAB 留空间 */
  }
}
</style>
