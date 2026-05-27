<template>
  <div class="page-container">
    <!-- 顶部导航 -->
    <header class="page-header safe-area-top">
      <div class="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
        <button @click="goBack" class="p-2 -ml-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div class="flex-1 min-w-0">
          <h1 class="text-lg font-bold text-gray-900 dark:text-white truncate">课堂点名</h1>
        </div>
      </div>
    </header>

    <main class="page-content max-w-7xl mx-auto px-4">
      <div v-if="loading" class="flex items-center justify-center py-20">
        <div class="text-gray-500">加载中...</div>
      </div>

      <template v-else>
        <!-- 课程信息区 -->
        <div class="card p-4 mb-4">
          <!-- 匹配状态提示 -->
          <div v-if="matchType" class="mb-3 flex items-center gap-2 text-xs px-3 py-2 rounded-lg"
            :class="{
              'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300': matchType === 'current',
              'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300': matchType === 'upcoming',
              'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300': matchType === 'recent'
            }">
            <span v-if="matchType === 'current'">● 正在上课</span>
            <span v-else-if="matchType === 'upcoming'">◎ 即将开始</span>
            <span v-else-if="matchType === 'recent'">○ 已结束（最近一节）</span>
            <button v-if="todayCourses.length > 1" @click="showCoursePicker = !showCoursePicker" class="ml-auto text-xs underline underline-offset-2 opacity-70 hover:opacity-100">
              切换课程
            </button>
          </div>
          <div v-else-if="!loading" class="mb-3 flex items-center gap-2 text-xs px-3 py-2 rounded-lg bg-gray-50 dark:bg-slate-700 text-gray-500 dark:text-gray-400">
            <span>未匹配到课程，请手动填写</span>
            <button v-if="todayCourses.length > 0" @click="showCoursePicker = !showCoursePicker" class="ml-auto text-xs underline underline-offset-2 opacity-70 hover:opacity-100">
              选择课程
            </button>
          </div>

          <!-- 当天课程快速选择 -->
          <div v-if="showCoursePicker && todayCourses.length" class="mb-3 space-y-1.5">
            <button v-for="c in todayCourses" :key="c.id" @click="selectCourse(c)"
              class="w-full text-left px-3 py-2 rounded-lg text-sm transition-colors"
              :class="selectedScheduleId === c.id
                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 ring-1 ring-blue-300'
                : 'bg-gray-50 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-600'">
              <span class="font-medium">{{ c.course_name }}</span>
              <span class="text-xs opacity-60 ml-2">{{ c.time_slot }}</span>
              <span class="text-xs opacity-50 ml-1">{{ c.start_time?.slice(0,5) }}-{{ c.end_time?.slice(0,5) }}</span>
              <span v-if="c.location" class="text-xs opacity-50 ml-1">{{ c.location }}</span>
            </button>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">上课时间</label>
              <input v-model="courseTime" class="input text-sm" placeholder="如：5月27日（1-2节）" />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">上课地点</label>
              <input v-model="location" class="input text-sm" placeholder="如：修德楼109" />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">专业/课程</label>
              <input v-model="subject" class="input text-sm" placeholder="如：信息安全风险评估" />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">上课教师</label>
              <input v-model="teacherName" class="input text-sm" placeholder="教师姓名" />
            </div>
          </div>
        </div>

        <!-- 统计条 -->
        <div class="flex items-center gap-3 mb-4 text-sm">
          <span class="px-3 py-1.5 bg-gray-100 dark:bg-slate-700 rounded-lg font-medium">
            应到 <strong class="text-gray-900 dark:text-white">{{ students.length }}</strong>
          </span>
          <span class="px-3 py-1.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-lg font-medium">
            已到 <strong>{{ presentCount }}</strong>
          </span>
          <span class="px-3 py-1.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg font-medium">
            未到 <strong>{{ absentCount }}</strong>
          </span>
          <span class="px-3 py-1.5 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded-lg font-medium">
            迟到 <strong>{{ lateCount }}</strong>
          </span>
          <span class="px-3 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg font-medium">
            请假 <strong>{{ leaveCount }}</strong>
          </span>
        </div>

        <!-- 9×6 点名网格 -->
        <div class="card p-2 mb-4 overflow-x-auto">
          <div class="grid grid-cols-9 gap-1 min-w-[640px]">
            <template v-for="(student, idx) in gridStudents" :key="idx">
              <div
                v-if="student"
                @click="openPopover(student, $event)"
                class="aspect-square rounded-lg flex items-center justify-center cursor-pointer transition-all duration-200 text-xs font-medium select-none hover:scale-105 active:scale-95"
                :class="getCellClass(student.id)"
                :title="getStatusLabel(student.id) || student.name"
              >
                <span class="text-center leading-tight px-0.5">{{ student.name }}</span>
              </div>
              <div v-else class="aspect-square rounded-lg border border-dashed border-gray-200 dark:border-slate-700"></div>
            </template>
          </div>
        </div>

        <!-- 底部操作栏 -->
        <div class="flex flex-wrap gap-3 mb-6">
          <button @click="markAllPresent" class="btn btn-secondary flex-1 min-w-[100px] h-12 text-sm">
            全部已到
          </button>
          <button
            v-if="!submitted"
            @click="submitAttendance"
            :disabled="submitting"
            class="btn btn-primary flex-1 min-w-[120px] h-12 text-sm"
          >
            {{ submitting ? '提交中...' : '提交考勤' }}
          </button>
          <button @click="copyAttendance" class="btn flex-1 min-w-[120px] h-12 text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800 transition-colors rounded-xl">
            复制考勤
          </button>
        </div>

        <!-- 已提交标识 -->
        <div v-if="submitted" class="card p-4 mb-6 bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-center">
          <p class="text-emerald-700 dark:text-emerald-300 font-medium">✅ 考勤已提交</p>
        </div>
      </template>
    </main>

    <!-- 状态选择弹窗 -->
    <Teleport to="body">
      <Transition name="modal">
        <div
          v-if="activeStudent"
          class="fixed inset-0 z-50 flex items-center justify-center p-4"
          @click.self="closePopover"
        >
          <div class="card w-full max-w-xs p-5 shadow-2xl">
            <!-- 学生名 -->
            <div class="text-center mb-5">
              <p class="text-sm text-gray-500">选择出勤状态</p>
              <p class="text-xl font-bold text-gray-900 dark:text-white mt-1">{{ activeStudent.name }}</p>
            </div>

            <!-- 4 状态按钮 -->
            <div class="grid grid-cols-2 gap-2 mb-4">
              <button @click="setStatus('present')" class="py-3 px-4 rounded-xl font-semibold text-sm transition-all active:scale-95"
                :class="getOptionClass('present')">
                ✅ 已到
              </button>
              <button @click="setStatus('absent')" class="py-3 px-4 rounded-xl font-semibold text-sm transition-all active:scale-95"
                :class="getOptionClass('absent')">
                ❌ 未到
              </button>
              <button @click="setStatus('late')" class="py-3 px-4 rounded-xl font-semibold text-sm transition-all active:scale-95"
                :class="getOptionClass('late')">
                ⏰ 迟到
              </button>
              <button @click="setStatus('leave')" class="py-3 px-4 rounded-xl font-semibold text-sm transition-all active:scale-95"
                :class="getOptionClass('leave')">
                🏥 请假
              </button>
            </div>

            <!-- 备注输入（请假/未到时显示） -->
            <div v-if="tempStatus === 'leave' || tempStatus === 'absent'" class="mb-4">
              <label class="block text-xs font-medium text-gray-500 mb-1">
                {{ tempStatus === 'leave' ? '请假原因' : '备注' }}
              </label>
              <input
                v-model="tempNote"
                type="text"
                class="input text-sm"
                :placeholder="tempStatus === 'leave' ? '如：丧假、病假' : '如：事由'"
                @keyup.enter="confirmStatus"
              />
            </div>

            <!-- 确认按钮 -->
            <div class="flex gap-2">
              <button @click="closePopover" class="btn btn-secondary flex-1 h-10 text-sm">取消</button>
              <button @click="confirmStatus" :disabled="!tempStatus" class="btn btn-primary flex-1 h-10 text-sm">
                确认
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 复制成功提示 -->
    <Transition name="fade">
      <div v-if="copyTip" class="fixed top-4 left-1/2 -translate-x-1/2 z-[60] px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl shadow-lg text-sm font-medium">
        {{ copyTip }}
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useClassStore } from '@/stores/class'
import { useSessionStore } from '@/stores/session'
import { useScheduleStore } from '@/stores/schedule'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const classStore = useClassStore()
const sessionStore = useSessionStore()
const scheduleStore = useScheduleStore()

