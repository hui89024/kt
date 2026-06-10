<template>
  <div class="page-container">
    <!-- 顶部 -->
    <header class="safe-area-top">
      <div class="max-w-2xl mx-auto px-5 pt-4 pb-2">
        <div class="flex items-center gap-3">
          <button @click="router.push('/settings')" class="p-1.5 -ml-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 class="text-xl font-bold text-gray-900 dark:text-white">用户管理</h1>
          <div class="flex-1"></div>
          <button @click="openAddModal"
            class="text-sm font-medium text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:opacity-80 transition-opacity">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            添加
          </button>
        </div>
      </div>
    </header>

    <main class="page-content max-w-2xl mx-auto px-5">
      <!-- 加载 -->
      <div v-if="loading" class="space-y-3 mt-4">
        <div v-for="i in 3" :key="i" class="h-20 rounded-2xl bg-gray-50 dark:bg-slate-800 animate-pulse"></div>
      </div>

      <!-- 用户列表 -->
      <div v-else class="space-y-3 mt-4">
        <div v-for="user in users" :key="user.id" class="user-card">
          <div class="flex items-center gap-3">
            <!-- 头像 -->
            <div class="user-avatar" :style="{ background: getRoleBg(user.role) }">
              <span class="text-sm font-bold" :style="{ color: getRoleColor(user.role) }">{{ user.name.charAt(0) }}</span>
            </div>
            <!-- 信息 -->
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <h3 class="text-sm font-semibold text-gray-900 dark:text-white truncate">{{ user.name }}</h3>
                <span class="role-tag" :class="user.role === 'admin' ? 'tag-admin' : 'tag-monitor'">
                  {{ user.role === 'admin' ? '管理员' : (user.customRoleName || '班委') }}
                </span>
                <span v-if="user.id === authStore.user?.id" class="self-tag">本人</span>
              </div>
              <p class="text-xs text-gray-400 mt-0.5">@{{ user.username }}</p>
              <!-- 关联班级 -->
              <div class="flex flex-wrap gap-1.5 mt-2" v-if="user.classes && user.classes.length">
                <span v-for="cls in user.classes" :key="cls.id" class="class-chip">{{ cls.name }}</span>
              </div>
              <p v-else class="text-xs text-gray-300 dark:text-slate-600 mt-1.5">未分配班级</p>
              <!-- 权限标签 -->
              <div v-if="user.role === 'monitor'" class="flex flex-wrap gap-1.5 mt-1.5">
                <span class="perm-chip" :class="user.permissions?.attendance ? 'perm-on' : 'perm-off'">点名</span>
                <span class="perm-chip" :class="user.permissions?.phoneDuty ? 'perm-on' : 'perm-off'">收手机</span>
                <span class="perm-chip" :class="user.permissions?.viewData ? 'perm-on' : 'perm-off'">查看数据</span>
              </div>
            </div>
            <!-- 操作 -->
            <div v-if="user.id !== authStore.user?.id" class="flex items-center gap-1">
              <button @click="openClassModal(user)" class="p-2 rounded-lg text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors" title="分配班级">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              </button>
              <button @click="openEditModal(user)" class="p-2 rounded-lg text-gray-300 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-colors" title="编辑">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button @click="confirmDelete(user)" class="p-2 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors" title="删除">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="!loading && users.length === 0" class="text-center py-16">
        <p class="text-sm text-gray-400">暂无用户</p>
      </div>
    </main>

    <!-- 添加/编辑用户弹窗 -->
    <Transition name="fade">
      <div v-if="showUserModal" class="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 px-4 pb-safe-bottom">
        <div class="card w-full max-w-sm rounded-b-none sm:rounded-2xl p-6 animate-slide-up">
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">{{ editingUser ? '编辑用户' : '添加用户' }}</h2>
            <button @click="showUserModal = false" class="p-1.5 -mr-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form @submit.prevent="saveUser" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">姓名</label>
              <input v-model="userForm.name" type="text" class="input" placeholder="姓名" required />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">用户名</label>
              <input v-model="userForm.username" type="text" class="input" placeholder="用户名" :disabled="!!editingUser" :required="!editingUser" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                密码 <span v-if="!editingUser" class="text-red-500">*</span>
                <span v-else class="text-gray-400 text-xs">(留空不修改)</span>
              </label>
              <input v-model="userForm.password" type="password" class="input" :placeholder="editingUser ? '留空则不修改' : '至少6位'" :required="!editingUser" minlength="6" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">角色</label>
              <div class="flex gap-3">
                <button type="button" @click="userForm.role = 'admin'"
                  class="flex-1 py-2.5 rounded-xl text-sm font-medium border-2 transition-all"
                  :class="userForm.role === 'admin' ? 'border-indigo-500 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : 'border-gray-200 dark:border-slate-700 text-gray-500'">
                  管理员
                </button>
                <button type="button" @click="userForm.role = 'monitor'"
                  class="flex-1 py-2.5 rounded-xl text-sm font-medium border-2 transition-all"
                  :class="userForm.role === 'monitor' ? 'border-indigo-500 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : 'border-gray-200 dark:border-slate-700 text-gray-500'">
                  班委
                </button>
              </div>
            </div>
            <div v-if="userForm.role === 'monitor'">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">班委身份名称 <span class="text-gray-400 text-xs">(选填)</span></label>
              <input v-model="userForm.customRoleName" type="text" class="input" placeholder="如：班长、学习委员" />
            </div>
            <div v-if="userForm.role === 'monitor'">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">功能权限</label>
              <div class="space-y-2.5">
                <label class="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" v-model="userForm.permissions.attendance"
                    class="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  <div>
                    <span class="text-sm font-medium text-gray-900 dark:text-white">点名</span>
                    <p class="text-xs text-gray-400">允许发起点名、记录考勤</p>
                  </div>
                </label>
                <label class="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" v-model="userForm.permissions.phoneDuty"
                    class="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  <div>
                    <span class="text-sm font-medium text-gray-900 dark:text-white">收手机</span>
                    <p class="text-xs text-gray-400">允许管理收手机值班轮转</p>
                  </div>
                </label>
                <label class="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" v-model="userForm.permissions.viewData"
                    class="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  <div>
                    <span class="text-sm font-medium text-gray-900 dark:text-white">查看数据</span>
                    <p class="text-xs text-gray-400">允许查看考勤记录和统计数据</p>
                  </div>
                </label>
              </div>
            </div>
            <p v-if="userError" class="text-red-500 text-sm">{{ userError }}</p>
            <div class="flex gap-3 pt-2">
              <button type="button" @click="showUserModal = false" class="btn btn-secondary flex-1">取消</button>
              <button type="submit" class="btn btn-primary flex-1" :disabled="userSaving">{{ userSaving ? '保存中...' : '保存' }}</button>
            </div>
          </form>
        </div>
      </div>
    </Transition>

    <!-- 分配班级弹窗 -->
    <Transition name="fade">
      <div v-if="showClassModal" class="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 px-4 pb-safe-bottom">
        <div class="card w-full max-w-sm rounded-b-none sm:rounded-2xl p-6 animate-slide-up">
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">分配班级</h2>
            <button @click="showClassModal = false" class="p-1.5 -mr-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <p class="text-sm text-gray-500 mb-4">为「{{ classTargetUser?.name }}」选择可管理的班级</p>

          <div v-if="allClasses.length === 0" class="text-center py-6 text-gray-400 text-sm">
            暂无班级，请先创建班级
          </div>
          <div v-else class="space-y-2 max-h-64 overflow-y-auto">
            <label v-for="cls in allClasses" :key="cls.id"
              class="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors"
              :class="selectedClassIds.includes(cls.id) ? 'bg-indigo-50 dark:bg-indigo-900/30' : 'hover:bg-gray-50 dark:hover:bg-slate-700'">
              <input type="checkbox" :value="cls.id" v-model="selectedClassIds"
                class="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
              <span class="text-sm font-medium text-gray-900 dark:text-white">{{ cls.name }}</span>
              <span class="text-xs text-gray-400 ml-auto">{{ cls.student_count || 0 }} 人</span>
            </label>
          </div>

          <p v-if="classError" class="text-red-500 text-sm mt-3">{{ classError }}</p>

          <div class="flex gap-3 pt-5">
            <button @click="showClassModal = false" class="btn btn-secondary flex-1">取消</button>
            <button @click="saveUserClasses" class="btn btn-primary flex-1" :disabled="classSaving">{{ classSaving ? '保存中...' : '保存' }}</button>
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
            <p class="text-sm text-gray-500">删除「{{ deletingUser?.name }}」？</p>
          </div>
          <div class="flex gap-3">
            <button @click="showDeleteModal = false" class="btn btn-secondary flex-1">取消</button>
            <button @click="deleteUser" class="btn btn-danger flex-1" :disabled="deleting">删除</button>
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

