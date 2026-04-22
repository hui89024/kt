<template>
  <div class="page-container">
    <header class="page-header safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
        <button @click="router.push('/records')" class="p-2 -ml-2 text-gray-600 dark:text-gray-300">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-xl font-bold text-gray-900 dark:text-white flex-1">点名详情</h1>
        <button @click="confirmDelete" class="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </header>

    <main class="page-content">
      <div v-if="loading" class="text-center py-12 text-gray-500">加载中...</div>
      
      <div v-else-if="session" class="space-y-6">
        <!-- 基本信息 -->
        <div class="card p-6">
          <div class="flex items-center gap-3 mb-4">
            <span class="text-2xl">📅</span>
            <div>
              <h2 class="text-xl font-bold text-gray-900 dark:text-white">{{ session.class_name }}</h2>
              <p class="text-gray-500 text-sm">{{ session.title || '常规点名' }} · {{ session.date }}</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="badge" :class="getModeBadge(session.mode)">{{ modeLabels[session.mode] }}</span>
            <span class="text-sm text-gray-400">{{ modeLabels[session.mode] }}</span>
          </div>
        </div>

        <!-- 统计 -->
        <div class="grid grid-cols-4 gap-3">
          <div class="card p-4 text-center">
            <div class="text-xl font-bold text-primary-600">{{ session.total_count }}</div>
            <div class="text-xs text-gray-500">应到</div>
          </div>
          <div class="card p-4 text-center">
            <div class="text-xl font-bold text-emerald-600">{{ presentCount }}</div>
            <div class="text-xs text-gray-500">出勤</div>
          </div>
          <div class="card p-4 text-center">
            <div class="text-xl font-bold text-red-600">{{ absentCount }}</div>
            <div class="text-xs text-gray-500">缺勤</div>
          </div>
          <div class="card p-4 text-center">
            <div class="text-xl font-bold text-amber-600">{{ otherCount }}</div>
            <div class="text-xs text-gray-500">其他</div>
          </div>
        </div>

        <!-- 学生列表 -->
        <div class="card overflow-hidden">
          <div
            v-for="record in records"
            :key="record.id"
            class="list-item"
          >
            <div class="w-10 h-10 rounded-full flex items-center justify-center font-bold" :class="getAvatarClass(record.status)">
              {{ record.student_name?.charAt(0) }}
            </div>
            <div class="flex-1">
              <div class="font-medium text-gray-900 dark:text-white">{{ record.student_name }}</div>
              <div class="text-sm text-gray-500">{{ record.student_no || '' }}</div>
            </div>
            <span class="badge" :class="getStatusBadge(record.status)">
              {{ statusLabels[record.status] }}
            </span>
          </div>
        </div>
      </div>
    </main>

    <!-- 删除确认 -->
    <Transition name="fade">
      <div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
        <div class="card w-full max-w-sm p-6 animate-pop">
          <div class="text-center mb-6">
            <div class="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full mx-auto mb-4 flex items-center justify-center">
              <span class="text-3xl">⚠️</span>
            </div>
            <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-2">确认删除</h2>
            <p class="text-gray-500">确定要删除这条点名记录吗？此操作无法恢复。</p>
          </div>
          <div class="flex gap-3">
            <button @click="showDeleteModal = false" class="btn btn-secondary flex-1">取消</button>
            <button @click="deleteRecord" class="btn btn-danger flex-1">删除</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSessionStore } from '@/stores/session'

const route = useRoute()
const router = useRouter()
const sessionStore = useSessionStore()

const loading = ref(true)
const showDeleteModal = ref(false)

const modeLabels = { sequential: '逐一点名', random: '随机抽点', batch: '全员签到' }
const statusLabels = { present: '出勤', absent: '缺勤', late: '迟到', leave: '请假' }

const session = computed(() => sessionStore.currentSession)
const records = computed(() => sessionStore.records)
const presentCount = computed(() => records.value.filter(r => r.status === 'present').length)
const absentCount = computed(() => records.value.filter(r => r.status === 'absent').length)
const otherCount = computed(() => records.value.filter(r => r.status === 'late' || r.status === 'leave').length)

function getModeBadge(mode) {
  const badges = {
    sequential: 'badge-present',
    random: 'badge-late',
    batch: 'badge-leave'
  }
  return badges[mode] || ''
}

function getStatusBadge(status) {
  const badges = {
    present: 'badge-present',
    absent: 'badge-absent',
    late: 'badge-late',
    leave: 'badge-leave'
  }
  return badges[status] || ''
}

function getAvatarClass(status) {
  const classes = {
    present: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900 dark:text-emerald-400',
    absent: 'bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-400',
    late: 'bg-amber-100 text-amber-600 dark:bg-amber-900 dark:text-amber-400',
    leave: 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400'
  }
  return classes[status] || 'bg-gray-100 text-gray-600'
}

function confirmDelete() {
  showDeleteModal.value = true
}

async function deleteRecord() {
  try {
    await sessionStore.deleteSession(route.params.id)
    router.push('/records')
  } catch {
    alert('删除失败')
  }
}

onMounted(async () => {
  await Promise.all([
    sessionStore.fetchSession(route.params.id),
    sessionStore.fetchRecords(route.params.id)
  ])
  loading.value = false
})
</script>