const classId = route.params.id
const loading = ref(true)

// 课程信息
const courseTime = ref('')
const location = ref('')
const subject = ref('')
const teacherName = ref(authStore.user?.name || '')

// 课表匹配
const matchType = ref('') // current / upcoming / recent / ''
const todayCourses = ref([])
const selectedScheduleId = ref(null)
const showCoursePicker = ref(false)

// 点名数据
const records = ref({}) // { studentId: { status, note } }
const submitted = ref(false)
const submitting = ref(false)
const sessionId = ref(null)

// 弹窗状态
const activeStudent = ref(null)
const tempNote = ref('')

// 提示
const copyTip = ref('')

// 计算属性
const students = computed(() => classStore.students)

// 9×6 = 54 个格子
const gridStudents = computed(() => {
  const arr = [...students.value]
  while (arr.length < 54) arr.push(null)
  return arr.slice(0, 54)
})

const presentCount = computed(() => Object.values(records.value).filter(r => r.status === 'present').length)
const absentCount = computed(() => Object.values(records.value).filter(r => r.status === 'absent').length)
const lateCount = computed(() => Object.values(records.value).filter(r => r.status === 'late').length)
const leaveCount = computed(() => Object.values(records.value).filter(r => r.status === 'leave').length)

// 当前活跃学生需要备注的状态
const currentNoteStatus = computed(() => {
  if (!activeStudent.value) return ''
  const r = records.value[activeStudent.value.id]
  if (r && (r.status === 'leave' || r.status === 'absent')) return r.status
  return ''
})

