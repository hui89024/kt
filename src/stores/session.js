import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'

export const useSessionStore = defineStore('session', () => {
  const sessions = ref([])
  const currentSession = ref(null)
  const records = ref([])

  // 创建点名场次
  async function createSession({ classId, title = '', date = null, location = '', subject = '', course_time = '', teacher_name = '' }) {
    const { data } = await api.post('/sessions', {
      class_id: classId,
      title,
      date: date || new Date().toISOString().split('T')[0],
      location,
      subject,
      course_time,
      teacher_name
    })
    currentSession.value = data
    return data
  }

  // 获取历史记录列表
  async function fetchSessions(classId = null) {
    const params = classId ? { class_id: classId } : {}
    const { data } = await api.get('/sessions', { params })
    sessions.value = Array.isArray(data) ? data : []
    return data
  }

  // 获取场次详情
  async function fetchSession(id) {
    const { data } = await api.get(`/sessions/${id}`)
    currentSession.value = data
    return data
  }

  // 结束场次
  async function finishSession(id) {
    const { data } = await api.put(`/sessions/${id}`, { status: 'finished' })
    const index = sessions.value.findIndex(s => s.id === id)
    if (index !== -1) sessions.value[index] = data
    if (currentSession.value?.id === id) currentSession.value = data
    return data
  }

  // 删除场次
  async function deleteSession(id) {
    await api.delete(`/sessions/${id}`)
    sessions.value = sessions.value.filter(s => s.id !== id)
    if (currentSession.value?.id === id) currentSession.value = null
  }

  // 提交出勤记录
  async function submitRecords(sessionId, recordsData) {
    const { data } = await api.post(`/sessions/${sessionId}/records`, { records: recordsData })
    records.value = data
    return data
  }

  // 获取场次出勤明细
  async function fetchRecords(sessionId) {
    const { data } = await api.get(`/sessions/${sessionId}/records`)
    records.value = data
    return data
  }

  // 更新单条记录
  async function updateRecord(id, status, note = '') {
    const { data } = await api.put(`/records/${id}`, { status, note })
    const index = records.value.findIndex(r => r.id === id)
    if (index !== -1) records.value[index] = data
    return data
  }

  // 获取指定场次的考勤记录（不更新 store）
  async function fetchRecordsBySession(sessionId) {
    const { data } = await api.get(`/sessions/${sessionId}/records`)
    return data
  }

  return {
    sessions,
    currentSession,
    records,
    createSession,
    fetchSessions,
    fetchSession,
    finishSession,
    deleteSession,
    submitRecords,
    fetchRecords,
    fetchRecordsBySession,
    updateRecord
  }
})
