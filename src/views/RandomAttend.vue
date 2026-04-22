<template>
  <div class="min-h-screen bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 flex flex-col">
    <!-- 顶部 -->
    <header class="bg-white/20 backdrop-blur-md safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <button @click="confirmExit" class="p-2 -ml-2 text-white">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <span class="text-white font-medium bg-white/20 px-3 py-1 rounded-full text-sm">随机抽点</span>
          <span class="text-white font-semibold">{{ drawnCount }} / {{ total }}</span>
        </div>
      </div>
    </header>

    <!-- 抽奖区域 -->
    <main class="flex-1 flex items-center justify-center p-6">
      <!-- 初始状态 -->
      <div v-if="!isSpinning && !currentWinner" class="text-center">
        <div class="w-32 h-32 bg-white/20 backdrop-blur rounded-3xl mx-auto mb-8 flex items-center justify-center">
          <span class="text-7xl">🎲</span>
        </div>
        <button 
          @click="startSpinning" 
          class="btn bg-white text-orange-600 text-xl px-12 py-5 shadow-xl font-bold"
        >
          开始抽取
        </button>
        <p class="text-white/70 text-sm mt-4">已抽取 {{ drawnCount }} 人，还剩 {{ total - drawnCount }} 人</p>
      </div>

      <!-- 滚动动画 -->
      <div v-else-if="isSpinning" class="text-center">
        <div class="w-72 h-72 bg-white/20 backdrop-blur rounded-full mx-auto flex items-center justify-center animate-pulse">
          <div class="text-center">
            <div class="text-6xl font-bold text-white animate-bounce">
              {{ spinningName }}
            </div>
          </div>
        </div>
      </div>

      <!-- 抽中结果 -->
      <div v-else class="text-center w-full max-w-sm">
        <div class="w-72 h-72 bg-white/20 backdrop-blur rounded-full mx-auto flex items-center justify-center mb-6 shadow-2xl">
          <div class="text-center animate-pop">
            <div class="text-3xl text-white/80 mb-2">抽到</div>
            <div class="text-5xl font-bold text-white mb-2">{{ currentWinner?.name }}</div>
            <div class="text-lg text-white/70">{{ currentWinner?.student_no || '' }}</div>
          </div>
        </div>
        
        <!-- 状态选择 -->
        <div class="grid grid-cols-2 gap-3 mb-4">
          <button @click="markAndContinue('present')" class="attendance-btn present">
            <span class="icon">✅</span>
            <span class="label">出勤</span>
          </button>
          <button @click="markAndContinue('absent')" class="attendance-btn absent">
            <span class="icon">❌</span>
            <span class="label">缺勤</span>
          </button>
          <button @click="markAndContinue('late')" class="attendance-btn late">
            <span class="icon">⏰</span>
            <span class="label">迟到</span>
          </button>
          <button @click="markAndContinue('leave')" class="attendance-btn leave">
            <span class="icon">🏥</span>
            <span class="label">请假</span>
          </button>
        </div>

        <button 
          @click="startSpinning" 
          class="btn bg-white/30 text-white w-full py-4 font-semibold"
          :disabled="remainingStudents.length === 0"
        >
          <span v-if="remainingStudents.length > 0">继续抽取</span>
          <span v-else>全部抽取完成</span>
        </button>
      </div>
    </main>

    <!-- 底部 -->
    <footer class="bg-white/20 backdrop-blur-md safe-area-bottom">
      <div class="max-w-4xl mx-auto px-4 py-4">
        <div class="flex gap-3">
          <button 
            @click="showResult" 
            class="btn bg-white text-orange-600 flex-1 font-semibold" 
            :disabled="drawnCount === 0"
          >
            查看结果
          </button>
          <button 
            @click="resetAndRestart" 
            class="btn bg-white/30 text-white flex-1"
          >
            重置
          </button>
        </div>
      </div>
    </footer>

    <!-- 已抽记录 -->
    <div v-if="drawnCount > 0" class="bg-white dark:bg-slate-800 border-t dark:border-slate-700">
      <div class="max-w-4xl mx-auto px-4 py-3">
        <p class="text-xs text-gray-500 mb-2">已抽取学生：</p>
        <div class="flex flex-wrap gap-2">
          <span 
            v-for="(record, index) in drawnRecords" 
            :key="index"
            class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm"
            :class="getRecordBadgeClass(record.status)"
          >
            <span v-if="record.status === 'present'">✅</span>
            <span v-else-if="record.status === 'absent'">❌</span>
            <span v-else-if="record.status === 'late'">⏰</span>
            <span v-else>🏥</span>
            {{ getStudentName(record.student_id) }}
          </span>
        </div>
      </div>
    </div>

    <!-- 退出确认 -->
    <Transition name="fade">
      <div v-if="showExitModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
        <div class="card w-full max-w-sm p-6 animate-pop">
          <div class="text-center mb-6">
            <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-2">确认退出</h2>
            <p class="text-gray-500">
              {{ drawnCount > 0 ? `已抽取 ${drawnCount} 人，确定要保存结果并退出吗？` : '确定要退出吗？' }}
            </p>
          </div>
          <div class="flex gap-3">
            <button @click="showExitModal = false" class="btn btn-secondary flex-1">继续</button>
            <button @click="saveAndExit" class="btn btn-primary flex-1">保存退出</button>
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
const records = ref({})
const drawn = ref(new Set())
const isSpinning = ref(false)
const currentWinner = ref(null)
const spinningName = ref('')
const showExitModal = ref(false)

const total = computed(() => classStore.students.length)
const drawnCount = computed(() => drawn.value.size)
const remainingStudents = computed(() => classStore.students.filter(s => !drawn.value.has(s.id)))
const drawnRecords = computed(() => Object.values(records.value))

function getStudentName(studentId) {
  return classStore.students.find(s => s.id === studentId)?.name || ''
}

function getRecordBadgeClass(status) {
  const classes = {
    present: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300',
    absent: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
    late: 'bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300',
    leave: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
  }
  return classes[status] || ''
}

async function startSpinning() {
  if (remainingStudents.value.length === 0) {
    alert('所有学生都已抽取')
    return
  }
  
  isSpinning.value = true
  currentWinner.value = null
  
  let count = 0
  const maxCount = 15 + Math.random() * 10
  
  const spin = () => {
    const randomStudent = classStore.students[Math.floor(Math.random() * classStore.students.length)]
    spinningName.value = randomStudent.name
    count++
    
    if (count < maxCount) {
      setTimeout(spin, 50 + count * 5)
    } else {
      const winner = remainingStudents.value[Math.floor(Math.random() * remainingStudents.value.length)]
      currentWinner.value = winner
      drawn.value.add(winner.id)
      isSpinning.value = false
    }
  }
  
  spin()
}

function markAndContinue(status) {
  if (!currentWinner.value) return
  records.value[currentWinner.value.id] = { student_id: currentWinner.value.id, status }
  currentWinner.value = null
}

async function showResult() {
  await sessionStore.submitRecords(sessionId, Object.values(records.value))
  await sessionStore.finishSession(sessionId)
  router.push(`/sessions/${sessionId}/result`)
}

function resetAndRestart() {
  records.value = {}
  drawn.value = new Set()
  currentWinner.value = null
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

onMounted(async () => {
  const session = await sessionStore.fetchSession(sessionId)
  await Promise.all([
    classStore.fetchClass(session.class_id),
    classStore.fetchStudents(session.class_id)
  ])
})
</script>