// 状态颜色映射
const statusColors = {
  present: 'bg-emerald-100 dark:bg-emerald-900/40 border-2 border-emerald-400 text-emerald-800 dark:text-emerald-300',
  absent: 'bg-red-100 dark:bg-red-900/40 border-2 border-red-400 text-red-800 dark:text-red-300',
  late: 'bg-amber-100 dark:bg-amber-900/40 border-2 border-amber-400 text-amber-800 dark:text-amber-300',
  leave: 'bg-blue-100 dark:bg-blue-900/40 border-2 border-blue-400 text-blue-800 dark:text-blue-300'
}
const defaultCellClass = 'bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-gray-300'

function getCellClass(studentId) {
  const r = records.value[studentId]
  return r ? statusColors[r.status] || defaultCellClass : defaultCellClass
}

function getStatusLabel(studentId) {
  const r = records.value[studentId]
  if (!r) return null
  const labels = { present: '已到', absent: '未到', late: '迟到', leave: '请假' }
  return labels[r.status] || ''
}

// 弹窗
function openPopover(student, event) {
  if (submitted.value) return
  activeStudent.value = student
  const existing = records.value[student.id]
  tempNote.value = existing?.note || ''
}

function closePopover() {
  activeStudent.value = null
  tempNote.value = ''
}

function getOptionClass(status) {
  if (!activeStudent.value) return 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-600'
  const current = records.value[activeStudent.value.id]?.status
  const isActive = current === status
  if (!isActive) return 'bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-600'
  const colors = {
    present: 'bg-emerald-500 text-white ring-2 ring-emerald-300',
    absent: 'bg-red-500 text-white ring-2 ring-red-300',
    late: 'bg-amber-500 text-white ring-2 ring-amber-300',
    leave: 'bg-blue-500 text-white ring-2 ring-blue-300'
  }
  return colors[status] || ''
}

function setStatus(status) {
  if (!activeStudent.value) return
  const note = (status === 'leave' || status === 'absent') ? tempNote.value : ''
  records.value = {
    ...records.value,
    [activeStudent.value.id]: {
      student_id: activeStudent.value.id,
      status,
      note
    }
  }
  // 已到/迟到直接关闭；未到/请假保留弹窗以便输入备注
  if (status !== 'leave' && status !== 'absent') {
    closePopover()
  }
}

function saveNote() {
  if (!activeStudent.value) return
  const r = records.value[activeStudent.value.id]
  if (r) {
    records.value = {
      ...records.value,
      [activeStudent.value.id]: { ...r, note: tempNote.value }
    }
  }
  closePopover()
}

// 全部已到
function markAllPresent() {
  if (submitted.value) return
  const newRecords = { ...records.value }
  students.value.forEach(s => {
    if (!newRecords[s.id] || newRecords[s.id].status !== 'absent' || newRecords[s.id].status !== 'leave' || newRecords[s.id].status !== 'late') {
      newRecords[s.id] = { student_id: s.id, status: 'present', note: '' }
    }
  })
  records.value = newRecords
}

