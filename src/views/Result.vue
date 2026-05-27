<template>
  <div class="page-container">
    <header class="page-header safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <button @click="router.push('/')" class="flex items-center gap-2 text-gray-600 dark:text-gray-300">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          返回
        </button>
        <button @click="exportRecords" class="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          导出考勤
        </button>
      </div>
    </header>

    <main class="page-content">
      <div v-if="loading" class="text-center py-12 text-gray-500">加载中...</div>
      
      <div v-else-if="session" class="space-y-6">
        <!-- 成功提示 -->
        <div class="card p-8 text-center bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border-emerald-200">
          <div class="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/50 rounded-full mx-auto mb-4 flex items-center justify-center">
            <span class="text-4xl">✅</span>
          </div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-2">点名完成</h1>
          <p class="text-gray-500">{{ session.class_name }} · {{ session.date }}</p>
        </div>

        <!-- 基本信息 -->
        <div class="card p-6">
          <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-1">{{ session.class_name }}</h2>
          <p class="text-gray-500">
            {{ session.course_time || session.title || '常规点名' }}
            <span v-if="session.location" class="ml-2">· {{ session.location }}</span>
          </p>
        </div>

        <!-- 统计卡片 -->
        <div class="grid grid-cols-5 gap-3">
          <div class="card p-3 text-center">
            <div class="text-xl font-bold text-primary-600">{{ session.total_count }}</div>
            <div class="text-xs text-gray-500 mt-1">应到</div>
          </div>
          <div class="card p-3 text-center">
            <div class="text-xl font-bold text-emerald-600">{{ presentCount }}</div>
            <div class="text-xs text-gray-500 mt-1">实到</div>
          </div>
          <div class="card p-3 text-center">
            <div class="text-xl font-bold text-red-600">{{ absentCount }}</div>
            <div class="text-xs text-gray-500 mt-1">缺勤</div>
          </div>
          <div class="card p-3 text-center">
            <div class="text-xl font-bold text-amber-600">{{ lateCount }}</div>
            <div class="text-xs text-gray-500 mt-1">迟到</div>
          </div>
          <div class="card p-3 text-center">
            <div class="text-xl font-bold text-blue-600">{{ leaveCount }}</div>
            <div class="text-xs text-gray-500 mt-1">请假</div>
          </div>
        </div>

        <!-- 出勤率 -->
        <div class="card p-6">
          <div class="flex items-center justify-between mb-3">
            <span class="font-semibold text-gray-900 dark:text-white">出勤率</span>
            <span class="text-3xl font-bold" :class="rateClass">{{ attendanceRate }}%</span>
          </div>
          <div class="progress-bar h-3">
            <div class="progress-bar-fill" :class="rateBarClass" :style="{ width: attendanceRate + '%' }"></div>
          </div>
          <p class="text-sm text-gray-500 mt-2">
            {{ attendanceRate >= 90 ? '👍 出勤率很棒！' : attendanceRate >= 70 ? '📊 出勤率良好' : '⚠️ 出勤率偏低，请关注' }}
          </p>
        </div>

        <!-- 缺勤名单 -->
        <div v-if="absentList.length > 0" class="card p-6 border-l-4 border-red-500 bg-red-50/50 dark:bg-red-900/10">
          <h2 class="text-lg font-bold text-red-600 dark:text-red-400 mb-3 flex items-center gap-2">
            <span>❌</span> 缺勤学生
          </h2>
          <div class="flex flex-wrap gap-2">
            <span v-for="record in absentList" :key="record.id" class="px-4 py-2 bg-white dark:bg-slate-800 rounded-full text-red-700 dark:text-red-300 font-medium shadow-sm">
              {{ record.student_name }}
              <span v-if="record.note" class="text-red-400 text-xs ml-1">({{ record.note }})</span>
            </span>
          </div>
        </div>

        <!-- 请假名单 -->
        <div v-if="leaveList.length > 0" class="card p-6 border-l-4 border-blue-500 bg-blue-50/50 dark:bg-blue-900/10">
          <h2 class="text-lg font-bold text-blue-600 dark:text-blue-400 mb-3 flex items-center gap-2">
            <span>🏥</span> 请假学生
          </h2>
          <div class="flex flex-wrap gap-2">
            <span v-for="record in leaveList" :key="record.id" class="px-4 py-2 bg-white dark:bg-slate-800 rounded-full text-blue-700 dark:text-blue-300 font-medium shadow-sm">
              {{ record.student_name }}
              <span v-if="record.note" class="text-blue-400 text-xs ml-1">({{ record.note }})</span>
            </span>
          </div>
        </div>

        <!-- 迟到名单 -->
        <div v-if="lateList.length > 0" class="card p-6 border-l-4 border-amber-500 bg-amber-50/50 dark:bg-amber-900/10">
          <h2 class="text-lg font-bold text-amber-600 dark:text-amber-400 mb-3 flex items-center gap-2">
            <span>⏰</span> 迟到学生
          </h2>
          <div class="flex flex-wrap gap-2">
            <span v-for="record in lateList" :key="record.id" class="px-4 py-2 bg-white dark:bg-slate-800 rounded-full text-amber-700 dark:text-amber-300 font-medium shadow-sm">
              {{ record.student_name }}
            </span>
          </div>
        </div>

        <!-- 操作按钮 -->
        <div class="grid grid-cols-2 gap-3">
          <button @click="router.push(`/classes/${session.class_id}`)" class="btn btn-primary h-14">
            返回班级
          </button>
          <button @click="router.push('/records')" class="btn btn-secondary h-14">
            查看历史
          </button>
        </div>
      </div>
    </main>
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

