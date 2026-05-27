<template>
  <div class="app-layout">
    <!-- 桌面端左侧导航 -->
    <aside class="sidebar safe-area-left">
      <div class="sidebar-inner">
        <!-- Logo / 品牌 -->
        <div class="sidebar-brand">
          <div class="brand-icon">📋</div>
          <span class="brand-text">课堂点名</span>
        </div>

        <!-- 导航菜单 -->
        <nav class="sidebar-nav">
          <RouterLink to="/" class="nav-item" :class="{ active: isActive('/') }">
            <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />
            </svg>
            <span class="nav-label">首页</span>
          </RouterLink>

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
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const authStore = useAuthStore()

function isActive(path) {
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}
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

.brand-icon {
  width: 36px;
  height: 36px;
  background: linear-gradient(135deg, #4F46E5, #7C3AED);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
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
  padding: 6px 0;
  padding-bottom: calc(6px + env(safe-area-inset-bottom, 0px));
  position: sticky;
  bottom: 0;
  z-index: 30;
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
    padding-bottom: 70px; /* 为底部 tab 留空间 */
  }
}
</style>