const router = useRouter()
const authStore = useAuthStore()
const classStore = useClassStore()

const loading = ref(true)
const users = ref([])
const allClasses = ref([])

// 用户弹窗
const showUserModal = ref(false)
const editingUser = ref(null)
const userForm = ref({ name: '', username: '', password: '', role: 'monitor', customRoleName: '', permissions: { attendance: false, phoneDuty: false, viewData: false } })
const userError = ref('')
const userSaving = ref(false)

// 班级分配弹窗
const showClassModal = ref(false)
const classTargetUser = ref(null)
const selectedClassIds = ref([])
const classError = ref('')
const classSaving = ref(false)

// 删除弹窗
const showDeleteModal = ref(false)
const deletingUser = ref(null)
const deleting = ref(false)

function getRoleBg(role) {
  return role === 'admin' ? 'rgba(99,102,241,0.1)' : 'rgba(139,92,246,0.1)'
}
function getRoleColor(role) {
  return role === 'admin' ? '#6366F1' : '#8B5CF6'
}

async function loadData() {
  loading.value = true
  try {
    const [userList, classes] = await Promise.all([
      authStore.fetchUsers(),
      classStore.fetchClasses()
    ])
    users.value = userList
    allClasses.value = classes
  } catch (e) {
    console.error('加载失败:', e)
  }
  loading.value = false
}

