import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/api'

export const usePhoneDutyStore = defineStore('phoneDuty', () => {
  const duties = ref([])
  const currentDuty = ref(null)
  const today = ref('')

  // 当前值班人
  const currentPerson = computed(() => currentDuty.value || null)

  // 待执行列表
  const pendingDuties = computed(() => {
    return duties.value.filter(d => d.status === 'pending')
  })

  // 已完成列表
  const completedDuties = computed(() => {
    return duties.value.filter(d => d.status === 'completed')
  })

  // 请假/跳过列表
  const leaveDuties = computed(() => {
    return duties.value.filter(d => d.status === 'leave' || d.status === 'skipped')
  })

  // 获取某班级今天的值班信息
  async function fetchDuty(classId) {
    const { data } = await api.get(`/phone-duty/class/${classId}`)
    duties.value = data.duties
    currentDuty.value = data.currentDuty
    today.value = data.today
    return data
  }

  // 初始化某班级今天的值班名单
  async function initDuty(classId) {
    const { data } = await api.post(`/phone-duty/class/${classId}/init`)
    duties.value = data.duties
    currentDuty.value = data.currentDuty
    today.value = data.today
    return data
  }

  // 更新值班状态（返回更新后的完整数据）
  async function updateDutyStatus(dutyId, status) {
    const { data } = await api.put(`/phone-duty/${dutyId}`, { status })
    duties.value = data.duties
    currentDuty.value = data.currentDuty
    return data
  }

  // 重置某班级今天的值班（回到第一个人）
  async function resetDuty(classId) {
    const { data } = await api.post(`/phone-duty/class/${classId}/reset`)
    duties.value = data.duties
    currentDuty.value = data.currentDuty
    today.value = data.today
    return data
  }

  // 回退到指定值班人（从该人开始继续轮转）
  async function rollbackDuty(classId, dutyId) {
    const { data } = await api.put(`/phone-duty/class/${classId}/rollback`, { dutyId })
    duties.value = data.duties
    currentDuty.value = data.currentDuty
    return data
  }

  // 获取值班历史
  async function fetchHistory(classId, days = 7) {
    const { data } = await api.get(`/phone-duty/class/${classId}/history?days=${days}`)
    return data
  }

  // 获取所有班级值班历史
  async function fetchAllHistory(days = 30) {
    const { data } = await api.get(`/phone-duty/history?days=${days}`)
    return Array.isArray(data) ? data : []
  }

  return {
    duties,
    currentDuty,
    today,
    currentPerson,
    pendingDuties,
    completedDuties,
    leaveDuties,
    fetchDuty,
    initDuty,
    updateDutyStatus,
    resetDuty,
    rollbackDuty,
    fetchHistory,
    fetchAllHistory
  }
})
