<template>
  <div class="page-container">
    <!-- 顶部导航 -->
    <header class="page-header safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-4">
        <div class="flex items-center gap-3">
          <button @click="router.push('/')" class="p-2 -ml-2 text-gray-600 dark:text-gray-300">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div class="flex-1 min-w-0">
            <h1 class="text-lg font-bold text-gray-900 dark:text-white truncate">
              {{ classStore.currentClass?.name || '班级详情' }}
            </h1>
            <div class="flex items-center gap-2">
              <p class="text-sm text-gray-500">{{ classStore.students.length }} 名学生</p>
              <span v-if="authStore.isMonitor" class="px-1.5 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 text-xs rounded">
                {{ authStore.roleText }}
              </span>
            </div>
          </div>
          <button @click="router.push(`/classes/${id}/attend`)" class="btn btn-primary h-10 px-4 text-sm font-semibold flex items-center gap-1.5">
            开始点名
          </button>
        </div>
      </div>
    </header>

    <main class="page-content">
      <!-- 班委提示 -->
      <div v-if="authStore.isMonitor" class="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-4 mb-6">
        <div class="flex items-start gap-3">
          <div class="w-8 h-8 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center flex-shrink-0">
            <svg class="w-4 h-4 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div class="text-sm">
            <p class="text-purple-800 dark:text-purple-300 font-medium">
              您是 {{ authStore.roleText }}，可以进行点名操作
            </p>
            <p class="text-purple-600 dark:text-purple-400 text-xs mt-1">
              管理班级/学生请联系管理员（教师）
            </p>
          </div>
        </div>
      </div>

      <!-- 统计卡片 -->
      <div :class="['grid gap-3 mb-6', authStore.isAdmin ? 'grid-cols-3' : 'grid-cols-2']">
        <div class="card p-4 text-center">
          <div class="text-2xl font-bold text-primary-600">{{ classStore.students.length }}</div>
          <div class="text-xs text-gray-500 mt-1">总人数</div>
        </div>
        <button @click="router.push(`/stats/${id}`)" class="card p-4 text-center card-hover">
          <div class="text-2xl font-bold text-purple-600">📊</div>
          <div class="text-xs text-gray-500 mt-1">统计分析</div>
        </button>
        <button v-if="authStore.isAdmin" @click="showImportModal = true" class="card p-4 text-center card-hover">
          <div class="text-2xl font-bold text-orange-600">📥</div>
          <div class="text-xs text-gray-500 mt-1">批量导入</div>
        </button>
      </div>

      <!-- 搜索框 -->
      <div class="relative mb-4">
        <span class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
        <input
          v-model="searchQuery"
          type="text"
          class="input pl-11"
          placeholder="搜索学生姓名或学号..."
        />
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="space-y-2">
        <div v-for="i in 5" :key="i" class="card p-4 animate-pulse">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 bg-gray-200 dark:bg-slate-700 rounded-full"></div>
            <div class="flex-1">
              <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/3"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 学生列表 -->
      <div v-else-if="filteredStudents.length === 0" class="card p-12 text-center">
        <div class="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-full mx-auto mb-4 flex items-center justify-center">
          <span class="text-3xl">{{ searchQuery ? '🔍' : '👨‍🎓' }}</span>
        </div>
        <p class="text-gray-500 mb-4">
          {{ searchQuery ? '没有找到匹配的学生' : '还没有添加学生' }}
        </p>
        <button v-if="authStore.isAdmin" @click="showAddModal = true" class="btn btn-primary">
          {{ searchQuery ? '添加新学生' : '添加第一个学生' }}
        </button>
        <p v-else class="text-gray-400 text-sm">请联系管理员添加学生</p>
      </div>

      <!-- 学生列表 -->
      <div v-else class="card overflow-hidden">
        <div
          v-for="(student, index) in filteredStudents"
          :key="student.id"
          class="list-item"
        >
          <!-- 序号 -->
          <div class="w-8 h-8 rounded-full bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-semibold text-sm flex-shrink-0">
            {{ index + 1 }}
          </div>
          
          <!-- 学生信息 -->
          <div class="flex-1 min-w-0">
            <div class="font-medium text-gray-900 dark:text-white">{{ student.name }}</div>
            <div class="text-sm text-gray-500">{{ student.student_no || '暂无学号' }}</div>
          </div>
          
          <!-- 操作按钮（仅管理员可见） -->
          <div v-if="authStore.isAdmin" class="flex items-center gap-1">
            <button 
              @click="editStudent(student)" 
              class="p-2 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button 
              @click="confirmDeleteStudent(student)" 
              class="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- 添加学生按钮（仅管理员） -->
      <button
        v-if="authStore.isAdmin"
        @click="showAddModal = true"
        class="fixed bottom-6 right-6 w-14 h-14 bg-primary-600 text-white rounded-full shadow-lg shadow-primary-500/30 flex items-center justify-center hover:bg-primary-700 active:scale-95 transition-all z-10"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </main>

    <!-- 添加/编辑学生弹窗 -->
    <Transition name="fade">
      <div v-if="showAddModal" class="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 px-4 pb-safe-bottom">
        <div class="card w-full max-w-sm rounded-b-none sm:rounded-2xl p-6 animate-slide-up">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-bold text-gray-900 dark:text-white">
              {{ editingStudent ? '编辑学生' : '添加学生' }}
            </h2>
            <button @click="closeModal" class="p-2 -mr-2 text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form @submit.prevent="saveStudent" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">姓名</label>
              <input 
                v-model="studentForm.name" 
                type="text" 
                class="input" 
                placeholder="请输入学生姓名" 
                required 
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">学号（可选）</label>
              <input 
                v-model="studentForm.student_no" 
                type="text" 
                class="input" 
                placeholder="请输入学号" 
              />
            </div>

            <p v-if="saveError" class="text-red-500 text-sm">{{ saveError }}</p>

            <div class="flex gap-3 pt-4">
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
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-bold text-gray-900 dark:text-white">批量导入学生</h2>
            <button @click="showImportModal = false" class="p-2 -mr-2 text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <p class="text-sm text-gray-500 mb-4">
            每行一个学生姓名，导入后将按顺序排列<br/>
            <span class="text-gray-400">示例：张三\n李四\n王五</span>
          </p>
          
          <textarea
            v-model="importText"
            class="input h-48 resize-none"
            placeholder="张三
李四
王五
..."
          ></textarea>
          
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
          <div class="text-center mb-6">
            <div class="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full mx-auto mb-4 flex items-center justify-center">
              <span class="text-3xl">⚠️</span>
            </div>
            <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-2">确认删除</h2>
            <p class="text-gray-500">
              确定要删除学生「{{ deletingStudent?.name }}」吗？
            </p>
          </div>
          <div class="flex gap-3">
            <button @click="showDeleteModal = false" class="btn btn-secondary flex-1">取消</button>
            <button @click="deleteStudent" class="btn btn-danger flex-1">确认删除</button>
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
