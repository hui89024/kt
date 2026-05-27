import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'

export const useTimeSlotStore = defineStore('timeSlot', () => {
  const timeSlots = ref([])
  const loading = ref(false)

  // 获取班级节次配置（如果后端无数据会自动初始化默认8节）
  async function fetchByClass(classId) {
    loading.value = true
    try {
      const { data } = await api.get(`/time-slots/class/${classId}`)
      timeSlots.value = data
      return data
    } finally {
      loading.value = false
    }
  }

  // 批量设置节次（先清空再写入）
  async function batchSet(classId, items) {
    const { data } = await api.post('/time-slots/batch', { class_id: classId, items })
    timeSlots.value = data
    return data
  }

  // 添加节次
  async function create(item) {
    const { data } = await api.post('/time-slots', item)
    timeSlots.value.push(data)
    return data
  }

  // 更新节次
  async function update(id, item) {
    const { data } = await api.put(`/time-slots/${id}`, item)
    const idx = timeSlots.value.findIndex(s => s.id === id)
    if (idx !== -1) timeSlots.value[idx] = data
    return data
  }

  // 删除节次
  async function remove(id) {
    await api.delete(`/time-slots/${id}`)
    timeSlots.value = timeSlots.value.filter(s => s.id !== id)
  }

  return {
    timeSlots,
    loading,
    fetchByClass,
    batchSet,
    create,
    update,
    remove
  }
})
