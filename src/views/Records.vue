<template>
  <div class="page-container">
    <header class="page-header safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-4">
        <div class="flex items-center justify-between mb-4">
          <h1 class="text-xl font-bold text-gray-900 dark:text-white">历史记录</h1>
          <div class="flex items-center gap-2">
            <button
              v-if="activeTab === 'attendance' && (selectedClass || searchQuery)"
              @click="clearFilters"
              class="text-xs text-blue-600 dark:text-blue-400 font-medium"
            >
              清除筛选
            </button>
          </div>
        </div>

        <!-- Tab 切换 -->
        <div class="flex gap-1 p-1 bg-gray-100 dark:bg-slate-700 rounded-xl">
          <button
            @click="activeTab = 'attendance'"
            class="flex-1 py-2 text-sm font-medium rounded-lg transition-colors"
            :class="activeTab === 'attendance'
              ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400'"
          >
            📋 点名记录
          </button>
          <button
            @click="activeTab = 'phone'"
            class="flex-1 py-2 text-sm font-medium rounded-lg transition-colors"
            :class="activeTab === 'phone'
              ? 'bg-white dark:bg-slate-600 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400'"
          >
            📱 收手机记录
          </button>
        </div>

        <!-- 点名记录：搜索与筛选 -->
        <div v-if="activeTab === 'attendance'" class="flex gap-2 mt-3">
          <div class="flex-1 relative">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input v-model="searchQuery" type="text" placeholder="搜索班级、课程、教师..." class="input text-sm pl-9" />
          </div>
          <select v-model="selectedClass" class="input text-sm w-32">
            <option value="">全部班级</option>
            <option v-for="cls in classStore.classes" :key="cls.id" :value="cls.id">{{ cls.name }}</option>
          </select>
        </div>

        <!-- 收手机记录：班级筛选 -->
        <div v-if="activeTab === 'phone'" class="mt-3">
          <select v-model="phoneClassId" class="input text-sm">
            <option value="">全部班级</option>
            <option v-for="cls in classStore.classes" :key="cls.id" :value="cls.id">{{ cls.name }}</option>
          </select>
        </div>
      </div>
    </header>

    <main class="page-content max-w-4xl mx-auto px-4">
      <!-- ========== 点名记录 Tab ========== -->
      <template v-if="activeTab === 'attendance'">
        <!-- 统计概览 -->
        <div v-if="!loading && filteredSessions.length" class="grid grid-cols-3 gap-3 mb-6">
          <div class="card p-3 text-center">
            <div class="text-2xl font-bold text-gray-900 dark:text-white">{{ filteredSessions.length }}</div>
            <div class="text-xs text-gray-500 mt-0.5">点名次数</div>
          </div>
          <div class="card p-3 text-center">
            <div class="text-2xl font-bold text-emerald-600">{{ avgRate }}%</div>
            <div class="text-xs text-gray-500 mt-0.5">平均出勤率</div>
          </div>
          <div class="card p-3 text-center">
            <div class="text-2xl font-bold text-blue-600">{{ uniqueClasses }}</div>
            <div class="text-xs text-gray-500 mt-0.5">涉及班级</div>
          </div>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="space-y-4">
          <div v-for="i in 3" :key="i" class="card p-4 animate-pulse">
            <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/2 mb-2"></div>
            <div class="h-3 bg-gray-200 dark:bg-slate-700 rounded w-1/3"></div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else-if="filteredSessions.length === 0" class="card p-16 text-center">
          <div class="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p class="text-gray-500 font-medium">暂无点名记录</p>
          <p class="text-sm text-gray-400 mt-1">开始点名后，记录将出现在这里</p>
        </div>

        <!-- 按日期分组的记录列表 -->
        <div v-else class="space-y-6">
          <div v-for="group in groupedSessions" :key="group.date">
            <div class="flex items-center gap-2 mb-3">
              <span class="text-sm font-semibold text-gray-700 dark:text-gray-300">{{ group.label }}</span>
              <span class="text-xs text-gray-400">{{ group.sessions.length }}条记录</span>
              <div class="flex-1 h-px bg-gray-100 dark:bg-slate-700"></div>
            </div>
            <div class="space-y-3">
              <div v-for="session in group.sessions" :key="session.id" class="card overflow-hidden">
                <div @click="router.push(`/records/${session.id}`)" class="cursor-pointer p-4">
                  <div class="flex items-start gap-3">
                    <div class="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center text-sm font-bold" :class="getRateBgClass(session)">
                      {{ getRate(session) }}%
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="flex items-center gap-2">
                        <h3 class="font-semibold text-gray-900 dark:text-white truncate">{{ session.class_name }}</h3>
                      </div>
                      <div class="flex items-center gap-2 mt-1 text-xs text-gray-500">
                        <span v-if="session.subject">{{ session.subject }}</span>
                        <span v-if="session.subject && session.teacher_name">·</span>
                        <span v-if="session.teacher_name">{{ session.teacher_name }}</span>
                      </div>
                      <div class="flex items-center gap-3 mt-2">
                        <span class="inline-flex items-center gap-1 text-xs">
                          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          <span class="text-gray-600 dark:text-gray-400">{{ session.present_count }}人</span>
                        </span>
                        <span v-if="session.total_count - session.present_count > 0" class="inline-flex items-center gap-1 text-xs">
                          <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                          <span class="text-gray-600 dark:text-gray-400">{{ session.total_count - session.present_count }}人缺勤</span>
                        </span>
                        <span v-if="session.location" class="text-xs text-gray-400">{{ session.location }}</span>
                      </div>
                    </div>
                    <svg class="w-5 h-5 text-gray-300 dark:text-slate-600 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="pt-2 pb-6">
            <button @click="exportAllRecords" :disabled="filteredSessions.length === 0"
              class="w-full py-3 rounded-xl text-sm font-medium border-2 border-dashed border-gray-200 dark:border-slate-700 text-gray-500 dark:text-gray-400 hover:border-emerald-300 hover:text-emerald-600 dark:hover:border-emerald-700 dark:hover:text-emerald-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
              📥 导出全部记录为 CSV
            </button>
          </div>
        </div>
      </template>

      <!-- ========== 收手机记录 Tab ========== -->
      <template v-if="activeTab === 'phone'">
        <!-- 加载状态 -->
        <div v-if="phoneLoading" class="space-y-4">
          <div v-for="i in 3" :key="i" class="card p-4 animate-pulse">
            <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/2 mb-2"></div>
            <div class="h-3 bg-gray-200 dark:bg-slate-700 rounded w-1/3"></div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else-if="phoneDuties.length === 0" class="card p-16 text-center">
          <div class="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <span class="text-3xl">📱</span>
          </div>
          <p class="text-gray-500 font-medium">暂无收手机记录</p>
          <p class="text-sm text-gray-400 mt-1">开始收手机值班后，记录将出现在这里</p>
        </div>

        <!-- 按日期分组的收手机记录 -->
        <div v-else class="space-y-6">
          <div v-for="group in groupedPhoneDuties" :key="group.date">
            <div class="flex items-center gap-2 mb-3">
              <span class="text-sm font-semibold text-gray-700 dark:text-gray-300">{{ group.label }}</span>
              <span class="text-xs text-gray-400">{{ group.classNames }}</span>
              <div class="flex-1 h-px bg-gray-100 dark:bg-slate-700"></div>
            </div>
            <div class="space-y-3">
              <div v-for="item in group.items" :key="item.class_id" class="card p-4">
                <div class="flex items-center gap-3 mb-3">
                  <div class="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-lg">📱</div>
                  <div class="flex-1">
                    <h3 class="font-semibold text-gray-900 dark:text-white">{{ item.class_name }}</h3>
                  </div>
                </div>
                <div class="space-y-1.5">
                  <div v-for="duty in item.duties" :key="duty.id"
                    class="flex items-center gap-2 py-1.5">
                    <div class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                      :class="getPhoneStatusAvatar(duty.status)">
                      {{ duty.student_name?.charAt(0) }}
                    </div>
                    <span class="text-sm text-gray-900 dark:text-white flex-1">{{ duty.student_name }}</span>
                    <span class="text-xs font-medium px-2 py-0.5 rounded-md" :class="getPhoneStatusBadge(duty.status)">
                      {{ phoneStatusLabels[duty.status] || duty.status }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useClassStore } from '@/stores/class'
