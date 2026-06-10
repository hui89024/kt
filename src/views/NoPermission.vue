<template>
  <div class="page-container">
    <div class="flex items-center justify-center min-h-[60vh]">
      <div class="text-center">
        <div class="w-20 h-20 bg-gray-100 dark:bg-slate-800 rounded-full mx-auto mb-5 flex items-center justify-center">
          <svg class="w-10 h-10 text-gray-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-2">暂无权访问</h2>
        <p class="text-sm text-gray-400 mb-6">您没有访问此功能的权限，请联系管理员开通</p>
        <button @click="router.push('/')" class="btn btn-primary">
          返回首页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
const router = useRouter()
</script>
