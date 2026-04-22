<template>
  <div class="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col">
    <!-- 顶部进度 -->
    <header class="bg-white dark:bg-slate-800 shadow-sm safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-4">
        <div class="flex items-center justify-between mb-3">
          <button @click="confirmExit" class="p-2 -ml-2 text-gray-600 dark:text-gray-300">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <span class="text-sm text-gray-500 bg-gray-100 dark:bg-slate-700 px-3 py-1 rounded-full">逐一点名</span>
          <div class="flex items-center gap-2">
            <!-- 全局视图按钮 -->
            <button @click="showGlobalView = true" class="p-2 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-lg transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <span class="text-base font-semibold text-primary-600">
              {{ completed }}/{{ total }}
            </span>
          </div>
        </div>
        <!-- 进度条 -->
        <div class="progress-bar">
          <div class="progress-bar-fill" :style="{ width: `${progress}%` }"></div>
        </div>
      </div>
    </header>

    <!-- 学生卡片区域 -->
    <main class="flex-1 flex items-center justify-center p-6">
      <div v-if="currentStudent" class="w-full max-w-md text-center">
        <!-- 倒计时提示 -->
        <div class="text-sm text-gray-400 mb-4">
          {{ currentIndex === total - 1 ? '👆 最后一个了' : `第 ${currentIndex + 1} 位` }}
        </div>
        
        <!-- 学生卡片 -->
        <div class="card p-10 shadow-xl">
          <div class="text-sm text-gray-400 mb-3">{{ currentStudent.student_no || '暂无学号' }}</div>
          <div class="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {{ currentStudent.name }}
          </div>
          <div class="text-lg text-gray-400">{{ currentIndex + 1 }} / {{ total }}</div>
        </div>

        <!-- 滑动提示 -->
        <div class="flex items-center justify-center gap-2 mt-8 text-gray-400 text-sm">
          <span>←</span>
          <span>滑动或点击切换学生</span>
          <span>→</span>
        </div>
      </div>
      
      <!-- 全部完成 -->
      <div v-else class="text-center">
        <div class="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-full mx-auto mb-6 flex items-center justify-center">
          <span class="text-4xl">✅</span>
        </div>
        <h2 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">全部点名完成</h2>
        <p class="text-gray-500">点击下方按钮查看结果</p>
      </div>
    </main>

    <!-- 底部状态按钮 -->
    <footer class="bg-white dark:bg-slate-800 border-t dark:border-slate-700 safe-area-bottom">
      <div class="max-w-4xl mx-auto px-4 py-6">
        <!-- PC 端横向布局 -->
        <div class="hidden sm:grid sm:grid-cols-4 sm:gap-3">
          <button @click="setStatus('present')" class="attendance-btn present">
            <span class="icon">✅</span>
            <span class="label">出勤</span>
          </button>
          <button @click="setStatus('absent')" class="attendance-btn absent">
            <span class="icon">❌</span>
            <span class="label">缺勤</span>
          </button>
          <button @click="setStatus('late')" class="attendance-btn late">
            <span class="icon">⏰</span>
            <span class="label">迟到</span>
          </button>
          <button @click="setStatus('leave')" class="attendance-btn leave">
            <span class="icon">🏥</span>
            <span class="label">请假</span>
          </button>
        </div>

        <!-- 移动端横向布局 -->
        <div class="flex gap-2 sm:hidden">
          <button @click="setStatus('present')" class="attendance-btn present flex-1">
            <span class="icon">✅</span>
            <span class="label">出勤</span>
          </button>
          <button @click="setStatus('absent')" class="attendance-btn absent flex-1">
            <span class="icon">❌</span>
            <span class="label">缺勤</span>
          </button>
          <button @click="setStatus('late')" class="attendance-btn late flex-1">
            <span class="icon">⏰</span>
            <span class="label">迟到</span>
          </button>
          <button @click="setStatus('leave')" class="attendance-btn leave flex-1">
            <span class="icon">🏥</span>
            <span class="label">请假</span>
          </button>
        </div>

        <!-- 快捷键提示 -->
        <div class="hidden sm:flex justify-center gap-6 mt-4 text-xs text-gray-400">
          <span>快捷键: 1出勤 2缺勤 3迟到 4请假</span>
          <span>← → 切换学生</span>
        </div>
      </div>
    </footer>

    <!-- 全局视图抽屉 -->
    <Transition name="slide">
      <div v-if="showGlobalView" class="fixed inset-0 z-50">
        <!-- 背景遮罩 -->
        <div class="absolute inset-0 bg-black/50" @click="showGlobalView = false"></div>
        
        <!-- 抽屉内容 -->
        <div class="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white dark:bg-slate-800 shadow-xl overflow-hidden flex flex-col">
          <!-- 抽屉头部 -->
          <div class="p-4 border-b dark:border-slate-700 flex items-center justify-between bg-white dark:bg-slate-800">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">点名全局视图</h3>
            <button @click="showGlobalView = false" class="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- 统计信息 -->
          <div class="p-4 bg-gray-50 dark:bg-slate-900 border-b dark:border-slate-700">
            <div class="grid grid-cols-5 gap-2 text-center text-xs">
              <div class="bg-emerald-100 dark:bg-emerald-900/30 rounded-lg p-2">
                <div class="text-lg font-bold text-emerald-600">{{ statusCount.present }}</div>
                <div class="text-emerald-600">出勤</div>
              </div>
              <div class="bg-red-100 dark:bg-red-900/30 rounded-lg p-2">
                <div class="text-lg font-bold text-red-600">{{ statusCount.absent }}</div>
                <div class="text-red-600">缺勤</div>
              </div>
              <div class="bg-amber-100 dark:bg-amber-900/30 rounded-lg p-2">
                <div class="text-lg font-bold text-amber-600">{{ statusCount.late }}</div>
                <div class="text-amber-600">迟到</div>
              </div>
              <div class="bg-blue-100 dark:bg-blue-900/30 rounded-lg p-2">
                <div class="text-lg font-bold text-blue-600">{{ statusCount.leave }}</div>
                <div class="text-blue-600">请假</div>
              </div>
              <div class="bg-gray-100 dark:bg-slate-700 rounded-lg p-2">
                <div class="text-lg font-bold text-gray-500">{{ statusCount.unchecked }}</div>
                <div class="text-gray-500">待点</div>
              </div>
            </div>
          </div>

          <!-- 学生列表 -->
          <div class="flex-1 overflow-y-auto p-4">
            <div class="space-y-2">
              <div 
                v-for="student in students" 
                :key="student.id"
                class="student-item"
                :class="[
                  records[student.id] ? getStatusClass(records[student.id].status) : 'border-gray-200 dark:border-slate-600'
                ]"
              >
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3 flex-1">
                    <!-- 状态图标 -->
                    <div class="w-8 h-8 rounded-full flex items-center justify-center text-sm"
                      :class="getStatusBgClass(records[student.id]?.status)"
                    >
                      {{ getStatusIcon(records[student.id]?.status) }}
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="font-medium text-gray-900 dark:text-white truncate">{{ student.name }}</div>
                      <div class="text-xs text-gray-400">{{ student.student_no || '暂无学号' }}</div>
                    </div>
                  </div>
                  
                  <!-- 状态标签 -->
                  <div class="flex items-center gap-2">
                    <span 
                      v-if="records[student.id]"
                      class="text-xs px-2 py-0.5 rounded-full"
                      :class="getStatusTextClass(records[student.id].status)"
                    >
                      {{ getStatusText(records[student.id].status) }}
                    </span>
                    <span v-else class="text-xs text-gray-400">待点</span>
                    
                    <!-- 快速操作按钮 -->
                    <div class="flex gap-1">
                      <button 
                        @click="quickSetStatus(student.id, 'present')"
                        class="w-7 h-7 rounded-full flex items-center justify-center text-xs bg-emerald-100 hover:bg-emerald-200 text-emerald-600 transition-colors"
                        title="出勤"
                      >
                        ✅
                      </button>
                      <button 
                        @click="quickSetStatus(student.id, 'absent')"
                        class="w-7 h-7 rounded-full flex items-center justify-center text-xs bg-red-100 hover:bg-red-200 text-red-600 transition-colors"
                        title="缺勤"
                      >
                        ❌
                      </button>
                      <button 
                        @click="quickSetStatus(student.id, 'late')"
                        class="w-7 h-7 rounded-full flex items-center justify-center text-xs bg-amber-100 hover:bg-amber-200 text-amber-600 transition-colors"
                        title="迟到"
                      >
                        ⏰
                      </button>
                      <button 
                        @click="quickSetStatus(student.id, 'leave')"
                        class="w-7 h-7 rounded-full flex items-center justify-center text-xs bg-blue-100 hover:bg-blue-200 text-blue-600 transition-colors"
                        title="请假"
                      >
                        🏥
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 退出确认弹窗 -->
    <Transition name="fade">
      <div v-if="showExitModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
        <div class="card w-full max-w-sm p-6 animate-pop">
          <div class="text-center mb-6">
            <div class="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full mx-auto mb-4 flex items-center justify-center">
              <span class="text-3xl">⚠️</span>
            </div>
            <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-2">确认退出</h2>
            <p class="text-gray-500">
              {{ remaining > 0 ? `还有 ${remaining} 名学生未点名，退出后点名记录将保存。` : '确定要结束点名吗？' }}
            </p>
          </div>
          <div class="flex gap-3">
            <button @click="showExitModal = false" class="btn btn-secondary flex-1">继续点名</button>
            <button @click="saveAndExit" class="btn btn-primary flex-1">保存退出</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useClassStore } from '@/stores/class'
