<template>
  <div class="page-container">
    <main class="page-content settings-page">
      <!-- 用户资料卡 -->
      <div class="profile-card" @click="showProfileEdit = true">
        <div class="profile-avatar">
          <div class="avatar-circle">
            <svg class="avatar-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div class="avatar-badge" :class="authStore.isAdmin ? 'badge-admin' : 'badge-monitor'">
            <svg v-if="authStore.isAdmin" class="badge-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <svg v-else class="badge-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>
        </div>
        <div class="profile-info">
          <h2 class="profile-name">{{ authStore.displayName }}</h2>
          <p class="profile-meta">
            <span class="profile-role" :class="authStore.isAdmin ? 'text-admin' : 'text-monitor'">
              {{ authStore.isAdmin ? '管理员' : authStore.roleText }}
            </span>
            <span class="meta-dot">·</span>
            <span class="profile-username">@{{ authStore.user?.username }}</span>
          </p>
        </div>
        <svg class="profile-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </div>

      <!-- 账号设置 -->
      <div class="settings-group">
        <div class="group-title">账号设置</div>
        <div class="group-list">
          <div class="settings-item" @click="showProfileEdit = true">
            <div class="item-icon icon-blue">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div class="item-content">
              <span class="item-label">编辑资料</span>
              <span class="item-value">{{ authStore.user?.name }}</span>
            </div>
            <svg class="item-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
          <div class="settings-item" @click="showPasswordModal = true">
            <div class="item-icon icon-amber">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div class="item-content">
              <span class="item-label">修改密码</span>
              <span class="item-value">定期修改更安全</span>
            </div>
            <svg class="item-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>

      <!-- 系统管理（仅管理员） -->
      <div v-if="authStore.isAdmin" class="settings-group">
        <div class="group-title">系统管理</div>
        <div class="group-list">
          <div class="settings-item" @click="showUserManage = true; fetchUsers()">
            <div class="item-icon icon-purple">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div class="item-content">
              <span class="item-label">用户管理</span>
              <span class="item-value">{{ userCount }} 位用户</span>
            </div>
            <svg class="item-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
          <router-link to="/schedules" class="settings-item" tag="div">
            <div class="item-icon icon-green">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div class="item-content">
              <span class="item-label">课表管理</span>
              <span class="item-value">管理班级课程</span>
            </div>
            <svg class="item-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </router-link>
        </div>
      </div>

      <!-- 退出登录 -->
      <div class="settings-group">
        <div class="group-list">
          <div class="settings-item item-danger" @click="logout">
            <div class="item-icon icon-red">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </div>
            <div class="item-content">
              <span class="item-label">退出登录</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 版本信息 -->
      <div class="version-info">课堂点名 v1.0</div>
    </main>

    <!-- 编辑资料弹窗 -->
    <Transition name="modal">
      <div v-if="showProfileEdit" class="modal-overlay" @click.self="showProfileEdit = false">
        <div class="modal-content">
          <div class="modal-header">
            <button class="modal-cancel" @click="showProfileEdit = false">取消</button>
            <h3>编辑资料</h3>
            <button class="modal-confirm" :disabled="saving" @click="saveProfile">
              {{ saving ? '...' : '保存' }}
            </button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">姓名</label>
              <input v-model="profileForm.name" type="text" class="form-input" placeholder="请输入姓名" required />
            </div>
            <div v-if="authStore.isMonitor" class="form-group">
              <label class="form-label">班委身份名称 <span class="text-gray-400 text-xs">(选填)</span></label>
              <input v-model="profileForm.customRoleName" type="text" class="form-input" placeholder="如：班长、学习委员" />
            </div>
            <p v-if="profileError" class="form-error">{{ profileError }}</p>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 修改密码弹窗 -->
    <Transition name="modal">
      <div v-if="showPasswordModal" class="modal-overlay" @click.self="showPasswordModal = false">
        <div class="modal-content">
          <div class="modal-header">
            <button class="modal-cancel" @click="showPasswordModal = false">取消</button>
            <h3>修改密码</h3>
            <button class="modal-confirm" :disabled="passwordSaving" @click="changePassword">
              {{ passwordSaving ? '...' : '保存' }}
            </button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">当前密码</label>
              <input v-model="passwordForm.oldPassword" type="password" class="form-input" placeholder="请输入当前密码" required />
            </div>
            <div class="form-group">
              <label class="form-label">新密码</label>
              <input v-model="passwordForm.newPassword" type="password" class="form-input" placeholder="请输入新密码（至少6位）" required minlength="6" />
            </div>
            <p v-if="passwordError" class="form-error">{{ passwordError }}</p>
            <p v-if="passwordSuccess" class="form-success">{{ passwordSuccess }}</p>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 用户管理弹窗 -->
    <Transition name="modal">
      <div v-if="showUserManage" class="modal-overlay" @click.self="showUserManage = false">
        <div class="modal-content modal-large">
          <div class="modal-header">
            <button class="modal-cancel" @click="showUserManage = false">关闭</button>
            <h3>用户管理</h3>
            <button class="modal-confirm" @click="openAddModal">添加</button>
          </div>
          <div class="modal-body">
            <div v-if="loadingUsers" class="loading-state">
              <div class="loading-spinner-lg"></div>
              <p>加载中...</p>
            </div>
            <div v-else class="user-list">
              <div v-for="user in users" :key="user.id" class="user-item">
                <div class="user-avatar-sm">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div class="user-info-sm">
                  <span class="user-name-sm">{{ user.name }}</span>
                  <span class="user-meta-sm">
                    @{{ user.username }}
                    <span class="user-role-tag" :class="user.role === 'admin' ? 'tag-admin' : 'tag-monitor'">
                      {{ user.role === 'admin' ? '管理员' : (user.customRoleName || '班委') }}
                    </span>
                  </span>
                </div>
                <div v-if="user.id !== authStore.user?.id" class="user-actions">
                  <button class="action-btn" @click="openEditModal(user)">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                    </svg>
                  </button>
                  <button class="action-btn action-danger" @click="confirmDelete(user)">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                <span v-else class="self-tag">本人</span>
              </div>
              <p v-if="users.length === 0" class="empty-state">暂无用户</p>
            </div>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 添加/编辑用户弹窗 -->
    <Transition name="modal">
      <div v-if="showUserModal" class="modal-overlay" @click.self="closeUserModal">
        <div class="modal-content">
          <div class="modal-header">
            <button class="modal-cancel" @click="closeUserModal">取消</button>
            <h3>{{ editingUser ? '编辑用户' : '添加用户' }}</h3>
            <button class="modal-confirm" :disabled="userSaving" @click="saveUser">
              {{ userSaving ? '...' : '保存' }}
            </button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">姓名</label>
              <input v-model="userForm.name" type="text" class="form-input" placeholder="请输入姓名" required />
            </div>
            <div class="form-group">
              <label class="form-label">用户名</label>
              <input v-model="userForm.username" type="text" class="form-input" placeholder="请输入用户名" :disabled="!!editingUser" :required="!editingUser" />
            </div>
            <div class="form-group">
              <label class="form-label">
                密码 <span v-if="!editingUser" class="text-red-500">*</span>
                <span v-else class="text-gray-400 text-xs">(留空不修改)</span>
              </label>
              <input v-model="userForm.password" type="password" class="form-input" :placeholder="editingUser ? '留空则不修改密码' : '请输入密码（至少6位）'" :required="!editingUser" minlength="6" />
            </div>
            <div class="form-group">
              <label class="form-label">角色</label>
              <div class="role-selector">
                <button type="button" class="role-option" :class="{ active: userForm.role === 'admin' }" @click="userForm.role = 'admin'">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span>管理员</span>
                </button>
                <button type="button" class="role-option" :class="{ active: userForm.role === 'monitor' }" @click="userForm.role = 'monitor'">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span>班委</span>
                </button>
              </div>
            </div>
            <div v-if="userForm.role === 'monitor'" class="form-group">
              <label class="form-label">班委身份名称 <span class="text-gray-400 text-xs">(选填)</span></label>
              <input v-model="userForm.customRoleName" type="text" class="form-input" placeholder="如：班长、学习委员" />
            </div>
            <p v-if="userError" class="form-error">{{ userError }}</p>
          </div>
        </div>
      </div>
    </Transition>

    <!-- 删除确认弹窗 -->
    <Transition name="modal">
      <div v-if="showDeleteConfirm" class="modal-overlay" @click.self="showDeleteConfirm = false">
        <div class="modal-content modal-sm">
          <div class="confirm-body">
            <div class="confirm-icon">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 class="confirm-title">确认删除</h3>
            <p class="confirm-desc">确定要删除用户 <strong>{{ deletingUser?.name }}</strong> 吗？此操作无法撤销。</p>
            <div class="confirm-actions">
              <button @click="showDeleteConfirm = false" class="confirm-btn btn-cancel">取消</button>
              <button @click="deleteUserConfirmed" class="confirm-btn btn-danger" :disabled="deleting">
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
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

