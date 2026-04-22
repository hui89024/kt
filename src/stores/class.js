import { defineStore } from 'pinia'
import { ref } from 'vue'
import api from '@/api'

export const useClassStore = defineStore('class', () => {
  const classes = ref([])
  const currentClass = ref(null)
  const students = ref([])

  // 获取班级列表
  async function fetchClasses() {
    const { data } = await api.get('/classes')
    classes.value = data
    return data
  }

  // 获取班级详情
  async function fetchClass(id) {
    const { data } = await api.get(`/classes/${id}`)
    currentClass.value = data
    return data
  }

  // 创建班级
  async function createClass(name, description = '') {
    const { data } = await api.post('/classes', { name, description })
    classes.value.push(data)
    return data
  }

  // 更新班级
  async function updateClass(id, name, description) {
    const { data } = await api.put(`/classes/${id}`, { name, description })
    const index = classes.value.findIndex(c => c.id === id)
    if (index !== -1) classes.value[index] = data
    if (currentClass.value?.id === id) currentClass.value = data
    return data
  }

  // 删除班级
  async function deleteClass(id) {
    await api.delete(`/classes/${id}`)
    classes.value = classes.value.filter(c => c.id !== id)
    if (currentClass.value?.id === id) currentClass.value = null
  }

  // 获取学生列表
  async function fetchStudents(classId) {
    const { data } = await api.get(`/classes/${classId}/students`)
    students.value = data
    return data
  }

  // 添加学生
  async function addStudent(classId, name, studentNo = '') {
    const { data } = await api.post(`/classes/${classId}/students`, { name, student_no: studentNo })
    students.value.push(data)
    return data
  }

  // 批量导入学生
  async function batchImportStudents(classId, names) {
    const { data } = await api.post(`/classes/${classId}/students/batch`, { names })
    students.value.push(...data)
    return data
  }

  // 更新学生
  async function updateStudent(id, name, studentNo) {
    const { data } = await api.put(`/students/${id}`, { name, student_no: studentNo })
    const index = students.value.findIndex(s => s.id === id)
    if (index !== -1) students.value[index] = data
    return data
  }

  // 删除学生
  async function deleteStudent(id) {
    await api.delete(`/students/${id}`)
    students.value = students.value.filter(s => s.id !== id)
  }

  // 更新学生排序
  async function updateSort(classId, studentIds) {
    await api.put(`/classes/${classId}/students/sort`, { studentIds })
  }

  return {
    classes,
    currentClass,
    students,
    fetchClasses,
    fetchClass,
    createClass,
    updateClass,
    deleteClass,
    fetchStudents,
    addStudent,
    batchImportStudents,
    updateStudent,
    deleteStudent,
    updateSort
  }
})
