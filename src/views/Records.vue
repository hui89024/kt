<template>
  <div class="page-container">
    <header class="page-header safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <button @click="router.push('/')" class="p-2 -ml-2 text-gray-600 dark:text-gray-300">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 class="text-xl font-bold text-gray-900 dark:text-white">历史记录</h1>
        </div>
        <button 
          @click="exportAllRecords" 
          class="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors text-sm font-medium"
          :disabled="filteredSessions.length === 0"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          导出全部
        </button>
      </div>
    </header>

    <main class="page-content">
      <!-- 班级筛选 -->
      <div class="mb-6 flex gap-3">
        <select v-model="selectedClass" class="input flex-1">
          <option value="">全部班级</option>
          <option v-for="cls in classStore.classes" :key="cls.id" :value="cls.id">{{ cls.name }}</option>
        </select>
        <button 
          v-if="selectedClass"
          @click="exportClassRecords" 
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium whitespace-nowrap"
        >
          导出选中班级
        </button>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="space-y-4">
        <div v-for="i in 3" :key="i" class="card p-4 animate-pulse">
          <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/2 mb-2"></div>
          <div class="h-3 bg-gray-200 dark:bg-slate-700 rounded w-1/3"></div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else-if="filteredSessions.length === 0" class="card p-12 text-center">
        <div class="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-full mx-auto mb-4 flex items-center justify-center">
          <span class="text-3xl">📋</span>
        </div>
        <p class="text-gray-500">暂无历史记录</p>
      </div>

      <!-- 记录列表 -->
      <div v-else class="space-y-4">
        <div
          v-for="session in filteredSessions"
          :key="session.id"
          class="card p-4"
        >
          <div @click="router.push(`/records/${session.id}`)" class="cursor-pointer">
            <div class="flex items-center justify-between">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-lg">📅</span>
                  <h3 class="font-semibold text-gray-900 dark:text-white truncate">{{ session.class_name }}</h3>
                </div>
                <p class="text-sm text-gray-500">
                  {{ session.title || '常规点名' }} · {{ session.date }}
                </p>
                <div class="flex items-center gap-2 mt-2">
                  <span class="badge" :class="getModeBadge(session.mode)">{{ modeLabels[session.mode] }}</span>
                  <span class="text-sm text-gray-400">{{ modeLabels[session.mode] }}</span>
                </div>
              </div>
              <div class="text-right ml-4">
                <div class="text-2xl font-bold" :class="getRateClass(session)">{{ getRate(session) }}%</div>
                <div class="text-sm text-gray-500">
                  {{ session.present_count }}/{{ session.total_count }}
                </div>
              </div>
            </div>
          </div>
          
          <!-- 单条记录导出按钮 -->
          <div class="flex justify-end mt-3 pt-3 border-t border-gray-100 dark:border-slate-700">
            <button 
              @click.stop="exportSingleRecord(session)"
              class="flex items-center gap-1 text-sm text-gray-500 hover:text-emerald-600 transition-colors"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              导出此记录
            </button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useClassStore } from '@/stores/class'
import { useSessionStore } from '@/stores/session'

const router = useRouter()
const classStore = useClassStore()
const sessionStore = useSessionStore()

const loading = ref(true)
const selectedClass = ref('')
const modeLabels = { sequential: '逐一点名', random: '随机抽点', batch: '全员签到' }

const filteredSessions = computed(() => {
  if (!selectedClass.value) return sessionStore.sessions
  return sessionStore.sessions.filter(s => s.class_id === parseInt(selectedClass.value))
})

function getRate(session) {
  if (!session.total_count) return 0
  return Math.round((session.present_count / session.total_count) * 100)
}

function getRateClass(session) {
  const rate = getRate(session)
  if (rate >= 90) return 'text-emerald-600'
  if (rate >= 70) return 'text-amber-600'
  return 'text-red-600'
}

function getModeBadge(mode) {
  const badges = {
    sequential: 'badge-present',
    random: 'badge-late',
    batch: 'badge-leave'
  }
  return badges[mode] || ''
}

onMounted(async () => {
  await Promise.all([
    classStore.fetchClasses(),
    sessionStore.fetchSessions()
  ])
  loading.value = false
})

// 导出单条记录
async function exportSingleRecord(session) {
  try {
    const records = await sessionStore.fetchRecordsBySession(session.id)
    downloadCSV(session, records)
  } catch (e) {
    alert('导出失败')
  }
}

