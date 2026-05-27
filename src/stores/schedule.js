import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'

export const useScheduleStore = defineStore('schedule', () => {
  const schedules = ref([])
  const loading = ref(false)

  // 获取班级课表
  async function fetchByClass(classId) {
    loading.value = true
    try {
      const { data } = await api.get(`/schedules/class/${classId}`)
      schedules.value = data
      return data
    } finally {
      loading.value = false
    }
  }

  // 根据当前时间自动匹配课程
  async function matchSchedule(classId) {
    const { data } = await api.get('/schedules/match', { params: { class_id: classId } })
    return data
  }

  // 添加课表项 (admin)
  async function create(item) {
    const { data } = await api.post('/schedules', item)
    schedules.value.push(data)
    return data
  }

  // 更新课表项 (admin)
  async function update(id, item) {
    const { data } = await api.put(`/schedules/${id}`, item)
    const idx = schedules.value.findIndex(s => s.id === id)
    if (idx !== -1) schedules.value[idx] = data
    return data
  }

  // 删除课表项 (admin)
  async function remove(id) {
    await api.delete(`/schedules/${id}`)
    schedules.value = schedules.value.filter(s => s.id !== id)
  }

  // 清空某班级课表 (admin)
  async function clearByClass(classId) {
    await api.delete(`/schedules/class/${classId}`)
    schedules.value = []
  }

  // 批量导入 (admin)
  async function batchImport(classId, items) {
    const { data } = await api.post('/schedules/batch', { class_id: classId, items })
    return data
  }

  return {
    schedules,
    loading,
    fetchByClass,
    matchSchedule,
    create,
    update,
    remove,
    batchImport
  }
})