import { useSessionStore } from '@/stores/session'
import { usePhoneDutyStore } from '@/stores/phoneDuty'

const router = useRouter()
const classStore = useClassStore()
const sessionStore = useSessionStore()
const phoneDutyStore = usePhoneDutyStore()

// Tab
const activeTab = ref('attendance')

// 点名记录
const loading = ref(true)
const selectedClass = ref('')
const searchQuery = ref('')

const filteredSessions = computed(() => {
  let list = Array.isArray(sessionStore.sessions) ? sessionStore.sessions : []
  if (selectedClass.value) {
    list = list.filter(s => s.class_id === parseInt(selectedClass.value))
  }
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase()
    list = list.filter(s =>
      (s.class_name || '').toLowerCase().includes(q) ||
      (s.subject || '').toLowerCase().includes(q) ||
      (s.teacher_name || '').toLowerCase().includes(q) ||
      (s.location || '').toLowerCase().includes(q)
    )
  }
  return list
})

const groupedSessions = computed(() => {
  const groups = {}
  const today = new Date().toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

  filteredSessions.value.forEach(s => {
    const date = s.date || '未知日期'
    if (!groups[date]) groups[date] = []
    groups[date].push(s)
  })

  return Object.keys(groups).sort((a, b) => b.localeCompare(a)).map(date => {
    let label = date
    if (date === today) label = '今天'
    else if (date === yesterday) label = '昨天'
    else {
      const d = new Date(date)
      const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      label = `${d.getMonth() + 1}月${d.getDate()}日 ${weekdays[d.getDay()]}`
    }
    return { date, label, sessions: groups[date] }
  })
})

