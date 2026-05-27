<template>
  <div class="login-page">
    <!-- 背景装饰 -->
    <div class="bg-decoration">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
    </div>

    <!-- 内容区域 -->
    <div class="login-container">
      <!-- Logo 区域 -->
      <div class="logo-section">
        <div class="logo-wrapper">
          <div class="logo-icon">
            <svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          </div>
        </div>
        <h1 class="logo-title">课堂点名</h1>
        <p class="logo-subtitle">高效管理 · 轻松考勤</p>
      </div>

      <!-- 登录表单 - 卡片样式 -->
      <div class="form-card">
        <h2 class="heading">欢迎回来</h2>

        <form @submit.prevent="handleLogin" class="form">
          <input
            v-model="form.username"
            type="text"
            class="input"
            placeholder="用户名"
            autocomplete="username"
          />

          <div class="password-wrapper">
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              class="input"
              placeholder="密码"
              autocomplete="current-password"
            />
            <button type="button" class="password-toggle" @click="showPassword = !showPassword">
              <svg v-if="!showPassword" class="toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <svg v-else class="toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              </svg>
            </button>
          </div>

          <p v-if="error" class="error-message">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {{ error }}
          </p>

          <button type="submit" class="login-button" :disabled="loading">
            <span v-if="loading" class="loading-spinner"></span>
            <span v-else>登 录</span>
          </button>
        </form>

        <!-- 注册链接 -->
        <div class="agreement">
          <span>还没有账号？</span>
          <a href="#" @click.prevent="showRegister = true">立即注册</a>
        </div>
      </div>
    </div>

    <!-- 注册弹窗 -->
    <Transition name="modal">
      <div v-if="showRegister" class="modal-overlay" @click.self="showRegister = false">
        <div class="modal-content">
          <div class="modal-header">
            <h3>注册账号</h3>
            <button class="close-btn" @click="showRegister = false">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form @submit.prevent="handleRegister" class="register-form">
            <div class="form-group">
              <label class="form-label">姓名</label>
              <input
                v-model="registerForm.name"
                type="text"
                class="modal-input"
                placeholder="请输入您的姓名"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label">用户名</label>
              <input
                v-model="registerForm.username"
                type="text"
                class="modal-input"
                placeholder="请输入用户名"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label">密码</label>
              <input
                v-model="registerForm.password"
                type="password"
                class="modal-input"
                placeholder="请输入密码（至少6位）"
                required
                minlength="6"
              />
            </div>

            <!-- 角色选择 -->
            <div class="form-group">
              <label class="form-label">角色身份</label>
              <div class="role-selector">
                <button
                  type="button"
                  class="role-option"
                  :class="{ active: registerForm.role === 'admin' }"
                  @click="registerForm.role = 'admin'"
                >
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span class="role-name">教师</span>
                  <span class="role-desc">管理系统、班级、学生</span>
                </button>
                <button
                  type="button"
                  class="role-option"
                  :class="{ active: registerForm.role === 'monitor' }"
                  @click="registerForm.role = 'monitor'"
                >
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span class="role-name">班委</span>
                  <span class="role-desc">仅可进行点名操作</span>
                </button>
              </div>
            </div>

            <!-- 班委自定义名称 -->
            <div v-if="registerForm.role === 'monitor'" class="form-group">
              <label class="form-label">班委身份名称 <span class="optional">(选填)</span></label>
              <input
                v-model="registerForm.customRoleName"
                type="text"
                class="modal-input"
                placeholder="如：班长、学习委员"
              />
              <p class="form-hint">设置后将在系统中显示为您的身份名称</p>
            </div>

            <p v-if="registerError" class="error-message">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {{ registerError }}
            </p>

            <button type="submit" class="login-button" :disabled="registerLoading">
              <span v-if="registerLoading" class="loading-spinner"></span>
              <span v-else>注 册</span>
            </button>
          </form>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const form = ref({ username: '', password: '' })
const error = ref('')
const loading = ref(false)
const showPassword = ref(false)

const showRegister = ref(false)
const registerForm = ref({ name: '', username: '', password: '', role: 'monitor', customRoleName: '' })
const registerError = ref('')
const registerLoading = ref(false)

