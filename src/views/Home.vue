<template>
  <div class="page-container">
    <!-- 简洁顶栏 -->
    <header class="safe-area-top">
      <div class="max-w-2xl mx-auto px-5 pt-6 pb-2">
        <p class="text-sm text-gray-400">{{ todayLabel }}</p>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white mt-0.5">{{ greeting }}，{{ authStore.displayName }}</h1>
      </div>
    </header>

    <main class="page-content max-w-2xl mx-auto px-5">
      <!-- 班级列表 -->
      <section class="mt-4">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-base font-bold text-gray-900 dark:text-white">我的班级</h2>
          <button v-if="authStore.isAdmin" @click="showAddModal = true"
            class="text-sm font-medium text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:opacity-80 transition-opacity">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            新建
          </button>
        </div>

        <!-- 加载 -->
        <div v-if="classLoading" class="space-y-3">
          <div v-for="i in 2" :key="i" class="h-20 rounded-2xl bg-gray-100 dark:bg-slate-800 animate-pulse"></div>
        </div>

        <!-- 空状态 -->
        <div v-else-if="classStore.classes.length === 0" class="text-center py-16">
          <div class="w-16 h-16 bg-gray-100 dark:bg-slate-800 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <svg class="w-8 h-8 text-gray-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
          <p class="text-sm text-gray-500 font-medium">{{ authStore.isAdmin ? '还没有班级，点击右上角创建' : '暂无可用班级' }}</p>
        </div>

        <!-- 班级卡片 -->
        <div v-else class="space-y-3">
          <div v-for="cls in classStore.classes" :key="cls.id"
            class="class-card"
            :style="{ '--accent': getClassAccent(cls.id) }">
            <div class="flex items-center gap-4">
              <div class="class-avatar">{{ cls.name.charAt(0) }}</div>
              <div class="flex-1 min-w-0">
                <h3 class="text-base font-semibold text-gray-900 dark:text-white truncate">{{ cls.name }}</h3>
                <p class="text-xs text-gray-400 mt-0.5">{{ cls.student_count || 0 }} 名学生</p>
              </div>
              <button v-if="authStore.canAttendance" @click="router.push(`/classes/${cls.id}/attend`)"
                class="attend-btn">
                点名
              </button>
              <button v-else @click="noPermission('点名')"
                class="attend-btn opacity-50 cursor-not-allowed">
                点名
              </button>
            </div>
            <!-- 管理员操作 -->
            <div v-if="authStore.isAdmin" class="flex items-center gap-3 mt-3 pt-3 border-t border-gray-100 dark:border-slate-700/50">
              <button @click="router.push(`/classes/${cls.id}`)" class="text-xs text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                查看详情
              </button>
              <button @click="editClass(cls)" class="text-xs text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                编辑
              </button>
              <button @click="confirmDelete(cls)" class="text-xs text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors">
                删除
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 收手机值班 -->
      <section v-if="authStore.canPhoneDuty" class="mt-8">
        <h2 class="text-base font-bold text-gray-900 dark:text-white mb-3">收手机值班</h2>
        <PhoneDuty />
      </section>

      <!-- 收手机无权限提示 -->
      <section v-else class="mt-8">
        <h2 class="text-base font-bold text-gray-900 dark:text-white mb-3">收手机值班</h2>
        <div class="card p-8 text-center">
          <p class="text-gray-400 text-sm">暂无权访问</p>
        </div>
      </section>

      <!-- 最近点名 -->
      <section v-if="authStore.canViewData" class="mt-8 pb-6">
        <div class="flex items-center justify-between mb-3">
          <h2 class="text-base font-bold text-gray-900 dark:text-white">最近点名</h2>
          <button v-if="recentSessions.length" @click="router.push('/records')"
            class="text-xs font-medium text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            查看全部
          </button>
        </div>

        <div v-if="loading" class="space-y-2">
          <div v-for="i in 3" :key="i" class="h-12 rounded-xl bg-gray-100 dark:bg-slate-800 animate-pulse"></div>
        </div>

        <div v-else-if="recentSessions.length === 0" class="text-center py-8">
          <p class="text-sm text-gray-400">暂无点名记录</p>
        </div>

        <div v-else class="space-y-2">
          <div v-for="session in recentSessions" :key="session.id"
            @click="router.push(`/records/${session.id}`)"
            class="record-row">
            <div class="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
              :class="getSessionRateClass(session)">
              {{ getRate(session) }}
            </div>
            <div class="flex-1 min-w-0 ml-3">
              <p class="text-sm font-medium text-gray-900 dark:text-white truncate">{{ session.class_name }}</p>
              <p class="text-xs text-gray-400 truncate">
                <span v-if="session.subject">{{ session.subject }}</span>
                <span v-if="session.subject && session.teacher_name"> · </span>
                <span v-if="session.teacher_name">{{ session.teacher_name }}</span>
              </p>
            </div>
            <div class="text-right flex-shrink-0">
              <p class="text-xs text-gray-400">{{ formatShortDate(session.date) }}</p>
              <p class="text-xs text-gray-400">{{ session.present_count }}/{{ session.total_count }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 查看数据无权限提示 -->
      <section v-else class="mt-8 pb-6">
        <h2 class="text-base font-bold text-gray-900 dark:text-white mb-3">最近点名</h2>
        <div class="card p-8 text-center">
          <p class="text-gray-400 text-sm">暂无权访问</p>
        </div>
      </section>
    </main>

    <!-- 添加/编辑班级弹窗 -->
    <Transition name="fade">
      <div v-if="showAddModal && authStore.isAdmin" class="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 px-4 pb-safe-bottom">
        <div class="card w-full max-w-sm rounded-b-none sm:rounded-2xl p-6 animate-slide-up">
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">
              {{ editingClass ? '编辑班级' : '新建班级' }}
            </h2>
            <button @click="closeModal" class="p-1.5 -mr-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form @submit.prevent="saveClass" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">班级名称</label>
              <input v-model="classForm.name" type="text" class="input" placeholder="如：高一(1)班" required />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">描述（可选）</label>
              <input v-model="classForm.description" type="text" class="input" placeholder="班级描述或备注" />
            </div>

            <p v-if="saveError" class="text-red-500 text-sm">{{ saveError }}</p>

            <div class="flex gap-3 pt-2">
              <button type="button" @click="closeModal" class="btn btn-secondary flex-1">取消</button>
              <button type="submit" class="btn btn-primary flex-1" :disabled="saving">
                {{ saving ? '保存中...' : '保存' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>

    <!-- 删除确认弹窗 -->
    <Transition name="fade">
      <div v-if="showDeleteModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
        <div class="card w-full max-w-sm p-6 animate-pop">
          <div class="text-center mb-5">
            <div class="w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-full mx-auto mb-3 flex items-center justify-center">
              <svg class="w-7 h-7 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-1.5">确认删除</h2>
            <p class="text-sm text-gray-500">确定要删除「{{ deletingClass?.name }}」吗？</p>
            <p class="text-xs text-red-500 mt-1">此操作会删除班级下的所有学生数据，无法恢复</p>
          </div>
          <div class="flex gap-3">
            <button @click="showDeleteModal = false" class="btn btn-secondary flex-1">取消</button>
            <button @click="deleteClass" class="btn btn-danger flex-1">确认删除</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useClassStore } from '@/stores/class'
import { useSessionStore } from '@/stores/session'
import PhoneDuty from '@/components/PhoneDuty.vue'

const router = useRouter()
const authStore = useAuthStore()
const classStore = useClassStore()
const sessionStore = useSessionStore()

const classLoading = ref(true)
const loading = ref(true)
const showAddModal = ref(false)
const showDeleteModal = ref(false)
const editingClass = ref(null)
const deletingClass = ref(null)
const saveError = ref('')
const saving = ref(false)
const classForm = ref({ name: '', description: '' })

// 问候语
const greeting = computed(() => {
  const h = new Date().getHours()
  if (h < 6) return '凌晨好'
  if (h < 12) return '上午好'
  if (h < 14) return '中午好'
  if (h < 18) return '下午好'
  return '晚上好'
})

// 今天日期
const todayLabel = computed(() => {
  const d = new Date()
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${d.getMonth() + 1}月${d.getDate()}日 ${weekdays[d.getDay()]}`
})

// 最近点名
const recentSessions = computed(() => {
  const list = Array.isArray(sessionStore.sessions) ? sessionStore.sessions : []
  return list.slice(0, 5)
})

// 班级颜色
const accentColors = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4']
function getClassAccent(id) {
  return accentColors[(id - 1) % accentColors.length]
}

function getRate(session) {
  if (!session.total_count) return 0
  return Math.round((session.present_count / session.total_count) * 100)
}

function getSessionRateClass(session) {
  const rate = getRate(session)
  if (rate >= 90) return 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400'
  if (rate >= 70) return 'bg-amber-50 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
  return 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'
}

function formatShortDate(dateStr) {
  if (!dateStr) return ''
  const today = new Date().toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
  if (dateStr === today) return '今天'
  if (dateStr === yesterday) return '昨天'
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}/${d.getDate()}`
}

function editClass(cls) {
  editingClass.value = cls
  classForm.value = { name: cls.name, description: cls.description || '' }
  showAddModal.value = true
}

function confirmDelete(cls) {
  deletingClass.value = cls
  showDeleteModal.value = true
}

async function saveClass() {
  saveError.value = ''
  saving.value = true
  try {
    if (editingClass.value) {
      await classStore.updateClass(editingClass.value.id, classForm.value.name, classForm.value.description)
    } else {
      await classStore.createClass(classForm.value.name, classForm.value.description)
    }
    closeModal()
  } catch (e) {
    saveError.value = e.response?.data?.error || '保存失败'
  } finally {
    saving.value = false
  }
}

async function deleteClass() {
  try {
    await classStore.deleteClass(deletingClass.value.id)
    showDeleteModal.value = false
    deletingClass.value = null
  } catch (e) {
    alert(e.response?.data?.error || '删除失败')
  }
}

function closeModal() {
  showAddModal.value = false
  editingClass.value = null
  classForm.value = { name: '', description: '' }
  saveError.value = ''
}

function noPermission(name) {
  alert(`暂无权访问${name}功能`)
}

onMounted(async () => {
  await Promise.all([
    classStore.fetchClasses(),
    sessionStore.fetchSessions()
  ])
  classLoading.value = false
  loading.value = false
})
</script>

<style scoped>
/* 班级卡片 */
.class-card {
  background: white;
  border: 1px solid #F3F4F6;
  border-radius: 16px;
  padding: 16px 18px;
  transition: all 0.2s;
}
.dark .class-card {
  background: #1E293B;
  border-color: #334155;
}
.class-card:hover {
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
}
.dark .class-card:hover {
  box-shadow: 0 2px 12px rgba(0,0,0,0.2);
}

/* 班级头像 */
.class-avatar {
  width: 44px;
  height: 44px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  flex-shrink: 0;
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  color: var(--accent);
}

/* 点名按钮 */
.attend-btn {
  padding: 8px 20px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.15s;
  background: var(--accent);
  color: white;
  flex-shrink: 0;
}
.attend-btn:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}
.attend-btn:active {
  transform: scale(0.96);
}

/* 记录行 */
.record-row {
  display: flex;
  align-items: center;
  padding: 10px 14px;
  background: white;
  border: 1px solid #F3F4F6;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.15s;
}
.dark .record-row {
  background: #1E293B;
  border-color: #334155;
}
.record-row:hover {
  box-shadow: 0 1px 6px rgba(0,0,0,0.05);
}
.dark .record-row:hover {
  box-shadow: 0 1px 6px rgba(0,0,0,0.15);
}
.record-row:active {
  transform: scale(0.99);
}
</style>