const session = computed(() => sessionStore.currentSession)
const records = computed(() => sessionStore.records)
const presentCount = computed(() => records.value.filter(r => r.status === 'present').length)
const absentCount = computed(() => records.value.filter(r => r.status === 'absent').length)
const lateCount = computed(() => records.value.filter(r => r.status === 'late').length)
const leaveCount = computed(() => records.value.filter(r => r.status === 'leave').length)
const absentList = computed(() => records.value.filter(r => r.status === 'absent'))
const leaveList = computed(() => records.value.filter(r => r.status === 'leave'))
const lateList = computed(() => records.value.filter(r => r.status === 'late'))
const attendanceRate = computed(() => {
  if (!session.value?.total_count) return 0
  return Math.round((presentCount.value / session.value.total_count) * 100)
})

const rateClass = computed(() => {
  if (attendanceRate.value >= 90) return 'text-emerald-600'
  if (attendanceRate.value >= 70) return 'text-amber-600'
  return 'text-red-600'
})

const rateBarClass = computed(() => {
  if (attendanceRate.value >= 90) return 'bg-emerald-500'
  if (attendanceRate.value >= 70) return 'bg-amber-500'
  return 'bg-red-500'
})

onMounted(async () => {
  await Promise.all([
    sessionStore.fetchSession(route.params.id),
    sessionStore.fetchRecords(route.params.id)
  ])
  loading.value = false
})

// 导出考勤记录
function exportRecords() {
  if (!session.value || records.value.length === 0) {
    alert('没有可导出的数据')
    return
  }

  const statusText = {
    present: '出勤',
    absent: '缺勤',
    late: '迟到',
    leave: '请假'
  }

  // CSV 表头
  let csv = '\uFEFF' // BOM for Excel
  csv += '学号,姓名,考勤状态,备注,记录时间\n'
  
  // 数据行
  records.value.forEach(record => {
    const studentNo = record.student_no || ''
    const name = record.student_name || ''
    const status = statusText[record.status] || record.status
    const note = record.note || ''
    const time = record.recorded_at ? new Date(record.recorded_at).toLocaleString('zh-CN') : ''
    
    csv += `"${studentNo}","${name}","${status}","${note}","${time}"\n`
  })
  
  // 统计行
  csv += `\n\n`
  csv += `"统计信息"\n`
  csv += `"班级","${session.value.class_name}"\n`
  csv += `"点名时间","${session.value.date}"\n`
  csv += `"上课时间","${session.value.course_time || ''}"\n`
  csv += `"上课地点","${session.value.location || ''}"\n`
  csv += `"专业","${session.value.subject || ''}"\n`
  csv += `"上课教师","${session.value.teacher_name || ''}"\n`
  csv += `"应到人数","${session.value.total_count}"\n`
  csv += `"实到人数","${presentCount.value}"\n`
  csv += `"缺勤人数","${absentCount.value}"\n`
  csv += `"迟到人数","${lateCount.value}"\n`
  csv += `"请假人数","${leaveCount.value}"\n`
  csv += `"出勤率","${attendanceRate.value}%"\n`

  // 创建下载
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const dateStr = session.value.date || new Date().toISOString().split('T')[0]
  const className = session.value.class_name || '考勤'
  
  link.href = url
  link.download = `${className}_${dateStr}_考勤记录.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
</script>
