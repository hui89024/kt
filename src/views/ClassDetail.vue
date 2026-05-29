<template>
  <div class="page-container">
    <!-- 顶部 -->
    <header class="safe-area-top">
      <div class="max-w-2xl mx-auto px-5 pt-4 pb-2">
        <div class="flex items-center gap-3">
          <button @click="router.push('/')" class="p-1.5 -ml-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div class="flex-1 min-w-0">
            <h1 class="text-xl font-bold text-gray-900 dark:text-white truncate">
              {{ classStore.currentClass?.name || '班级名单' }}
            </h1>
          </div>
          <button @click="router.push(`/classes/${id}/attend`)"
            class="attend-fab">
            点名
          </button>
        </div>
        <!-- 操作栏 -->
        <div class="flex items-center gap-4 mt-3 text-sm">
          <span class="text-gray-400">{{ classStore.students.length }} 人</span>
          <button @click="router.push(`/stats/${id}`)" class="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            统计
          </button>
          <button v-if="authStore.isAdmin" @click="showImportModal = true" class="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            导入
          </button>
          <button v-if="authStore.isAdmin" @click="showAddModal = true" class="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            添加
          </button>
        </div>
      </div>
    </header>

    <main class="page-content max-w-2xl mx-auto px-5">
      <!-- 搜索 -->
      <div class="mt-4 mb-4">
        <div class="relative">
          <svg class="w-4 h-4 text-gray-300 absolute left-3.5 top-1/2 -translate-y-1/2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input v-model="searchQuery" type="text"
            class="w-full h-10 pl-10 pr-4 text-sm rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/50 outline-none transition-all"
            placeholder="搜索姓名或学号" />
        </div>
      </div>

      <!-- 加载 -->
      <div v-if="loading" class="space-y-2">
        <div v-for="i in 6" :key="i" class="h-12 rounded-xl bg-gray-50 dark:bg-slate-800 animate-pulse"></div>
      </div>

      <!-- 空状态 -->
      <div v-else-if="filteredStudents.length === 0" class="text-center py-16">
        <div class="w-14 h-14 bg-gray-100 dark:bg-slate-800 rounded-2xl mx-auto mb-4 flex items-center justify-center">
          <svg class="w-7 h-7 text-gray-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <p class="text-sm text-gray-500 font-medium">{{ searchQuery ? '没有匹配结果' : '还没有学生' }}</p>
        <button v-if="authStore.isAdmin && !searchQuery" @click="showImportModal = true"
          class="mt-3 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:opacity-80 transition-opacity">
          批量导入学生
        </button>
      </div>

      <!-- 学生名单 -->
      <div v-else>
        <div v-for="(student, index) in filteredStudents" :key="student.id"
          class="student-row group">
          <div class="student-avatar" :style="{ '--accent': getAvatarColor(index) }">
            {{ student.name.charAt(0) }}
          </div>
          <div class="flex-1 min-w-0 ml-3">
            <p class="text-sm font-medium text-gray-900 dark:text-white">{{ student.name }}</p>
            <p v-if="student.student_no" class="text-xs text-gray-400">{{ student.student_no }}</p>
          </div>
          <!-- 管理员操作 -->
          <div v-if="authStore.isAdmin" class="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button @click="editStudent(student)"
              class="p-1.5 rounded-lg text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button @click="confirmDeleteStudent(student)"
              class="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </main>

    <!-- 添加/编辑学生弹窗 -->
    <Transition name="fade">
      <div v-if="showAddModal" class="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 px-4 pb-safe-bottom">
        <div class="card w-full max-w-sm rounded-b-none sm:rounded-2xl p-6 animate-slide-up">
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">
              {{ editingStudent ? '编辑学生' : '添加学生' }}
            </h2>
            <button @click="closeModal" class="p-1.5 -mr-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form @submit.prevent="saveStudent" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">姓名</label>
              <input v-model="studentForm.name" type="text" class="input" placeholder="学生姓名" required />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">学号（可选）</label>
              <input v-model="studentForm.student_no" type="text" class="input" placeholder="学号" />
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

    <!-- 批量导入弹窗 -->
    <Transition name="fade">
      <div v-if="showImportModal" class="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 px-4 pb-safe-bottom">
        <div class="card w-full max-w-lg rounded-b-none sm:rounded-2xl p-6 animate-slide-up">
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">批量导入</h2>
            <button @click="showImportModal = false" class="p-1.5 -mr-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <p class="text-sm text-gray-400 mb-3">每行一个姓名，按顺序排列</p>
          
          <textarea v-model="importText"
            class="input h-48 resize-none font-mono text-sm"
            placeholder="张三&#10;李四&#10;王五"></textarea>
          
          <p v-if="importError" class="text-red-500 text-sm mt-2">{{ importError }}</p>

          <div class="flex gap-3 pt-4">
            <button type="button" @click="showImportModal = false" class="btn btn-secondary flex-1">取消</button>
            <button @click="handleImport" class="btn btn-primary flex-1" :disabled="importing">
              {{ importing ? '导入中...' : '确认导入' }}
            </button>
          </div>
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
            <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-1">确认删除</h2>
            <p class="text-sm text-gray-500">删除「{{ deletingStudent?.name }}」？</p>
          </div>
          <div class="flex gap-3">
            <button @click="showDeleteModal = false" class="btn btn-secondary flex-1">取消</button>
            <button @click="deleteStudent" class="btn btn-danger flex-1">删除</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useClassStore } from '@/stores/class'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const classStore = useClassStore()