import { useSessionStore } from '@/stores/session'

const route = useRoute()
const router = useRouter()
const classStore = useClassStore()
const sessionStore = useSessionStore()

const sessionId = route.params.sessionId
const records = ref({})
const currentIndex = ref(0)
const showExitModal = ref(false)
const showGlobalView = ref(false)

const students = computed(() => classStore.students)
const total = computed(() => students.value.length)
const completed = computed(() => Object.keys(records.value).length)
const progress = computed(() => total.value > 0 ? (completed.value / total.value) * 100 : 0)
const remaining = computed(() => total.value - completed.value)

const statusCount = computed(() => {
  const count = { present: 0, absent: 0, late: 0, leave: 0, unchecked: 0 }
  students.value.forEach(s => {
    const status = records.value[s.id]?.status
    if (status) {
      count[status]++
    } else {
      count.unchecked++
    }
  })
  return count
})

const currentStudent = computed(() => {
  // 找到下一个未点名的学生
  for (let i = currentIndex.value; i < students.value.length; i++) {
    if (!records.value[students.value[i].id]) {
      return students.value[i]
    }
  }
  // 如果都点完了，返回最后一个
  return students.value[currentIndex.value] || null
})

function setStatus(status) {
  if (!currentStudent.value) return
  
  records.value[currentStudent.value.id] = { 
    student_id: currentStudent.value.id, 
    status 
  }
  
  // 自动跳转到下一个人
  if (currentIndex.value < total.value - 1) {
    currentIndex.value++
  }
}