// 导出选中班级的所有记录
async function exportClassRecords() {
  const sessions = filteredSessions.value
  if (sessions.length === 0) {
    alert('没有可导出的数据')
    return
  }

  let allCsv = '\uFEFF' // BOM for Excel
  allCsv += `"${selectedClass.value ? classStore.classes.find(c => c.id == selectedClass.value)?.name : '全部班级'} 考勤记录汇总"\n`
  allCsv += `\n`

  for (const session of sessions) {
    try {
      const records = await sessionStore.fetchRecordsBySession(session.id)
      
      // 会话信息
      allCsv += `"班级: ${session.class_name}"\n`
      allCsv += `"日期: ${session.date}"\n`
      allCsv += `"方式: ${modeLabels[session.mode]}"\n`
      
      // 表头
      allCsv += '学号,姓名,考勤状态,备注,记录时间\n'
      
      // 数据
      const statusText = { present: '出勤', absent: '缺勤', late: '迟到', leave: '请假' }
      records.forEach(record => {
        const studentNo = record.student_no || ''
        const name = record.student_name || ''
        const status = statusText[record.status] || record.status
        const note = record.note || ''
        const time = record.recorded_at ? new Date(record.recorded_at).toLocaleString('zh-CN') : ''
        allCsv += `"${studentNo}","${name}","${status}","${note}","${time}"\n`
      })
      
      // 统计
      allCsv += `"应到: ${session.total_count}","实到: ${session.present_count}","缺勤: ${session.total_count - session.present_count}","出勤率: ${getRate(session)}%"\n`
      allCsv += `\n\n`
    } catch (e) {
      console.error(`导出失败: ${session.id}`, e)
    }
  }

  downloadBlob(allCsv, `${classStore.classes.find(c => c.id == selectedClass.value)?.name || '班级'}_考勤记录汇总.csv`)
}

// 导出全部记录
async function exportAllRecords() {
  const sessions = filteredSessions.value
  if (sessions.length === 0) {
    alert('没有可导出的数据')
    return
  }

  let allCsv = '\uFEFF'
  allCsv += `"课堂考勤记录汇总"\n`
  allCsv += `"导出时间: ${new Date().toLocaleString('zh-CN')}"\n`
  allCsv += `\n`

  for (const session of sessions) {
    try {
      const records = await sessionStore.fetchRecordsBySession(session.id)
      
      allCsv += `"班级: ${session.class_name}"\n`
      allCsv += `"日期: ${session.date}"\n`
      allCsv += `"方式: ${modeLabels[session.mode]}"\n`
      allCsv += '学号,姓名,考勤状态,备注,记录时间\n'
      
      const statusText = { present: '出勤', absent: '缺勤', late: '迟到', leave: '请假' }
      records.forEach(record => {
        const studentNo = record.student_no || ''
        const name = record.student_name || ''
        const status = statusText[record.status] || record.status
        const note = record.note || ''
        const time = record.recorded_at ? new Date(record.recorded_at).toLocaleString('zh-CN') : ''
        allCsv += `"${studentNo}","${name}","${status}","${note}","${time}"\n`
      })
      
      allCsv += `"应到: ${session.total_count}","实到: ${session.present_count}","缺勤: ${session.total_count - session.present_count}","出勤率: ${getRate(session)}%"\n`
      allCsv += `\n\n`
    } catch (e) {
      console.error(`导出失败: ${session.id}`, e)
    }
  }

  downloadBlob(allCsv, `课堂考勤记录汇总_${new Date().toISOString().split('T')[0]}.csv`)
}

function downloadCSV(session, records) {
  const statusText = { present: '出勤', absent: '缺勤', late: '迟到', leave: '请假' }
  
  let csv = '\uFEFF'
  csv += `"${session.class_name} 考勤记录"\n`
  csv += `"日期: ${session.date}"\n`
  csv += `"方式: ${modeLabels[session.mode]}"\n`
  csv += `\n`
  csv += `"统计信息"\n`
  csv += `"应到人数: ${session.total_count}"\n`
  csv += `"实到人数: ${session.present_count}"\n`
  csv += `"出勤率: ${getRate(session)}%"\n`
  csv += `\n`
  csv += '学号,姓名,考勤状态,备注,记录时间\n'
  
  records.forEach(record => {
    const studentNo = record.student_no || ''
    const name = record.student_name || ''
    const status = statusText[record.status] || record.status
    const note = record.note || ''
    const time = record.recorded_at ? new Date(record.recorded_at).toLocaleString('zh-CN') : ''
    csv += `"${studentNo}","${name}","${status}","${note}","${time}"\n`
  })

  downloadBlob(csv, `${session.class_name}_${session.date}_考勤记录.csv`)
}

function downloadBlob(content, filename) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
</script>