const avgRate = computed(() => {
  if (!filteredSessions.value.length) return 0
  const total = filteredSessions.value.reduce((sum, s) => sum + getRate(s), 0)
  return Math.round(total / filteredSessions.value.length)
})

const uniqueClasses = computed(() => {
  return new Set(filteredSessions.value.map(s => s.class_id)).size
})

function getRate(session) {
  if (!session.total_count) return 0
  return Math.round((session.present_count / session.total_count) * 100)
}

function getRateBgClass(session) {
  const rate = getRate(session)
  if (rate >= 90) return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
  if (rate >= 70) return 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
  return 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'
}

function clearFilters() {
  selectedClass.value = ''
  searchQuery.value = ''
}

// 收手机记录
const phoneLoading = ref(false)
const phoneClassId = ref('')
const phoneDuties = ref([])
const phoneStatusLabels = {
  current: '值班中',
  pending: '等待中',
  completed: '已完成',
  leave: '请假',
  skipped: '跳过'
}

const groupedPhoneDuties = computed(() => {
  const duties = Array.isArray(phoneDuties.value) ? phoneDuties.value : []
  const filtered = phoneClassId.value
    ? duties.filter(d => d.class_id === parseInt(phoneClassId.value))
    : duties

  // 按日期分组
  const groups = {}
  const today = new Date().toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]

  filtered.forEach(d => {
    const date = d.duty_date || '未知'
    if (!groups[date]) groups[date] = {}
    if (!groups[date][d.class_id]) groups[date][d.class_id] = { class_id: d.class_id, class_name: d.class_name, duties: [] }
    groups[date][d.class_id].duties.push(d)
  })

  return Object.keys(groups).sort((a, b) => b.localeCompare(a)).map(date => {
    let label = date
    if (date === today) label = '今天'
    else if (date === yesterday) label = '昨天'
    else {
      const d = new Date(date)
      const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
      label = `${d.getMonth() + 1}月${d.getDate()}日 ${weekdays[d.getDay()]}`
    }
    const items = Object.values(groups[date])
    const classNames = items.map(i => i.class_name).join('、')
    return { date, label, items, classNames }
  })
})

function getPhoneStatusAvatar(status) {
  const classes = {
    completed: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400',
    current: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400',
    pending: 'bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-gray-400',
    leave: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400',
    skipped: 'bg-gray-100 text-gray-400 dark:bg-slate-700 dark:text-gray-500'
  }
  return classes[status] || classes.pending
}

function getPhoneStatusBadge(status) {
  const classes = {
    completed: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
    current: 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
    pending: 'bg-gray-50 text-gray-500 dark:bg-slate-700 dark:text-gray-400',
    leave: 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
    skipped: 'bg-gray-50 text-gray-400 dark:bg-slate-700 dark:text-gray-500'
  }
  return classes[status] || classes.pending
}

async function loadPhoneDuties() {
  phoneLoading.value = true
  try {
    const data = await phoneDutyStore.fetchAllHistory(30)
    phoneDuties.value = Array.isArray(data) ? data : []
  } catch (e) {
    console.error('加载收手机记录失败:', e)
    phoneDuties.value = []
  }
  phoneLoading.value = false
}

// Tab切换时懒加载
watch(activeTab, (val) => {
  if (val === 'phone' && phoneDuties.value.length === 0) {
    loadPhoneDuties()
  }
})

onMounted(async () => {
  await Promise.all([
    classStore.fetchClasses(),
    sessionStore.fetchSessions()
  ])
  loading.value = false
})

// 导出全部记录
async function exportAllRecords() {
  const sessions = filteredSessions.value
  if (sessions.length === 0) return

  let allCsv = '\uFEFF'
  allCsv += `"课堂考勤记录汇总"\n`
  allCsv += `"导出时间: ${new Date().toLocaleString('zh-CN')}"\n\n`

  const statusText = { present: '出勤', absent: '缺勤', late: '迟到', leave: '请假' }

  for (const session of sessions) {
    try {
      const records = await sessionStore.fetchRecordsBySession(session.id)
      allCsv += `"班级: ${session.class_name}"\n`
      allCsv += `"日期: ${session.date}"\n`
      if (session.subject) allCsv += `"课程: ${session.subject}"\n`
      if (session.teacher_name) allCsv += `"教师: ${session.teacher_name}"\n`
      allCsv += '学号,姓名,考勤状态,备注,记录时间\n'

      records.forEach(record => {
        const status = statusText[record.status] || record.status
        const note = record.note || ''
        const time = record.recorded_at ? new Date(record.recorded_at).toLocaleString('zh-CN') : ''
        allCsv += `"${record.student_no || ''}","${record.student_name || ''}","${status}","${note}","${time}"\n`
      })

      allCsv += `"应到: ${session.total_count}","实到: ${session.present_count}","出勤率: ${getRate(session)}%"\n\n`
    } catch (e) {
      console.error(`导出失败: ${session.id}`, e)
    }
  }

  downloadBlob(allCsv, `课堂考勤记录汇总_${new Date().toISOString().split('T')[0]}.csv`)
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
