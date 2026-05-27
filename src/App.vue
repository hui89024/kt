<template>
  <SidebarLayout v-if="showLayout">
    <RouterView />
  </SidebarLayout>
  <RouterView v-else />
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import SidebarLayout from '@/components/SidebarLayout.vue'

const route = useRoute()
const authStore = useAuthStore()

const showLayout = computed(() => {
  return route.path !== '/login' && authStore.isLoggedIn
})

onMounted(() => {
  // 恢复暗色模式
  const isDark = localStorage.getItem('darkMode') === 'true' || 
    (!localStorage.getItem('darkMode') && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', isDark)
  
  // 获取用户信息
  if (authStore.isAuthenticated) {
    authStore.fetchUser()
  }
})
</script>
