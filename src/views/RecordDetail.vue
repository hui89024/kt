<template>
  <div class="page-container">
    <header class="page-header safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
        <button @click="router.push('/records')" class="p-2 -ml-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-lg font-bold text-gray-900 dark:text-white flex-1">点名详情</h1>
        <button @click="copyDetail" class="p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors" title="复制考勤信息">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
          </svg>
        </button>
        <button @click="confirmDelete" class="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors" title="删除记录">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </header>

    <main class="page-content max-w-4xl mx-auto px-4">
      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="text-gray-500">加载中...</div>
      </div>

      <div v-else-if="session" class="space-y-4">
        <!-- 课程信息卡片 -->
        <div class="card p-5">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold"
              :class="getRateBgClass()">
              {{ getRate() }}%
            </div>
            <div class="flex-1 min-w-0">
              <h2 class="text-lg font-bold text-gray-900 dark:text-white">{{ session.class_name }}</h2>
              <p class="text-sm text-gray-500 mt-0.5">{{ session.date }}</p>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-x-6 gap-y-2 mt-4 pt-4 border-t border-gray-100 dark:border-slate-700 text-sm">
            <div v-if="session.subject" class="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <span class="text-gray-400">课程</span>
              <span class="font-medium text-gray-900 dark:text-white">{{ session.subject }}</span>
            </div>
            <div v-if="session.teacher_name" class="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <span class="text-gray-400">教师</span>
              <span class="font-medium text-gray-900 dark:text-white">{{ session.teacher_name }}</span>
            </div>
            <div v-if="session.location" class="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <span class="text-gray-400">地点</span>
              <span class="font-medium text-gray-900 dark:text-white">{{ session.location }}</span>
            </div>
            <div v-if="session.course_time" class="flex items-center gap-2 text-gray-600 dark:text-gray-400">
              <span class="text-gray-400">时间</span>
              <span class="font-medium text-gray-900 dark:text-white">{{ session.course_time }}</span>
            </div>
          </div>
        </div>

        <!-- 统计条 -->
        <div class="grid grid-cols-4 gap-2">
          <div class="card p-3 text-center">
            <div class="text-xl font-bold text-gray-900 dark:text-white">{{ session.total_count }}</div>
            <div class="text-xs text-gray-500">应到</div>
          </div>
          <div class="card p-3 text-center">
            <div class="text-xl font-bold text-emerald-600">{{ presentCount }}</div>
            <div class="text-xs text-gray-500">已到</div>
          </div>
          <div class="card p-3 text-center">
            <div class="text-xl font-bold text-red-600">{{ absentCount }}</div>
            <div class="text-xs text-gray-500">未到</div>
          </div>
          <div class="card p-3 text-center">
            <div class="text-xl font-bold text-blue-600">{{ otherCount }}</div>
            <div class="text-xs text-gray-500">迟到/请假</div>
          </div>
        </div>

        <!-- 出勤率进度条 -->
        <div class="card p-4">
          <div class="flex items-center justify-between mb-2">
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">出勤率</span>
            <span class="text-sm font-bold" :class="getRateTextClass()">{{ getRate() }}%</span>
          </div>
          <div class="h-3 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div class="h-full rounded-full transition-all duration-500" :class="getRateBarClass()" :style="{ width: getRate() + '%' }"></div>
          </div>
          <div class="flex justify-between mt-2 text-xs text-gray-400">
            <span>出勤 {{ presentCount }} 人</span>
            <span>缺勤 {{ absentCount }} 人</span>
          </div>
        </div>

        <!-- 状态筛选 -->
        <div class="flex gap-2">
          <button
            v-for="opt in filterOptions"
            :key="opt.value"
            @click="statusFilter = opt.value"
            class="px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
            :class="statusFilter === opt.value
              ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900'
              : 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400'"
          >
            {{ opt.label }}
            <span v-if="opt.count > 0" class="ml-1 opacity-70">{{ opt.count }}</span>
          </button>
        </div>

        <!-- 学生列表 -->
        <div class="card overflow-hidden">
          <div
            v-for="record in filteredRecords"
            :key="record.id"
            class="flex items-center gap-3 px-4 py-3 border-b border-gray-50 dark:border-slate-700/50 last:border-b-0"
          >
            <div class="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold"
              :class="getAvatarClass(record.status)">
              {{ record.student_name?.charAt(0) }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="font-medium text-gray-900 dark:text-white text-sm">{{ record.student_name }}</div>
              <div v-if="record.note" class="text-xs text-gray-400 truncate">{{ record.note }}</div>
            </div>
            <span class="text-xs font-medium px-2 py-1 rounded-md" :class="getStatusClass(record.status)">
              {{ statusLabels[record.status] }}
            </span>
          </div>

          <!-- 无匹配 -->
          <div v-if="filteredRecords.length === 0" class="p-8 text-center text-gray-400 text-sm">
            没有符合条件的学生
          </div>
        </div>

        <!-- 底部导出 -->
        <div class="pb-6">
          <button @click="exportSingleRecord" class="w-full py-3 rounded-xl text-sm font-medium border-2 border-dashed border-gray-200 dark:border-slate-700 text-gray-500 dark:text-gray-400 hover:border-emerald-300 hover:text-emerald-600 dark:hover:border-emerald-700 dark:hover:text-emerald-400 transition-colors">
            📥 导出此记录为 CSV
          </button>
        </div>
      </div>
    </main>

    <!-- 删除确认 -->
    <Transition name="fade">
      <div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
        <div class="card w-full max-w-sm p-6">
          <div class="text-center mb-6">
            <div class="w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <svg class="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-2">确认删除</h2>
            <p class="text-sm text-gray-500">此操作无法恢复，确定要删除这条点名记录吗？</p>
          </div>
          <div class="flex gap-3">
            <button @click="showDeleteModal = false" class="btn btn-secondary flex-1">取消</button>
            <button @click="deleteRecord" class="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-medium hover:bg-red-700 transition-colors">删除</button>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 复制成功提示 -->
    <Transition name="fade">
      <div v-if="copyTip" class="fixed top-4 left-1/2 -translate-x-1/2 z-[60] px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl shadow-lg text-sm font-medium">
        {{ copyTip }}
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
const statusFilter = ref('all')
const copyTip = ref('')

const statusLabels = { present: '已到', absent: '未到', late: '迟到', leave: '请假' }

const session = computed(() => sessionStore.currentSession)
const records = computed(() => sessionStore.records)

const presentCount = computed(() => records.value.filter(r => r.status === 'present').length)
const absentCount = computed(() => records.value.filter(r => r.status === 'absent').length)
const lateCount = computed(() => records.value.filter(r => r.status === 'late').length)
const leaveCount = computed(() => records.value.filter(r => r.status === 'leave').length)
const otherCount = computed(() => lateCount.value + leaveCount.value)

const filterOptions = computed(() => [
  { value: 'all', label: '全部', count: records.value.length },
  { value: 'present', label: '已到', count: presentCount.value },
  { value: 'absent', label: '未到', count: absentCount.value },
  { value: 'late', label: '迟到', count: lateCount.value },
  { value: 'leave', label: '请假', count: leaveCount.value }
])

const filteredRecords = computed(() => {
  if (statusFilter.value === 'all') return records.value
  return records.value.filter(r => r.status === statusFilter.value)
})

function getRate() {
  if (!session.value?.total_count) return 0
  return Math.round((session.value.present_count / session.value.total_count) * 100)
}

function getRateBgClass() {
  const rate = getRate()
  if (rate >= 90) return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
  if (rate >= 70) return 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
  return 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'
}

function getRateTextClass() {
  const rate = getRate()
  if (rate >= 90) return 'text-emerald-600'
  if (rate >= 70) return 'text-amber-600'
  return 'text-red-600'
}

function getRateBarClass() {
  const rate = getRate()
  if (rate >= 90) return 'bg-emerald-500'
  if (rate >= 70) return 'bg-amber-500'
  return 'bg-red-500'
}

function getAvatarClass(status) {
  const classes = {
    present: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400',
    absent: 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400',
    late: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400',
    leave: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400'
  }
  return classes[status] || 'bg-gray-100 text-gray-600'
}

function getStatusClass(status) {
  const classes = {
    present: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
    absent: 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400',
    late: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    leave: 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
  }
  return classes[status] || 'bg-gray-50 text-gray-600'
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

// 复制考勤详情
async function copyDetail() {
  if (!session.value) return
  const s = session.value

  const absentList = records.value
    .filter(r => r.status === 'absent')
    .map(r => r.note ? `${r.student_name}（${r.note}）` : r.student_name)

  const leaveList = records.value
    .filter(r => r.status === 'leave')
    .map(r => r.note ? `${r.student_name}（${r.note}）` : r.student_name)

  const lateList = records.value
    .filter(r => r.status === 'late')
    .map(r => r.student_name)

  const text = `上课时间：${s.course_time || s.date || '___'}
上课地点：${s.location || '___'}
专业/课程：${s.subject || '___'}
班级：${s.class_name || '___'}
上课教师：${s.teacher_name || '___'}
应到人数：${s.total_count}
实到人数：${presentCount.value}
请假：${leaveList.join('、') || '0'}
缺席：${absentList.join('、') || '0'}
迟到：${lateList.join('、') || '0'}`

  try {
    await navigator.clipboard.writeText(text)
    showCopyTip('✅ 考勤信息已复制')
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    showCopyTip('✅ 考勤信息已复制')
  }
}

function showCopyTip(msg) {
  copyTip.value = msg
  setTimeout(() => { copyTip.value = '' }, 2000)
}

// 导出单条记录
async function exportSingleRecord() {
  if (!session.value) return
  const statusText = { present: '出勤', absent: '缺勤', late: '迟到', leave: '请假' }
  const s = session.value

  let csv = '\uFEFF'
  csv += `"${s.class_name} 考勤记录"\n`
  csv += `"日期: ${s.date}"\n`
  if (s.subject) csv += `"课程: ${s.subject}"\n`
  if (s.teacher_name) csv += `"教师: ${s.teacher_name}"\n`
  if (s.location) csv += `"地点: ${s.location}"\n`
  csv += `\n`
  csv += `"统计: 应到${s.total_count}人, 实到${presentCount.value}人, 出勤率${getRate()}%"\n`
  csv += `\n`
  csv += '学号,姓名,考勤状态,备注,记录时间\n'

  records.value.forEach(record => {
    const status = statusText[record.status] || record.status
    const note = record.note || ''
    const time = record.recorded_at ? new Date(record.recorded_at).toLocaleString('zh-CN') : ''
    csv += `"${record.student_no || ''}","${record.student_name || ''}","${status}","${note}","${time}"\n`
  })

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${s.class_name}_${s.date}_考勤记录.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

onMounted(async () => {
  await Promise.all([
    sessionStore.fetchSession(route.params.id),
    sessionStore.fetchRecords(route.params.id)
  ])
  loading.value = false
})
</script>
