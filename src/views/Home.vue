<template>
  <div class="page-container">
    <!-- 顶部导航 -->
    <header class="page-header safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-4">
        <div class="flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <h1 class="text-xl font-bold text-gray-900 dark:text-white">
                👋 你好，{{ authStore.displayName }}
              </h1>
              <span v-if="authStore.isMonitor" class="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 text-xs font-medium rounded-full">
                {{ authStore.roleText }}
              </span>
              <span v-else class="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-medium rounded-full">
                {{ authStore.roleText }}
              </span>
            </div>
            <p class="text-sm text-gray-500 mt-0.5">
              {{ authStore.isAdmin ? '欢迎使用课堂点名系统' : '选择一个班级开始点名' }}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <button 
              @click="router.push('/records')" 
              class="p-3 rounded-xl bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
              title="历史记录"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>
            <button 
              v-if="authStore.isAdmin"
              @click="router.push('/schedules')" 
              class="p-3 rounded-xl bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
              title="课表管理"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
            <button 
              @click="router.push('/settings')" 
              class="p-3 rounded-xl bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
              title="设置"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- 管理员提示（班委视角） -->
    <div v-if="authStore.isMonitor && !classStore.classes.length" class="max-w-4xl mx-auto px-4 pt-4">
      <div class="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl p-4">
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 bg-purple-100 dark:bg-purple-900/50 rounded-full flex items-center justify-center flex-shrink-0">
            <svg class="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 class="font-medium text-purple-900 dark:text-purple-300">您是 {{ authStore.roleText }} 身份</h3>
            <p class="text-sm text-purple-700 dark:text-purple-400 mt-1">
              您的权限：查看班级、进行点名操作<br/>
              如需管理班级/学生，请联系管理员（教师）协助。
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- 收手机值班 -->
    <section class="max-w-4xl mx-auto px-4 pt-2 pb-0">
      <PhoneDuty />
    </section>

    <!-- 班级列表 -->
    <main class="page-content">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
          {{ authStore.isAdmin ? '我的班级' : '可用班级' }}
        </h2>
        <span class="text-sm text-gray-500">{{ classStore.classes.length }} 个班级</span>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="space-y-4">
        <div v-for="i in 3" :key="i" class="card p-4 animate-pulse">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-gray-200 dark:bg-slate-700 rounded-xl"></div>
            <div class="flex-1">
              <div class="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/2 mb-2"></div>
              <div class="h-3 bg-gray-200 dark:bg-slate-700 rounded w-1/3"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else-if="classStore.classes.length === 0" class="card p-12 text-center">
        <div class="w-20 h-20 bg-primary-50 dark:bg-primary-900/30 rounded-full mx-auto mb-6 flex items-center justify-center">
          <span class="text-4xl">📚</span>
        </div>
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          {{ authStore.isAdmin ? '还没有创建班级' : '暂无可用班级' }}
        </h3>
        <p class="text-gray-500 mb-6">
          {{ authStore.isAdmin ? '创建您的第一个班级，开始使用点名功能' : '请联系管理员创建班级' }}
        </p>
        <button 
          v-if="authStore.isAdmin" 
          @click="showAddModal = true" 
          class="btn btn-primary"
        >
          <span class="flex items-center gap-2">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            新建班级
          </span>
        </button>
      </div>

      <!-- 班级列表 -->
      <div v-else class="space-y-3">
        <div
          v-for="cls in classStore.classes"
          :key="cls.id"
          class="card card-hover p-4 cursor-pointer"
          @click="router.push(`/classes/${cls.id}`)"
        >
          <div class="flex items-center gap-4">
            <!-- 班级图标 -->
            <div class="w-12 h-12 bg-primary-50 dark:bg-primary-900/30 rounded-xl flex items-center justify-center flex-shrink-0">
              <span class="text-2xl">📚</span>
            </div>
            
            <!-- 班级信息 -->
            <div class="flex-1 min-w-0">
              <h3 class="font-semibold text-gray-900 dark:text-white truncate">{{ cls.name }}</h3>
              <p class="text-sm text-gray-500 mt-0.5">{{ cls.description || '暂无描述' }}</p>
              <div class="flex items-center gap-3 mt-2">
                <span class="badge badge-present">{{ cls.student_count }} 名学生</span>
                <span v-if="cls.record_count" class="text-xs text-gray-400">已点名 {{ cls.record_count }} 次</span>
              </div>
            </div>
            
            <!-- 操作按钮（仅管理员可见） -->
            <div v-if="authStore.isAdmin" class="flex items-center gap-1" @click.stop>
              <button 
                @click="editClass(cls)" 
                class="p-2.5 rounded-lg text-gray-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/30 transition-colors"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button 
                @click="confirmDelete(cls)" 
                class="p-2.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- 添加班级卡片（仅管理员） -->
        <button
          v-if="authStore.isAdmin"
          @click="showAddModal = true"
          class="card w-full p-4 border-dashed border-2 border-gray-300 dark:border-slate-600 cursor-pointer hover:border-primary-400 transition-colors"
        >
          <div class="flex items-center justify-center gap-3 text-gray-500 dark:text-gray-400">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            <span class="font-medium">新建班级</span>
          </div>
        </button>
      </div>
    </main>

    <!-- 添加/编辑班级弹窗（仅管理员） -->
    <Transition name="fade">
      <div v-if="showAddModal && authStore.isAdmin" class="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 px-4 pb-safe-bottom">
        <div class="card w-full max-w-sm rounded-b-none sm:rounded-2xl p-6 animate-slide-up">
          <div class="flex items-center justify-between mb-6">
            <h2 class="text-xl font-bold text-gray-900 dark:text-white">
              {{ editingClass ? '编辑班级' : '新建班级' }}
            </h2>
            <button @click="closeModal" class="p-2 -mr-2 text-gray-400 hover:text-gray-600">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form @submit.prevent="saveClass" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">班级名称</label>
              <input 
                v-model="classForm.name" 
                type="text" 
                class="input" 
                placeholder="如：高一(1)班"
                required 
              />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">描述（可选）</label>
              <input 
                v-model="classForm.description" 
                type="text" 
                class="input" 
                placeholder="班级描述或备注" 
              />
            </div>

            <p v-if="saveError" class="text-red-500 text-sm">{{ saveError }}</p>

            <div class="flex gap-3 pt-4">
              <button type="button" @click="closeModal" class="btn btn-secondary flex-1">
                取消
              </button>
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
          <div class="text-center mb-6">
            <div class="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full mx-auto mb-4 flex items-center justify-center">
              <span class="text-3xl">⚠️</span>
            </div>
            <h2 class="text-xl font-bold text-gray-900 dark:text-white mb-2">确认删除</h2>
            <p class="text-gray-500">
              确定要删除班级「{{ deletingClass?.name }}」吗？<br/>
              <span class="text-red-500 text-sm">此操作会同时删除班级下的所有学生数据，无法恢复！</span>
            </p>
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
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useClassStore } from '@/stores/class'
import PhoneDuty from '@/components/PhoneDuty.vue'

const router = useRouter()
const authStore = useAuthStore()
const classStore = useClassStore()

const loading = ref(true)
const showAddModal = ref(false)
const showDeleteModal = ref(false)
const editingClass = ref(null)
const deletingClass = ref(null)
const saveError = ref('')
const saving = ref(false)

const classForm = ref({ name: '', description: '' })

onMounted(async () => {
  await classStore.fetchClasses()
  loading.value = false
})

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
</script>
