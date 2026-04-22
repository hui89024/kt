<template>
  <div class="page-container">
    <!-- 顶部导航 -->
    <header class="page-header safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
        <button 
          @click="router.back()" 
          class="p-2 -ml-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
        >
          <svg class="w-5 h-5 text-gray-600 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-lg font-bold text-gray-900 dark:text-white">设置</h1>
      </div>
    </header>

    <main class="page-content">
      <!-- 用户信息卡片 -->
      <div class="card p-6 mb-6">
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-full flex items-center justify-center">
            <span class="text-3xl">👤</span>
          </div>
          <div class="flex-1">
            <h2 class="text-lg font-bold text-gray-900 dark:text-white">{{ authStore.displayName }}</h2>
            <p class="text-sm text-gray-500">@{{ authStore.user?.username }}</p>
            <div class="mt-2">
              <span 
                v-if="authStore.isAdmin"
                class="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-medium rounded-full"
              >
                管理员
              </span>
              <span 
                v-else
                class="px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 text-xs font-medium rounded-full"
              >
                {{ authStore.roleText }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- 账号信息 -->
      <div class="card divide-y divide-gray-100 dark:divide-slate-700">
        <div class="p-4">
          <h3 class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">账号信息</h3>
          <div class="space-y-4">
            <div class="flex items-center justify-between">
              <span class="text-gray-700 dark:text-gray-300">姓名</span>
              <span class="text-gray-900 dark:text-white">{{ authStore.user?.name }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-gray-700 dark:text-gray-300">用户名</span>
              <span class="text-gray-900 dark:text-white">{{ authStore.user?.username }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-gray-700 dark:text-gray-300">身份</span>
              <span class="text-gray-900 dark:text-white">
                {{ authStore.isAdmin ? '管理员（教师）' : authStore.roleText }}
              </span>
            </div>
            <div v-if="authStore.user?.customRoleName" class="flex items-center justify-between">
              <span class="text-gray-700 dark:text-gray-300">自定义名称</span>
              <span class="text-gray-900 dark:text-white">{{ authStore.user?.customRoleName }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 编辑个人信息 -->
      <div class="card mt-6 p-4">
        <h3 class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">编辑信息</h3>
        <form @submit.prevent="saveProfile" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">姓名</label>
            <input 
              v-model="profileForm.name" 
              type="text" 
              class="input" 
              placeholder="请输入姓名"
              required
            />
          </div>
          
          <div v-if="authStore.isMonitor">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              班委身份名称 <span class="text-gray-400 text-xs">(选填)</span>
            </label>
            <input 
              v-model="profileForm.customRoleName" 
              type="text" 
              class="input" 
              placeholder="如：班长、学习委员"
            />
            <p class="text-xs text-gray-400 mt-1">设置后将在系统中显示为您的身份名称</p>
          </div>

          <div v-if="authStore.isAdmin" class="bg-amber-50 dark:bg-amber-900/20 p-3 rounded-lg">
            <div class="flex items-start gap-2">
              <svg class="w-5 h-5 text-amber-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <p class="text-sm text-amber-800 dark:text-amber-300 font-medium">管理员账号</p>
                <p class="text-xs text-amber-600 dark:text-amber-400 mt-1">您的账号具有系统管理权限，可以管理班级、学生和点名记录。</p>
              </div>
            </div>
          </div>

          <p v-if="error" class="text-red-500 text-sm">{{ error }}</p>

          <button type="submit" class="btn btn-primary w-full" :disabled="saving">
            {{ saving ? '保存中...' : '保存修改' }}
          </button>
        </form>
      </div>

      <!-- 用户管理 (仅管理员) -->
      <div v-if="authStore.isAdmin" class="card mt-6 p-4">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-sm font-medium text-gray-500 dark:text-gray-400">用户管理</h3>
          <button @click="openAddModal" class="btn btn-primary text-sm px-3 py-1.5">
            <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            添加用户
          </button>
        </div>

        <!-- 加载状态 -->
        <div v-if="loadingUsers" class="text-center py-4 text-gray-500">
          加载中...
        </div>

        <!-- 用户列表 -->
        <div v-else class="space-y-3">
          <div 
            v-for="user in users" 
            :key="user.id"
            class="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-800 rounded-lg"
          >
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 bg-gray-200 dark:bg-slate-700 rounded-full flex items-center justify-center">
                <span class="text-lg">👤</span>
              </div>
              <div>
                <p class="font-medium text-gray-900 dark:text-white">{{ user.name }}</p>
                <p class="text-xs text-gray-500">@{{ user.username }}</p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <span 
                :class="[
                  'px-2 py-0.5 text-xs font-medium rounded-full',
                  user.role === 'admin' 
                    ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400'
                    : 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'
                ]"
              >
                {{ user.role === 'admin' ? '管理员' : (user.customRoleName || '班委') }}
              </span>
              <button 
                v-if="user.id !== authStore.user?.id"
                @click="openEditModal(user)"
                class="p-2 text-gray-400 hover:text-blue-500 transition-colors"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
              <button 
                v-if="user.id !== authStore.user?.id"
                @click="confirmDelete(user)"
                class="p-2 text-gray-400 hover:text-red-500 transition-colors"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>

          <p v-if="users.length === 0" class="text-center py-4 text-gray-500 text-sm">
            暂无其他用户
          </p>
        </div>
      </div>

      <!-- 修改密码 -->
      <div class="card mt-6 p-4">
        <h3 class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">修改密码</h3>
        <form @submit.prevent="changePassword" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">当前密码</label>
            <input 
              v-model="passwordForm.oldPassword" 
              type="password" 
              class="input" 
              placeholder="请输入当前密码"
              required
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">新密码</label>
            <input 
              v-model="passwordForm.newPassword" 
              type="password" 
              class="input" 
              placeholder="请输入新密码（至少6位）"
              required
              minlength="6"
            />
          </div>

          <p v-if="passwordError" class="text-red-500 text-sm">{{ passwordError }}</p>
          <p v-if="passwordSuccess" class="text-green-500 text-sm">{{ passwordSuccess }}</p>

          <button type="submit" class="btn btn-secondary w-full" :disabled="passwordSaving">
            {{ passwordSaving ? '修改中...' : '修改密码' }}
          </button>
        </form>
      </div>

      <!-- 退出登录 -->
      <button 
        @click="logout" 
        class="btn btn-danger w-full mt-6"
      >
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
        退出登录
      </button>
    </main>

    <!-- 添加/编辑用户弹窗 -->
    <Transition name="modal">
      <div v-if="showUserModal" class="modal-overlay" @click.self="closeUserModal">
        <div class="modal-content">
          <div class="modal-header">
            <h3>{{ editingUser ? '编辑用户' : '添加用户' }}</h3>
            <button class="close-btn" @click="closeUserModal">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form @submit.prevent="saveUser" class="p-4 space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">姓名</label>
              <input 
                v-model="userForm.name" 
                type="text" 
                class="input" 
                placeholder="请输入姓名"
                required
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">用户名</label>
              <input 
                v-model="userForm.username" 
                type="text" 
                class="input" 
                placeholder="请输入用户名"
                :disabled="editingUser"
                :required="!editingUser"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                密码 <span v-if="!editingUser" class="text-red-500">*</span>
                <span v-else class="text-gray-400 text-xs">(留空则不修改)</span>
              </label>
              <input 
                v-model="userForm.password" 
                type="password" 
                class="input" 
                :placeholder="editingUser ? '留空则不修改密码' : '请输入密码（至少6位）'"
                :required="!editingUser"
                minlength="6"
              />
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">角色</label>
              <div class="role-selector">
                <button
                  type="button"
                  class="role-option"
                  :class="{ active: userForm.role === 'admin' }"
                  @click="userForm.role = 'admin'"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span>管理员</span>
                </button>
                <button
                  type="button"
                  class="role-option"
                  :class="{ active: userForm.role === 'monitor' }"
                  @click="userForm.role = 'monitor'"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span>班委</span>
                </button>
              </div>
            </div>

            <div v-if="userForm.role === 'monitor'">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                班委身份名称 <span class="text-gray-400 text-xs">(选填)</span>
              </label>
              <input 
                v-model="userForm.customRoleName" 
                type="text" 
                class="input" 
                placeholder="如：班长、学习委员"
              />
            </div>

            <p v-if="userError" class="text-red-500 text-sm">{{ userError }}</p>

            <div class="flex gap-3 pt-2">
              <button type="button" @click="closeUserModal" class="btn btn-secondary flex-1">
                取消
              </button>
              <button type="submit" class="btn btn-primary flex-1" :disabled="userSaving">
                {{ userSaving ? '保存中...' : '保存' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Transition>

    <!-- 删除确认弹窗 -->
    <Transition name="modal">
      <div v-if="showDeleteConfirm" class="modal-overlay" @click.self="showDeleteConfirm = false">
        <div class="modal-content max-w-sm">
          <div class="p-6 text-center">
            <div class="w-12 h-12 mx-auto mb-4 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
              <svg class="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white mb-2">确认删除</h3>
            <p class="text-gray-500 dark:text-gray-400 mb-6">
              确定要删除用户 <strong>{{ deletingUser?.name }}</strong> 吗？此操作无法撤销。
            </p>
            <div class="flex gap-3">
              <button @click="showDeleteConfirm = false" class="btn btn-secondary flex-1">
                取消
              </button>
              <button @click="deleteUserConfirmed" class="btn btn-danger flex-1" :disabled="deleting">
                {{ deleting ? '删除中...' : '删除' }}
              </button>
            </div>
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

const router = useRouter()
const authStore = useAuthStore()

const error = ref('')
const saving = ref(false)
const passwordError = ref('')
const passwordSuccess = ref('')
const passwordSaving = ref(false)

// 用户管理相关
const users = ref([])
const loadingUsers = ref(false)
const showUserModal = ref(false)
const editingUser = ref(null)
const userError = ref('')
const userSaving = ref(false)
const showDeleteConfirm = ref(false)
const deletingUser = ref(null)
const deleting = ref(false)

const profileForm = ref({
  name: '',
  customRoleName: ''
})

const passwordForm = ref({
  oldPassword: '',
  newPassword: ''
})

const userForm = ref({
  name: '',
  username: '',
  password: '',
  role: 'monitor',
  customRoleName: ''
})

onMounted(() => {
  profileForm.value.name = authStore.user?.name || ''
  profileForm.value.customRoleName = authStore.user?.customRoleName || ''
  
  if (authStore.isAdmin) {
    fetchUsers()
  }
})

async function fetchUsers() {
  loadingUsers.value = true
  try {
    users.value = await authStore.fetchUsers()
  } catch (e) {
    console.error('获取用户列表失败:', e)
  } finally {
    loadingUsers.value = false
  }
}

function openAddModal() {
  editingUser.value = null
  userForm.value = {
    name: '',
    username: '',
    password: '',
    role: 'monitor',
    customRoleName: ''
  }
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
    customRoleName: user.customRoleName || ''
  }
  userError.value = ''
  showUserModal.value = true
}

function closeUserModal() {
  showUserModal.value = false
  editingUser.value = null
}

async function saveUser() {
  userError.value = ''
  userSaving.value = true
  
  try {
    if (editingUser.value) {
      await authStore.updateUser(
        editingUser.value.id,
        userForm.value.name,
        userForm.value.role,
        userForm.value.customRoleName,
        userForm.value.password || null
      )
    } else {
      await authStore.createUser(
        userForm.value.username,
        userForm.value.password,
        userForm.value.name,
        userForm.value.role,
        userForm.value.customRoleName
      )
    }
    closeUserModal()
    fetchUsers()
  } catch (e) {
    userError.value = e.response?.data?.error || '保存失败'
  } finally {
    userSaving.value = false
  }
}

function confirmDelete(user) {
  deletingUser.value = user
  showDeleteConfirm.value = true
}

async function deleteUserConfirmed() {
  deleting.value = true
  try {
    await authStore.deleteUser(deletingUser.value.id)
    showDeleteConfirm.value = false
    deletingUser.value = null
    fetchUsers()
  } catch (e) {
    alert(e.response?.data?.error || '删除失败')
  } finally {
    deleting.value = false
  }
}

async function saveProfile() {
  error.value = ''
  saving.value = true
  
  try {
    await authStore.updateProfile(profileForm.value.name, profileForm.value.customRoleName)
    await authStore.fetchMe()
  } catch (e) {
    error.value = e.response?.data?.error || '保存失败'
  } finally {
    saving.value = false
  }
}

async function changePassword() {
  passwordError.value = ''
  passwordSuccess.value = ''
  passwordSaving.value = true
  
  try {
    await authStore.changePassword(passwordForm.value.oldPassword, passwordForm.value.newPassword)
    passwordSuccess.value = '密码修改成功'
    passwordForm.value = { oldPassword: '', newPassword: '' }
  } catch (e) {
    passwordError.value = e.response?.data?.error || '修改失败'
  } finally {
    passwordSaving.value = false
  }
}

function logout() {
  if (confirm('确定要退出登录吗？')) {
    authStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
/* 角色选择器 */
.role-selector {
  display: flex;
  gap: 12px;
}

.role-option {
  flex: 1;
  padding: 12px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  background: #f9fafb;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: #6b7280;
}

.role-option:hover {
  border-color: #d1d5db;
  background: #f3f4f6;
}

.role-option.active {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
}

.role-option svg {
  width: 20px;
  height: 20px;
}

.role-option span {
  font-size: 13px;
  font-weight: 500;
}

/* 弹窗 */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 100;
}

.modal-content {
  width: 100%;
  max-width: 420px;
  max-height: 90vh;
  overflow-y: auto;
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.close-btn {
  padding: 6px;
  color: #9ca3af;
  background: none;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #6b7280;
}

/* 弹窗动画 */
.modal-enter-active {
  transition: all 0.3s ease;
}

.modal-leave-active {
  transition: all 0.2s ease;
}

.modal-enter-from {
  opacity: 0;
}

.modal-enter-from .modal-content {
  transform: scale(0.95);
}

.modal-leave-to {
  opacity: 0;
}

.modal-leave-to .modal-content {
  transform: scale(0.95);
}
</style>
