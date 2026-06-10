<template>
  <div class="card p-5">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
        <span class="text-xl">📱</span> 当前收手机的人是：
      </h3>
      <select
        v-if="classes.length > 1"
        v-model="selectedClassId"
        class="text-sm rounded-lg border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-200 py-1 px-2"
      >
        <option v-for="cls in classes" :key="cls.id" :value="cls.id">{{ cls.name }}</option>
      </select>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="animate-pulse">
      <div class="h-8 bg-gray-200 dark:bg-slate-700 rounded w-1/3 mb-3"></div>
      <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-2/3"></div>
    </div>

    <!-- 无班级 -->
    <div v-else-if="classes.length === 0" class="text-center py-4 text-gray-400 text-sm">
      暂无班级信息
    </div>

    <!-- 当前值班人 -->
    <div v-else-if="currentPerson" class="space-y-4">
      <div class="flex items-center gap-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl p-4 overflow-hidden">
        <div class="w-14 h-14 bg-primary-100 dark:bg-primary-800 rounded-full flex items-center justify-center flex-shrink-0">
          <span class="text-2xl font-bold text-primary-600 dark:text-primary-300 transition-all duration-150" :class="{ 'opacity-0 scale-75': switching }">
            {{ displayName?.charAt(0) || '?' }}
          </span>
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-lg font-bold text-gray-900 dark:text-white truncate transition-all duration-150" :class="{ 'opacity-0 translate-y-2': switching }">
            {{ displayName }}
          </div>
          <div class="flex items-center gap-2 mt-1 transition-all duration-150" :class="{ 'opacity-0 translate-y-2': switching }">
            <span class="badge badge-present text-xs">当前值班</span>
            <span v-if="currentPerson.student_no" class="text-xs text-gray-400">{{ currentPerson.student_no }}</span>
          </div>
        </div>
      </div>

      <div class="flex gap-2">
        <button @click="handleComplete" :disabled="switching" class="btn btn-primary flex-1 text-sm py-2.5 transition-all duration-150" :class="{ 'scale-95 opacity-80': switching }">
          ✓ 完成
        </button>
        <button @click="handleLeave" :disabled="switching" class="btn flex-1 text-sm py-2.5 bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40 border border-amber-200 dark:border-amber-800 transition-all duration-150" :class="{ 'scale-95 opacity-80': switching }">
          请假
        </button>
        <button @click="handleSkip" :disabled="switching" class="btn flex-1 text-sm py-2.5 bg-gray-50 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-600 border border-gray-200 dark:border-slate-600 transition-all duration-150" :class="{ 'scale-95 opacity-80': switching }">
          跳过
        </button>
      </div>
      <div class="flex gap-2 mt-1">
        <button @click="handleReset" :disabled="resetting" class="text-xs text-gray-400 hover:text-red-500 transition-colors">
          {{ resetting ? '重置中...' : '重置到第一个人' }}
        </button>
        <button v-if="duties.length > 0" @click="showRollbackModal = true" class="text-xs text-gray-400 hover:text-blue-500 transition-colors">
          回退到指定人
        </button>
      </div>
    </div>

    <!-- 当前无人值班（无学生） -->
    <div v-else class="text-center py-4">
      <p class="text-gray-400">班级中暂无学生</p>
    </div>

    <!-- 回退选择弹窗 -->
    <div v-if="showRollbackModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/40" @click.self="showRollbackModal = false">
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-80 max-h-[70vh] flex flex-col">
        <div class="px-4 py-3 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
          <h4 class="font-semibold text-gray-900 dark:text-white text-sm">回退到指定人</h4>
          <button @click="showRollbackModal = false" class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-lg leading-none">&times;</button>
        </div>
        <div class="overflow-y-auto flex-1 p-2">
          <button
            v-for="duty in duties"
            :key="duty.id"
            @click="handleRollback(duty)"
            :disabled="rollingBack"
            class="w-full text-left px-3 py-2.5 rounded-lg flex items-center gap-3 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
            :class="{ 'bg-primary-50 dark:bg-primary-900/20': duty.status === 'current' }"
          >
            <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              :class="statusBgClass(duty.status)">
              {{ duty.student_name?.charAt(0) || '?' }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-sm font-medium text-gray-900 dark:text-white truncate">{{ duty.student_name }}</div>
              <div class="text-xs text-gray-400">{{ duty.student_no }}</div>
            </div>
            <span class="text-xs px-1.5 py-0.5 rounded-full" :class="statusBadgeClass(duty.status)">{{ statusLabel(duty.status) }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- 今日值班记录已隐藏 -->
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { usePhoneDutyStore } from '@/stores/phoneDuty'
import { useClassStore } from '@/stores/class'

const phoneDutyStore = usePhoneDutyStore()
const classStore = useClassStore()

const classes = computed(() => classStore.classes)
const selectedClassId = ref(null)
const loading = ref(false)
const switching = ref(false)
const resetting = ref(false)
const rollingBack = ref(false)
const showRollbackModal = ref(false)
const displayName = ref('')

const currentPerson = computed(() => phoneDutyStore.currentPerson)
const duties = computed(() => phoneDutyStore.duties)

// 名字快速滚动动画
async function playSwitchAnimation(finalName) {
  switching.value = true
  // 获取所有学生名字用于滚动
  const allNames = duties.value.map(d => d.student_name).filter(n => n && n !== finalName)
  const cycleCount = 8
  const interval = 60

  for (let i = 0; i < cycleCount; i++) {
    displayName.value = allNames[i % allNames.length] || finalName
    await new Promise(r => setTimeout(r, interval))
  }
  displayName.value = finalName
  await new Promise(r => setTimeout(r, 150))
  switching.value = false
}

async function loadData() {
  if (!selectedClassId.value) return
  loading.value = true
  try {
    await phoneDutyStore.fetchDuty(selectedClassId.value)
    if (currentPerson.value) {
      displayName.value = currentPerson.value.student_name
    }
  } catch (e) {
    console.error('加载值班数据失败:', e)
  }
  loading.value = false
}

async function handleAction(status) {
  if (!currentPerson.value || switching.value) return
  try {
    const data = await phoneDutyStore.updateDutyStatus(currentPerson.value.id, status)
    if (data.currentDuty) {
      const newName = data.currentDuty.student_name
      await playSwitchAnimation(newName)
      displayName.value = newName
    } else {
      displayName.value = ''
    }
  } catch (e) {
    alert(e.response?.data?.error || '操作失败')
  }
}

function handleComplete() { handleAction('completed') }
function handleLeave() { handleAction('leave') }
function handleSkip() { handleAction('skipped') }

async function handleReset() {
  if (!selectedClassId.value || resetting.value) return
  if (!confirm('确定要重置到第一个人吗？当前进度将清除。')) return
  resetting.value = true
  try {
    const data = await phoneDutyStore.resetDuty(selectedClassId.value)
    if (data.currentDuty) {
      const newName = data.currentDuty.student_name
      await playSwitchAnimation(newName)
      displayName.value = newName
    }
  } catch (e) {
    alert(e.response?.data?.error || '重置失败')
  }
  resetting.value = false
}

async function handleRollback(duty) {
  if (!selectedClassId.value || rollingBack.value) return
  if (duty.status === 'current') {
    showRollbackModal.value = false
    return
  }
  if (!confirm(`确定要回退到「${duty.student_name}」吗？从该人开始将继续轮转。`)) return
  rollingBack.value = true
  try {
    await phoneDutyStore.rollbackDuty(selectedClassId.value, duty.id)
    showRollbackModal.value = false
    // 重新从后端拉取数据确保同步
    const freshData = await phoneDutyStore.fetchDuty(selectedClassId.value)
    if (freshData.currentDuty) {
      const newName = freshData.currentDuty.student_name
      await playSwitchAnimation(newName)
      displayName.value = newName
    }
  } catch (e) {
    alert(e.response?.data?.error || '回退失败')
  }
  rollingBack.value = false
}

function statusLabel(status) {
  const map = { current: '值班中', pending: '等待中', completed: '已完成', leave: '请假', skipped: '跳过' }
  return map[status] || status
}

function statusBadgeClass(status) {
  const map = {
    current: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    pending: 'bg-gray-100 dark:bg-slate-600 text-gray-500 dark:text-gray-400',
    completed: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    leave: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
    skipped: 'bg-gray-100 dark:bg-slate-600 text-gray-500 dark:text-gray-400'
  }
  return map[status] || ''
}

function statusBgClass(status) {
  const map = {
    current: 'bg-primary-100 dark:bg-primary-800 text-primary-600 dark:text-primary-300',
    pending: 'bg-gray-100 dark:bg-slate-600 text-gray-500 dark:text-gray-400',
    completed: 'bg-green-100 dark:bg-green-800 text-green-600 dark:text-green-300',
    leave: 'bg-amber-100 dark:bg-amber-800 text-amber-600 dark:text-amber-300',
    skipped: 'bg-gray-100 dark:bg-slate-600 text-gray-500 dark:text-gray-400'
  }
  return map[status] || ''
}

onMounted(() => {
  if (classes.value.length > 0) {
    selectedClassId.value = classes.value[0].id
  }
})

watch(selectedClassId, () => {
  loadData()
})

watch(() => classes.value.length, (len) => {
  if (len > 0 && !selectedClassId.value) {
    selectedClassId.value = classes.value[0].id
  }
})
</script>