// 弹窗控制
const showProfileEdit = ref(false)
const showPasswordModal = ref(false)
const showUserManage = ref(false)
const showUserModal = ref(false)
const showDeleteConfirm = ref(false)

// 编辑资料
const profileForm = ref({ name: '', customRoleName: '' })
const profileError = ref('')
const saving = ref(false)

// 修改密码
const passwordForm = ref({ oldPassword: '', newPassword: '' })
const passwordError = ref('')
const passwordSuccess = ref('')
const passwordSaving = ref(false)

// 用户管理
const users = ref([])
const loadingUsers = ref(false)
const editingUser = ref(null)
const userError = ref('')
const userSaving = ref(false)
const deletingUser = ref(null)
const deleting = ref(false)
const userForm = ref({ name: '', username: '', password: '', role: 'monitor', customRoleName: '' })

const userCount = computed(() => users.value.length)

onMounted(() => {
  profileForm.value.name = authStore.user?.name || ''
  profileForm.value.customRoleName = authStore.user?.customRoleName || ''
  if (authStore.isAdmin) fetchUsers()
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

async function saveProfile() {
  profileError.value = ''
  saving.value = true
  try {
    await authStore.updateProfile(profileForm.value.name, profileForm.value.customRoleName)
    await authStore.fetchMe()
    showProfileEdit.value = false
  } catch (e) {
    profileError.value = e.response?.data?.error || '保存失败'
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
    setTimeout(() => {
      showPasswordModal.value = false
      passwordSuccess.value = ''
    }, 1500)
  } catch (e) {
    passwordError.value = e.response?.data?.error || '修改失败'
  } finally {
    passwordSaving.value = false
  }
}

function openAddModal() {
  editingUser.value = null
  userForm.value = { name: '', username: '', password: '', role: 'monitor', customRoleName: '' }
  userError.value = ''
  showUserModal.value = true
}

function openEditModal(user) {
  editingUser.value = user
  userForm.value = { name: user.name, username: user.username, password: '', role: user.role, customRoleName: user.customRoleName || '' }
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
      await authStore.updateUser(editingUser.value.id, userForm.value.name, userForm.value.role, userForm.value.customRoleName, userForm.value.password || null)
    } else {
      await authStore.createUser(userForm.value.username, userForm.value.password, userForm.value.name, userForm.value.role, userForm.value.customRoleName)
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

function logout() {
  if (confirm('确定要退出登录吗？')) {
    authStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
.settings-page {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px 16px 100px;
}

/* ====== 用户资料卡 ====== */
.profile-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.3);
}

.profile-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 24px rgba(102, 126, 234, 0.4);
}

.profile-card:active {
  transform: translateY(0);
}

.profile-avatar {
  position: relative;
  flex-shrink: 0;
}

.avatar-circle {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-icon {
  width: 28px;
  height: 28px;
  color: white;
}

.avatar-badge {
  position: absolute;
  bottom: -2px;
  right: -2px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid #764ba2;
}

.badge-admin {
  background: #fbbf24;
}

.badge-monitor {
  background: #34d399;
}

.badge-icon {
  width: 12px;
  height: 12px;
  color: white;
}

.profile-info {
  flex: 1;
  min-width: 0;
}

.profile-name {
  font-size: 18px;
  font-weight: 700;
  color: white;
  line-height: 1.3;
}

.profile-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
}

.profile-role {
  font-weight: 500;
}

.text-admin {
  color: #fde68a;
}

.text-monitor {
  color: #a7f3d0;
}

.meta-dot {
  opacity: 0.5;
}

.profile-username {
  opacity: 0.8;
}

.profile-arrow {
  width: 20px;
  height: 20px;
  color: rgba(255, 255, 255, 0.6);
  flex-shrink: 0;
}

/* ====== 设置分组 ====== */
.settings-group {
  margin-top: 24px;
}

.group-title {
  font-size: 13px;
  font-weight: 500;
  color: #6b7280;
  padding: 0 4px;
  margin-bottom: 8px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.group-list {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

/* ====== 设置项 ====== */
.settings-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  cursor: pointer;
  transition: background 0.15s;
  text-decoration: none;
  color: inherit;
}

.settings-item:not(:last-child) {
  border-bottom: 1px solid #f3f4f6;
}

.settings-item:hover {
  background: #f9fafb;
}

.settings-item:active {
  background: #f3f4f6;
}

.item-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.item-icon svg {
  width: 18px;
  height: 18px;
}

.icon-blue { background: #eff6ff; color: #3b82f6; }
.icon-amber { background: #fffbeb; color: #f59e0b; }
.icon-purple { background: #f5f3ff; color: #8b5cf6; }
.icon-green { background: #ecfdf5; color: #10b981; }
.icon-red { background: #fef2f2; color: #ef4444; }

.item-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.item-label {
  font-size: 15px;
  font-weight: 500;
  color: #1f2937;
}

.item-value {
  font-size: 13px;
  color: #9ca3af;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-arrow {
  width: 16px;
  height: 16px;
  color: #d1d5db;
  flex-shrink: 0;
}

.item-danger .item-label {
  color: #ef4444;
}

/* ====== 版本信息 ====== */
.version-info {
  text-align: center;
  font-size: 12px;
  color: #d1d5db;
  margin-top: 32px;
  padding-bottom: 20px;
}

/* ====== 弹窗 ====== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 100;
}

.modal-content {
  width: 100%;
  max-width: 480px;
  max-height: 85vh;
  background: #f2f2f7;
  border-radius: 16px 16px 0 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-large {
  max-height: 90vh;
}

.modal-sm {
  max-width: 360px;
  border-radius: 16px;
  align-self: center;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background: white;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.modal-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.modal-cancel {
  font-size: 15px;
  color: #6b7280;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
}

.modal-confirm {
  font-size: 15px;
  color: #3b82f6;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  font-weight: 600;
}

.modal-confirm:disabled {
  color: #9ca3af;
  cursor: not-allowed;
}

.modal-body {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
}

/* ====== 表单 ====== */
.form-group {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: #374151;
  margin-bottom: 8px;
}

.form-input {
  width: 100%;
  padding: 12px 14px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  font-size: 15px;
  color: #1f2937;
  transition: all 0.2s;
  box-sizing: border-box;
}

.form-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-input::placeholder {
  color: #9ca3af;
}

.form-input:disabled {
  background: #f3f4f6;
  color: #9ca3af;
}

.form-error {
  font-size: 13px;
  color: #ef4444;
  margin-top: 8px;
  padding: 8px 12px;
  background: #fef2f2;
  border-radius: 8px;
}

.form-success {
  font-size: 13px;
  color: #10b981;
  margin-top: 8px;
  padding: 8px 12px;
  background: #ecfdf5;
  border-radius: 8px;
}

/* ====== 角色选择器 ====== */
.role-selector {
  display: flex;
  gap: 12px;
}

.role-option {
  flex: 1;
  padding: 14px;
  border: 2px solid #e5e7eb;
  border-radius: 12px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #6b7280;
}

.role-option:hover {
  border-color: #d1d5db;
}

.role-option.active {
  border-color: #3b82f6;
  background: #eff6ff;
  color: #3b82f6;
}

.role-option svg {
  width: 22px;
  height: 22px;
}

.role-option span {
  font-size: 14px;
  font-weight: 500;
}

/* ====== 用户列表 ====== */
.user-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  background: white;
  border-radius: 12px;
}

.user-avatar-sm {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #f3f4f6;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: #9ca3af;
}

.user-avatar-sm svg {
  width: 20px;
  height: 20px;
}

.user-info-sm {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-name-sm {
  font-size: 15px;
  font-weight: 500;
  color: #1f2937;
}

.user-meta-sm {
  font-size: 12px;
  color: #9ca3af;
  display: flex;
  align-items: center;
  gap: 6px;
}

.user-role-tag {
  font-size: 11px;
  padding: 1px 6px;
  border-radius: 4px;
  font-weight: 500;
}

.tag-admin {
  background: #eff6ff;
  color: #3b82f6;
}

.tag-monitor {
  background: #f5f3ff;
  color: #8b5cf6;
}

.user-actions {
  display: flex;
  gap: 4px;
}

.action-btn {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: none;
  background: #f3f4f6;
  color: #6b7280;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.action-btn:hover {
  background: #e5e7eb;
  color: #3b82f6;
}

.action-btn.action-danger:hover {
  background: #fef2f2;
  color: #ef4444;
}

.action-btn svg {
  width: 16px;
  height: 16px;
}

.self-tag {
  font-size: 12px;
  color: #9ca3af;
  background: #f3f4f6;
  padding: 2px 8px;
  border-radius: 4px;
}

.empty-state {
  text-align: center;
  padding: 32px 0;
  color: #9ca3af;
  font-size: 14px;
}

/* ====== 加载状态 ====== */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 32px 0;
  color: #9ca3af;
  font-size: 14px;
}

.loading-spinner-lg {
  width: 24px;
  height: 24px;
  border: 3px solid #e5e7eb;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ====== 确认弹窗 ====== */
.confirm-body {
  padding: 28px 24px;
  text-align: center;
}

.confirm-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #fef2f2;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  color: #ef4444;
}

.confirm-icon svg {
  width: 24px;
  height: 24px;
}

.confirm-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 8px;
}

.confirm-desc {
  font-size: 14px;
  color: #6b7280;
  line-height: 1.5;
  margin-bottom: 24px;
}

.confirm-actions {
  display: flex;
  gap: 12px;
}

.confirm-btn {
  flex: 1;
  padding: 12px;
  border-radius: 12px;
  border: none;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-cancel {
  background: #f3f4f6;
  color: #374151;
}

.btn-cancel:hover {
  background: #e5e7eb;
}

.btn-danger {
  background: #ef4444;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #dc2626;
}

.btn-danger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* ====== 弹窗动画 ====== */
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
  transform: translateY(100%);
}

.modal-leave-to {
  opacity: 0;
}

.modal-leave-to .modal-content {
  transform: translateY(100%);
}

/* 删除确认弹窗不从底部滑入 */
.modal-enter-from .modal-sm,
.modal-leave-to .modal-sm {
  transform: scale(0.95);
}

/* ====== 桌面端适配 ====== */
@media (min-width: 640px) {
  .modal-overlay {
    align-items: center;
  }

  .modal-content {
    border-radius: 16px;
    max-width: 440px;
  }

  .modal-enter-from .modal-content,
  .modal-leave-to .modal-content {
    transform: translateY(0) scale(0.95);
  }
}
</style>