async function handleLogin() {
  error.value = ''
  if (!form.value.username || !form.value.password) {
    error.value = '请输入用户名和密码'
    return
  }
  
  loading.value = true
  try {
    await authStore.login(form.value.username, form.value.password)
    router.push('/')
  } catch (e) {
    error.value = e.response?.data?.error || '登录失败，请检查账号密码'
  } finally {
    loading.value = false
  }
}

async function handleRegister() {
  registerError.value = ''
  registerLoading.value = true
  try {
    await authStore.register(
      registerForm.value.username,
      registerForm.value.password,
      registerForm.value.name,
      registerForm.value.role,
      registerForm.value.customRoleName
    )
    showRegister.value = false
    form.value.username = registerForm.value.username
    registerForm.value = { name: '', username: '', password: '', role: 'monitor', customRoleName: '' }
  } catch (e) {
    registerError.value = e.response?.data?.error || '注册失败'
  } finally {
    registerLoading.value = false
  }
}
</script>

<style scoped>
/* 页面布局 */
.login-page {
  min-height: 100vh;
  min-height: 100dvh;
  background: radial-gradient(at 0% 0%, #a78bfa 0px, transparent 50%), radial-gradient(at 100% 0%, #a855f7 0px, transparent 50%), radial-gradient(at 100% 100%, #818cf8 0px, transparent 50%), radial-gradient(at 0% 100%, #f0abfc 0px, transparent 50%), radial-gradient(at 50% 50%, #c4b5fd 0px, transparent 50%), #f3e8ff;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  overflow: hidden;
}

/* 背景装饰 */
.bg-decoration {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
  animation: float 20s ease-in-out infinite;
}

.circle-1 {
  width: 300px;
  height: 300px;
  top: -100px;
  right: -100px;
  animation-delay: 0s;
}

.circle-2 {
  width: 200px;
  height: 200px;
  bottom: -50px;
  left: -50px;
  animation-delay: -5s;
}

.circle-3 {
  width: 150px;
  height: 150px;
  top: 50%;
  left: 10%;
  animation-delay: -10s;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  25% { transform: translate(20px, -20px) scale(1.05); }
  50% { transform: translate(0, -40px) scale(1); }
  75% { transform: translate(-20px, -20px) scale(0.95); }
}

/* 容器 */
.login-container {
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  animation: slideUp 0.6s ease-out;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Logo 区域 */
.logo-section {
  text-align: center;
  color: white;
}

.logo-wrapper {
  margin-bottom: 16px;
}

.logo-icon {
  width: 80px;
  height: 80px;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.logo-title {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 8px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.logo-subtitle {
  font-size: 16px;
  opacity: 0.9;
}

/* 表单卡片 - Uiverse 风格 */
.form-card {
  width: 100%;
  max-width: 350px;
  background: #F8F9FD;
  background: linear-gradient(0deg, rgb(255, 255, 255) 0%, rgb(244, 247, 251) 100%);
  border-radius: 40px;
  padding: 25px 35px;
  border: 5px solid rgb(255, 255, 255);
  box-shadow: rgba(133, 189, 215, 0.8784313725) 0px 30px 30px -20px;
  margin: 20px;
}

.heading {
  text-align: center;
  font-weight: 900;
  font-size: 30px;
  color: rgb(16, 137, 211);
  margin-bottom: 0;
}

/* 表单 */
.form {
  margin-top: 20px;
}

.input {
  width: 100%;
  background: white;
  border: none;
  padding: 15px 20px;
  border-radius: 20px;
  margin-top: 15px;
  box-shadow: #cff0ff 0px 10px 10px -5px;
  border-inline: 2px solid transparent;
  font-size: 14px;
  color: #1f2937;
  box-sizing: border-box;
}

.input::-moz-placeholder {
  color: rgb(170, 170, 170);
}

.input::placeholder {
  color: rgb(170, 170, 170);
}

.input:focus {
  outline: none;
  border-inline: 2px solid #12B1D1;
}

/* 密码输入框包装 */
.password-wrapper {
  position: relative;
}

.password-toggle {
  position: absolute;
  right: 15px;
  top: 50%;
  transform: translateY(-50%);
  margin-top: 10px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  color: rgb(170, 170, 170);
  transition: color 0.2s;
}

.password-toggle:hover {
  color: #0099ff;
}

.toggle-icon {
  width: 18px;
  height: 18px;
}

/* 登录按钮 - Uiverse 风格 */
.login-button {
  display: block;
  width: 100%;
  font-weight: bold;
  background: linear-gradient(45deg, rgb(16, 137, 211) 0%, rgb(18, 177, 209) 100%);
  color: white;
  padding-block: 15px;
  margin: 20px auto;
  border-radius: 20px;
  box-shadow: rgba(133, 189, 215, 0.8784313725) 0px 20px 10px -15px;
  border: none;
  transition: all 0.2s ease-in-out;
  cursor: pointer;
  font-size: 16px;
}

.login-button:hover:not(:disabled) {
  transform: scale(1.03);
  box-shadow: rgba(133, 189, 215, 0.8784313725) 0px 23px 10px -20px;
}

.login-button:active:not(:disabled) {
  transform: scale(0.95);
  box-shadow: rgba(133, 189, 215, 0.8784313725) 0px 15px 10px -10px;
}

.login-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  display: inline-block;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 错误信息 */
.error-message {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 15px;
  background: #fef2f2;
  border-radius: 10px;
  font-size: 12px;
  color: #dc2626;
  margin-top: 10px;
  animation: shake 0.4s ease;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

/* 注册链接 */
.agreement {
  display: block;
  text-align: center;
  margin-top: 15px;
  font-size: 12px;
  color: rgb(170, 170, 170);
}

.agreement a {
  text-decoration: none;
  color: #0099ff;
  margin-left: 4px;
}

.agreement a:hover {
  text-decoration: underline;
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
  max-width: 400px;
  max-height: 90vh;
  overflow-y: auto;
  background: white;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #f3f4f6;
}

.modal-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

.close-btn {
  padding: 8px;
  color: #9ca3af;
  background: none;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #6b7280;
}

.register-form {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 表单组 */
.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-label {
  font-size: 13px;
  font-weight: 500;
  color: #374151;
}

.form-hint {
  font-size: 11px;
  color: #9ca3af;
  margin-top: 2px;
}

.optional {
  color: #9ca3af;
  font-weight: 400;
}

.modal-input {
  width: 100%;
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 14px;
  color: #1f2937;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.modal-input:focus {
  outline: none;
  border-color: #667eea;
  background: white;
  box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
}

.modal-input::placeholder {
  color: #9ca3af;
}

/* 角色选择器 */
.role-selector {
  display: flex;
  gap: 12px;
}

.role-option {
  flex: 1;
  padding: 14px 10px;
  border: 2px solid #e5e7eb;
  border-radius: 14px;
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
  background: rgba(102, 126, 234, 0.05);
  color: #667eea;
}

.role-option svg {
  width: 24px;
  height: 24px;
}

.role-name {
  font-size: 14px;
  font-weight: 600;
}

.role-desc {
  font-size: 10px;
  opacity: 0.8;
  text-align: center;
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
  transform: scale(0.9);
}

.modal-leave-to {
  opacity: 0;
}

.modal-leave-to .modal-content {
  transform: scale(0.9);
}

/* 响应式 */
@media (max-width: 480px) {
  .login-page {
    padding: 16px;
  }
  
  .login-container {
    gap: 24px;
  }
  
  .logo-icon {
    width: 64px;
    height: 64px;
    border-radius: 20px;
  }
  
  .logo-icon svg {
    width: 32px;
    height: 32px;
  }
  
  .logo-title {
    font-size: 28px;
  }
  
  .form-card {
    margin: 10px;
    padding: 20px 25px;
    border-radius: 30px;
  }
  
  .heading {
    font-size: 24px;
  }
  
  .input {
    padding: 12px 16px;
    border-radius: 16px;
  }
  
  .login-button {
    padding-block: 12px;
    border-radius: 16px;
  }

  .role-selector {
    flex-direction: column;
  }
  
  .role-option {
    flex-direction: row;
    justify-content: flex-start;
    gap: 12px;
  }
  
  .role-desc {
    text-align: left;
  }

  .modal-content {
    max-height: 85vh;
  }
  
  .register-form {
    padding: 20px;
  }
}
</style>
