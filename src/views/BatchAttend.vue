<template>
  <div class="page-container pb-36">
    <header class="page-header safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <button @click="confirmExit" class="p-2 -ml-2 text-gray-600 dark:text-gray-300">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <span class="text-sm text-gray-500 bg-gray-100 dark:bg-slate-700 px-3 py-1 rounded-full">全员签到</span>
          <span class="text-base font-semibold text-primary-600">{{ markedCount }}/{{ total }}</span>
        </div>
        <!-- 进度条 -->
        <div class="progress-bar mt-3">
          <div class="progress-bar-fill" :style="{ width: `${progress}%` }"></div>
        </div>
      </div>
    </header>

    <main class="page-content">
      <!-- 搜索 -->
      <div class="relative mb-4">
        <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
        <input 
          v-model="searchQuery" 
          type="text" 
          class="input pl-11" 
          placeholder="搜索学生..." 
        />
      </div>

      <!-- 快捷操作 -->
      <div class="flex gap-2 mb-4">
        <button 
          @click="markAll('present')" 
          class="btn btn-success text-sm h-10 px-4"
        >
          全员出勤
        </button>
        <button 
          @click="markAll('late')" 
          class="btn bg-amber-500 text-white text-sm h-10 px-4"
        >
          全员迟到
        </button>
      </div>

      <!-- 学生网格 -->
      <div v-if="filteredStudents.length > 0" class="grid grid-cols-3 gap-3">
        <div
          v-for="student in filteredStudents"
          :key="student.id"
          @click="cycleStatus(student.id)"
          class="card p-4 text-center cursor-pointer transition-all hover:scale-105 active:scale-95"
          :class="getStatusBgClass(records[student.id]?.status)"
        >
          <div class="font-medium text-gray-900 dark:text-white truncate">{{ student.name }}</div>
          <div class="text-xs mt-1" :class="getStatusTextClass(records[student.id]?.status)">
            {{ getStatusLabel(records[student.id]?.status) }}
          </div>
        </div>
      </div>

      <div v-else class="card p-12 text-center">
        <p class="text-gray-500">没有找到学生</p>
      </div>
    </main>

    <!-- 底部提交按钮 -->
    <div class="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-800 border-t dark:border-slate-700 safe-area-bottom z-20">
      <div class="max-w-4xl mx-auto px-4 py-4">
        <button 
          @click="submitAttendance" 
          class="btn btn-primary w-full h-14 text-base font-semibold" 
          :disabled="submitting"
        >
          <span v-if="submitting">提交中...</span>
          <span v-else>提交签到</span>
        </button>
      </div>
    </div>

    <!-- 退出确认 -->
    <Transition name="fade">
      <div v-if="showExitModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
        <div class="card w-full max-w-sm p-6 animate-pop">
          <div class="text-center mb-6">
            <div class="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full mx-auto mb-4 flex items-center justify-center">
              <span class="text-3xl">⚠️</span>
            </div>
            <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-2">确认退出</h2>
            <p class="text-gray-500">
              确定要退出签到吗？未提交的记录将不会保存。
            </p>
          </div>
          <div class="flex gap-3">
            <button @click="showExitModal = false" class="btn btn-secondary flex-1">继续签到</button>
            <button @click="router.push(`/classes/${classId}`)" class="btn btn-danger flex-1">退出</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useClassStore } from '@/stores/class'
import { useSessionStore } from '@/stores/session'

const route = useRoute()
const router = useRouter()
const classStore = useClassStore()
const sessionStore = useSessionStore()

const sessionId = route.params.sessionId
const classId = ref(null)
const records = ref({})
const searchQuery = ref('')
const showExitModal = ref(false)
const submitting = ref(false)

const statusOrder = ['present', 'absent', 'late', 'leave']
const statusLabels = { present: '出勤', absent: '缺勤', late: '迟到', leave: '请假', undefined: '未标记' }
const statusBgClasses = {
  present: 'bg-emerald-50 border-2 border-emerald-500 dark:bg-emerald-900/30',
  absent: 'bg-red-50 border-2 border-red-500 dark:bg-red-900/30',
  late: 'bg-amber-50 border-2 border-amber-500 dark:bg-amber-900/30',
  leave: 'bg-blue-50 border-2 border-blue-500 dark:bg-blue-900/30',
  default: 'bg-gray-50 border-2 border-gray-200 dark:bg-slate-700 dark:border-slate-600'
}
const statusTextClasses = {
  present: 'text-emerald-600 dark:text-emerald-400',
  absent: 'text-red-600 dark:text-red-400',
  late: 'text-amber-600 dark:text-amber-400',
  leave: 'text-blue-600 dark:text-blue-400',
  default: 'text-gray-400'
}

const total = computed(() => classStore.students.length)
const markedCount = computed(() => Object.keys(records.value).length)
const progress = computed(() => total.value > 0 ? (markedCount.value / total.value) * 100 : 0)

const filteredStudents = computed(() => {
  if (!searchQuery.value) return classStore.students
  const q = searchQuery.value.toLowerCase()
  return classStore.students.filter(s => s.name.toLowerCase().includes(q))
})

function getStatusLabel(status) {
  return statusLabels[status] || statusLabels.undefined
}

function getStatusBgClass(status) {
  return statusBgClasses[status] || statusBgClasses.default
}

function getStatusTextClass(status) {
  return statusTextClasses[status] || statusTextClasses.default
}

function cycleStatus(studentId) {
  const current = records.value[studentId]?.status
  const currentIndex = statusOrder.indexOf(current)
  const nextIndex = (currentIndex + 1) % (statusOrder.length + 1)
  
  if (nextIndex === statusOrder.length) {
    delete records.value[studentId]
  } else {
    records.value[studentId] = { student_id: studentId, status: statusOrder[nextIndex] }
  }
}

function markAll(status) {
  for (const student of classStore.students) {
    records.value[student.id] = { student_id: student.id, status }
  }
}

function confirmExit() {
  if (markedCount.value > 0) {
    showExitModal.value = true
  } else {
    router.push(`/classes/${classId.value}`)
  }
}

async function submitAttendance() {
  submitting.value = true
  try {
    // 默认所有人为出勤
    for (const student of classStore.students) {
      if (!records.value[student.id]) {
        records.value[student.id] = { student_id: student.id, status: 'present' }
      }
    }
    
    await sessionStore.submitRecords(sessionId, Object.values(records.value))
    await sessionStore.finishSession(sessionId)
    router.push(`/sessions/${sessionId}/result`)
  } catch (e) {
    alert('提交失败')
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  const session = await sessionStore.fetchSession(sessionId)
  classId.value = session.class_id
  await Promise.all([
    classStore.fetchClass(session.class_id),
    classStore.fetchStudents(session.class_id)
  ])
})
</script>