const id = route.params.id
const loading = ref(true)
const searchQuery = ref('')
const showAddModal = ref(false)
const showImportModal = ref(false)
const showDeleteModal = ref(false)
const editingStudent = ref(null)
const deletingStudent = ref(null)
const saveError = ref('')
const saving = ref(false)
const importError = ref('')
const importing = ref(false)

const studentForm = ref({ name: '', student_no: '' })
const importText = ref('')

// 头像颜色
const avatarColors = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899', '#14B8A6']
function getAvatarColor(index) {
  return avatarColors[index % avatarColors.length]
}

const filteredStudents = computed(() => {
  if (!searchQuery.value) return classStore.students
  const q = searchQuery.value.toLowerCase()
  return classStore.students.filter(s =>
    s.name.toLowerCase().includes(q) ||
    (s.student_no && s.student_no.toLowerCase().includes(q))
  )
})

onMounted(async () => {
  await Promise.all([
    classStore.fetchClass(id),
    classStore.fetchStudents(id)
  ])
  loading.value = false
})

function editStudent(student) {
  editingStudent.value = student
  studentForm.value = { name: student.name, student_no: student.student_no || '' }
  showAddModal.value = true
}

function closeModal() {
  showAddModal.value = false
  editingStudent.value = null
  studentForm.value = { name: '', student_no: '' }
  saveError.value = ''
}

async function saveStudent() {
  saveError.value = ''
  saving.value = true
  try {
    if (editingStudent.value) {
      await classStore.updateStudent(editingStudent.value.id, studentForm.value.name, studentForm.value.student_no)
    } else {
      await classStore.addStudent(id, studentForm.value.name, studentForm.value.student_no)
    }
    closeModal()
  } catch (e) {
    saveError.value = e.response?.data?.error || '保存失败'
  } finally {
    saving.value = false
  }
}

async function handleImport() {
  const names = importText.value.split('\n').map(n => n.trim()).filter(n => n)
  if (names.length === 0) {
    importError.value = '请输入至少一个学生姓名'
    return
  }
  importError.value = ''
  importing.value = true
  try {
    await classStore.batchImportStudents(id, names)
    showImportModal.value = false
    importText.value = ''
  } catch (e) {
    importError.value = e.response?.data?.error || '导入失败'
  } finally {
    importing.value = false
  }
}

function confirmDeleteStudent(student) {
  deletingStudent.value = student
  showDeleteModal.value = true
}

async function deleteStudent() {
  try {
    await classStore.deleteStudent(deletingStudent.value.id)
    showDeleteModal.value = false
    deletingStudent.value = null
  } catch (e) {
    alert(e.response?.data?.error || '删除失败')
  }
}
</script>

<style scoped>
/* 点名按钮 */
.attend-fab {
  padding: 7px 22px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  border: none;
  cursor: pointer;
  background: #6366F1;
  color: white;
  transition: all 0.15s;
  flex-shrink: 0;
}
.attend-fab:hover {
  opacity: 0.9;
  transform: translateY(-1px);
}
.attend-fab:active {
  transform: scale(0.96);
}

/* 学生行 */
.student-row {
  display: flex;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F5F5F5;
  transition: background 0.15s;
}
.dark .student-row {
  border-bottom-color: #1E293B;
}
.student-row:last-child {
  border-bottom: none;
}

/* 学生头像 */
.student-avatar {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
  flex-shrink: 0;
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  color: var(--accent);
}
</style>