function openAddModal() {
  editingUser.value = null
  userForm.value = { name: '', username: '', password: '', role: 'monitor', customRoleName: '', permissions: { attendance: false, phoneDuty: false, viewData: false } }
  userError.value = ''
  showUserModal.value = true
}

function openEditModal(user) {
  editingUser.value = user
  userForm.value = {
    name: user.name,
    username: user.username,
    password: '',
    role: user.role,
    customRoleName: user.customRoleName || '',
    permissions: {
      attendance: !!user.permissions?.attendance,
      phoneDuty: !!user.permissions?.phoneDuty,
      viewData: !!user.permissions?.viewData
    }
  }
  userError.value = ''
  showUserModal.value = true
}

async function saveUser() {
  userError.value = ''
  userSaving.value = true
  try {
    const perms = userForm.value.role === 'monitor' ? userForm.value.permissions : null
    if (editingUser.value) {
      await authStore.updateUser(editingUser.value.id, userForm.value.name, userForm.value.role, userForm.value.customRoleName, userForm.value.password || null, perms)
    } else {
      await authStore.createUser(userForm.value.username, userForm.value.password, userForm.value.name, userForm.value.role, userForm.value.customRoleName)
      // 创建后如果需要设置权限，单独更新
      if (perms) {
        const users = await authStore.fetchUsers()
        const newUser = users.find(u => u.username === userForm.value.username)
        if (newUser) {
          await authStore.updateUser(newUser.id, newUser.name, newUser.role, newUser.customRoleName, null, perms)
        }
      }
    }
    showUserModal.value = false
    loadData()
  } catch (e) {
    userError.value = e.response?.data?.error || '保存失败'
  } finally {
    userSaving.value = false
  }
}

function openClassModal(user) {
  classTargetUser.value = user
  selectedClassIds.value = (user.classes || []).map(c => c.id)
  classError.value = ''
  showClassModal.value = true
}

async function saveUserClasses() {
  classError.value = ''
  classSaving.value = true
  try {
    const updatedClasses = await authStore.setUserClasses(classTargetUser.value.id, selectedClassIds.value)
    // 更新本地用户数据
    const user = users.value.find(u => u.id === classTargetUser.value.id)
    if (user) user.classes = updatedClasses
    showClassModal.value = false
  } catch (e) {
    classError.value = e.response?.data?.error || '保存失败'
  } finally {
    classSaving.value = false
  }
}

function confirmDelete(user) {
  deletingUser.value = user
  showDeleteModal.value = true
}

async function deleteUser() {
  deleting.value = true
  try {
    await authStore.deleteUser(deletingUser.value.id)
    showDeleteModal.value = false
    deletingUser.value = null
    loadData()
  } catch (e) {
    alert(e.response?.data?.error || '删除失败')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
/* 用户卡片 */
.user-card {
  background: white;
  border: 1px solid #F3F4F6;
  border-radius: 16px;
  padding: 16px 18px;
  transition: all 0.2s;
}
.dark .user-card {
  background: #1E293B;
  border-color: #334155;
}
.user-card:hover {
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
}

/* 头像 */
.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* 角色标签 */
.role-tag {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;
  line-height: 1.6;
}
.tag-admin {
  background: rgba(99,102,241,0.1);
  color: #6366F1;
}
.tag-monitor {
  background: rgba(139,92,246,0.1);
  color: #8B5CF6;
}
.self-tag {
  font-size: 10px;
  color: #9CA3AF;
  background: #F3F4F6;
  padding: 1px 6px;
  border-radius: 4px;
}

/* 班级标签 */
.class-chip {
  font-size: 11px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 6px;
  background: rgba(99,102,241,0.08);
  color: #6366F1;
}
.dark .class-chip {
  background: rgba(99,102,241,0.15);
  color: #818CF8;
}

/* 权限标签 */
.perm-chip {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 4px;
  line-height: 1.6;
}
.perm-on {
  background: rgba(16,185,129,0.1);
  color: #10B981;
}
.perm-off {
  background: rgba(156,163,175,0.1);
  color: #9CA3AF;
  text-decoration: line-through;
}
</style>