function quickSetStatus(studentId, status) {
  records.value[studentId] = {
    student_id: studentId,
    status
  }
}

function getStatusIcon(status) {
  const icons = { present: '✅', absent: '❌', late: '⏰', leave: '🏥' }
  return icons[status] || '❓'
}

function getStatusText(status) {
  const texts = { present: '出勤', absent: '缺勤', late: '迟到', leave: '请假' }
  return texts[status] || ''
}

function getStatusBgClass(status) {
  const classes = { 
    present: 'bg-emerald-100 text-emerald-600',
    absent: 'bg-red-100 text-red-600',
    late: 'bg-amber-100 text-amber-600',
    leave: 'bg-blue-100 text-blue-600'
  }
  return classes[status] || 'bg-gray-100 text-gray-400'
}

function getStatusTextClass(status) {
  const classes = { 
    present: 'bg-emerald-100 text-emerald-700',
    absent: 'bg-red-100 text-red-700',
    late: 'bg-amber-100 text-amber-700',
    leave: 'bg-blue-100 text-blue-700'
  }
  return classes[status] || ''
}

function getStatusClass(status) {
  const classes = { 
    present: 'border-l-4 border-l-emerald-500 bg-emerald-50 dark:bg-emerald-900/10',
    absent: 'border-l-4 border-l-red-500 bg-red-50 dark:bg-red-900/10',
    late: 'border-l-4 border-l-amber-500 bg-amber-50 dark:bg-amber-900/10',
    leave: 'border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-900/10'
  }
  return classes[status] || ''
}

function confirmExit() {
  showExitModal.value = true
}

async function saveAndExit() {
  try {
    await sessionStore.submitRecords(sessionId, Object.values(records.value))
    await sessionStore.finishSession(sessionId)
    router.push(`/sessions/${sessionId}/result`)
  } catch (e) {
    alert('保存失败')
  }
}

function handleKeydown(e) {
  const keyMap = { '1': 'present', '2': 'absent', '3': 'late', '4': 'leave' }
  if (keyMap[e.key]) {
    setStatus(keyMap[e.key])
  } else if (e.key === 'ArrowRight' && currentIndex.value < total.value - 1) {
    currentIndex.value++
  } else if (e.key === 'ArrowLeft' && currentIndex.value > 0) {
    currentIndex.value--
  }
}

onMounted(async () => {
  const session = await sessionStore.fetchSession(sessionId)
  await Promise.all([
    classStore.fetchClass(session.class_id),
    classStore.fetchStudents(session.class_id)
  ])
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
/* 触摸滑动 */
main {
  touch-action: pan-y;
}

/* 学生列表项 */
.student-item {
  padding: 12px;
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  transition: all 0.2s;
}

.dark .student-item {
  background: #1e293b;
  border-color: #334155;
}

.student-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 抽屉动画 */
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
}

.slide-enter-from > div:last-child,
.slide-leave-to > div:last-child {
  transform: translateX(100%);
}
</style>