// 提交考勤
async function submitAttendance() {
  if (submitting.value || submitted.value) return

  // 未标记的学生默认设为已到
  const allRecords = []
  students.value.forEach(s => {
    if (records.value[s.id]) {
      allRecords.push(records.value[s.id])
    } else {
      allRecords.push({ student_id: s.id, status: 'present', note: '' })
      records.value = {
        ...records.value,
        [s.id]: { student_id: s.id, status: 'present', note: '' }
      }
    }
  })

  submitting.value = true
  try {
    // 创建场次
    const session = await sessionStore.createSession({
      classId,
      location: location.value,
      subject: subject.value,
      course_time: courseTime.value,
      teacher_name: teacherName.value
    })
    sessionId.value = session.id

    // 提交记录
    await sessionStore.submitRecords(session.id, allRecords)

    // 结束场次
    await sessionStore.finishSession(session.id)

    submitted.value = true
  } catch (e) {
    alert(e.response?.data?.error || '提交失败')
  } finally {
    submitting.value = false
  }
}

// 复制考勤
async function copyAttendance() {
  // 计算各状态
  const absentList = students.value
    .filter(s => records.value[s.id]?.status === 'absent')
    .map(s => {
      const note = records.value[s.id]?.note
      return note ? `${s.name}（${note}）` : s.name
    })

  const leaveList = students.value
    .filter(s => records.value[s.id]?.status === 'leave')
    .map(s => {
      const note = records.value[s.id]?.note
      return note ? `${s.name}（${note}）` : s.name
    })

  const lateList = students.value
    .filter(s => records.value[s.id]?.status === 'late')
    .map(s => s.name)

  const cnAbsentList = absentList.join('、') || '0'
  const cnLeaveList = leaveList.join('、') || '0'
  const cnLateList = lateList.join('、') || '0'

  const text = `上课时间：${courseTime.value || '___'}
上课地点：${location.value || '___'}
专业：${subject.value || '___'}
班级：${classStore.currentClass?.name || '___'}
上课教师：${teacherName.value || '___'}
应到人数：${students.value.length}
实到人数：${presentCount.value}
请假：${cnLeaveList}
缺席：${cnAbsentList}
迟到：${cnLateList}`

  try {
    await navigator.clipboard.writeText(text)
    showTip('✅ 考勤信息已复制到剪贴板')
  } catch {
    // 降级方案
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    document.body.removeChild(textarea)
    showTip('✅ 考勤信息已复制到剪贴板')
  }
}

function showTip(msg) {
  copyTip.value = msg
  setTimeout(() => { copyTip.value = '' }, 2000)
}

// 选择当天课程
function selectCourse(course) {
  courseTime.value = course.course_time || ''
  location.value = course.location || ''
  subject.value = course.course_name || ''
  teacherName.value = course.teacher_name || authStore.user?.name || ''
  selectedScheduleId.value = course.id
  showCoursePicker.value = false
}

function goBack() {
  if (submitted.value) {
    router.push(`/classes/${classId}`)
  } else {
    const changed = Object.keys(records.value).length > 0
    if (changed) {
      if (confirm('您有未提交的考勤记录，确定退出吗？')) {
        router.push(`/classes/${classId}`)
      }
    } else {
      router.push(`/classes/${classId}`)
    }
  }
}

onMounted(async () => {
  try {
    await Promise.all([
      classStore.fetchClass(classId),
      classStore.fetchStudents(classId)
    ])

    // 自动匹配课表
    const match = await scheduleStore.matchSchedule(classId)
    if (match) {
      todayCourses.value = match.today_courses || []
      if (match.found) {
        courseTime.value = match.course_time || ''
        location.value = match.location || ''
        subject.value = match.subject || ''
        teacherName.value = match.teacher_name || authStore.user?.name || ''
        matchType.value = match.match_type || ''
        selectedScheduleId.value = match.schedule_id || null
      }
    }
  } catch (e) {
    console.error('加载失败:', e)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-active .card,
.modal-leave-active .card {
  transition: transform 0.2s ease, opacity 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .card {
  transform: scale(0.9) translateY(10px);
  opacity: 0;
}
.modal-leave-to .card {
  transform: scale(0.9) translateY(10px);
  opacity: 0;
}
</style>
