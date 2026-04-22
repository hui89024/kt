<template>
  <div class="page-container">
    <header class="page-header safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
        <button @click="router.push(`/classes/${id}`)" class="p-2 -ml-2 text-gray-600 dark:text-gray-300">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-xl font-bold text-gray-900 dark:text-white">选择点名方式</h1>
      </div>
    </header>

    <main class="page-content">
      <!-- 班级信息 -->
      <div class="card p-6 mb-6">
        <div class="flex items-center gap-4">
          <div class="w-14 h-14 bg-primary-50 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
            <span class="text-3xl">📚</span>
          </div>
          <div>
            <h2 class="text-xl font-bold text-gray-900 dark:text-white">{{ classStore.currentClass?.name }}</h2>
            <p class="text-gray-500 mt-1">共 {{ classStore.students.length }} 名学生</p>
          </div>
        </div>
      </div>

      <!-- 课次信息 -->
      <div class="mb-6">
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">课次名称（可选）</label>
        <input 
          v-model="title" 
          type="text" 
          class="input" 
          placeholder="如：第5周周三" 
        />
      </div>

      <!-- 点名模式选择 -->
      <div class="space-y-4">
        <!-- 逐一点名 -->
        <button 
          @click="startAttendance('sequential')" 
          class="card card-hover p-5 w-full text-left border-l-4 border-emerald-500"
        >
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
              <span class="text-3xl">🔢</span>
            </div>
            <div class="flex-1">
              <h3 class="font-bold text-lg text-gray-900 dark:text-white">逐一点名</h3>
              <p class="text-sm text-gray-500 mt-1">按名单顺序逐个点名，记录出勤状态</p>
            </div>
            <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </button>

        <!-- 随机抽点 -->
        <button 
          @click="startAttendance('random')" 
          class="card card-hover p-5 w-full text-left border-l-4 border-amber-500"
        >
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
              <span class="text-3xl">🎲</span>
            </div>
            <div class="flex-1">
              <h3 class="font-bold text-lg text-gray-900 dark:text-white">随机抽点</h3>
              <p class="text-sm text-gray-500 mt-1">随机抽取学生回答问题</p>
            </div>
            <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </button>

        <!-- 全员签到 -->
        <button 
          @click="startAttendance('batch')" 
          class="card card-hover p-5 w-full text-left border-l-4 border-blue-500"
        >
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
              <span class="text-3xl">✅</span>
            </div>
            <div class="flex-1">
              <h3 class="font-bold text-lg text-gray-900 dark:text-white">全员签到</h3>
              <p class="text-sm text-gray-500 mt-1">一键快速批量签到</p>
            </div>
            <svg class="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </button>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useClassStore } from '@/stores/class'
import { useSessionStore } from '@/stores/session'

const route = useRoute()
const router = useRouter()
const classStore = useClassStore()
const sessionStore = useSessionStore()

const id = route.params.id
const title = ref('')

onMounted(async () => {
  await Promise.all([
    classStore.fetchClass(id),
    classStore.fetchStudents(id)
  ])
})

async function startAttendance(mode) {
  try {
    const session = await sessionStore.createSession(id, mode, title.value)
    router.push(`/attend/${mode}/${session.id}`)
  } catch (e) {
    alert(e.response?.data?.error || '创建场次失败')
  }
}
</script>
