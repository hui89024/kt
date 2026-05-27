<template>
  <div class="page-container">
    <header class="page-header safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
        <button @click="router.push('/')" class="p-2 -ml-2 text-gray-600 dark:text-gray-300">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-xl font-bold text-gray-900 dark:text-white">课表管理</h1>
      </div>
    </header>

    <main class="page-content">
      <!-- 班级选择 -->
      <div class="mb-4">
        <label class="block text-sm font-medium text-gray-500 mb-2">选择班级</label>
        <select v-model="selectedClassId" @change="onClassChange" class="input">
          <option value="">-- 请选择班级 --</option>
          <option v-for="c in classStore.classes" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </div>

      <!-- 课表列表 -->
      <div v-if="selectedClassId" class="space-y-4">
        <!-- 添加按钮 -->
        <button @click="openAddModal" class="btn btn-primary w-full h-10 text-sm">
          + 添加课程
        </button>

        <div v-if="loading" class="text-center py-8 text-gray-500">加载中...</div>

        <div v-else-if="groupedSchedules.length === 0" class="card p-8 text-center text-gray-500">
          暂无课表，请点击上方按钮添加
        </div>

        <!-- 按星期分组展示 -->
        <div v-for="group in groupedSchedules" :key="group.day" class="card overflow-hidden">
          <div class="px-4 py-3 bg-gray-50 dark:bg-slate-700 font-semibold text-sm text-gray-700 dark:text-gray-200">
            {{ group.label }}
          </div>
          <div v-for="item in group.items" :key="item.id" class="px-4 py-3 border-t border-gray-100 dark:border-slate-700">
            <div class="flex items-center justify-between">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-1">
                  <span class="px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs rounded font-medium">{{ item.time_slot }}</span>
                  <span class="font-semibold text-gray-900 dark:text-white text-sm">{{ item.course_name }}</span>
                </div>
                <div class="flex items-center gap-3 text-xs text-gray-500">
                  <span v-if="item.location">📍 {{ item.location }}</span>
                  <span v-if="item.teacher_name">👨‍🏫 {{ item.teacher_name }}</span>
                  <span v-if="item.start_time && item.end_time" class="text-gray-400">🕐 {{ item.start_time.slice(0,5) }}-{{ item.end_time.slice(0,5) }}</span>
                </div>
              </div>
              <div class="flex items-center gap-1 ml-2">
                <button @click="editItem(item)" class="p-2 rounded-lg text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button @click="deleteItem(item)" class="p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="card p-8 text-center text-gray-500">
        请选择一个班级查看课表
      </div>
    </main>

    <!-- 添加/编辑弹窗 -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showModal" class="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 px-4 pb-safe-bottom" @click.self="closeModal">
          <div class="card w-full max-w-sm rounded-b-none sm:rounded-2xl p-6 animate-slide-up">
            <div class="flex items-center justify-between mb-5">
              <h2 class="text-lg font-bold text-gray-900 dark:text-white">
                {{ editing ? '编辑课程' : '添加课程' }}
              </h2>
              <button @click="closeModal" class="p-2 -mr-2 text-gray-400 hover:text-gray-600">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form @submit.prevent="saveItem" class="space-y-3">
              <div>
                <label class="block text-xs font-medium text-gray-500 mb-1">星期</label>
                <select v-model="form.day_of_week" class="input text-sm" required>
                  <option v-for="d in dayOptions" :key="d.value" :value="d.value">{{ d.label }}</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-medium text-gray-500 mb-1">节次</label>
                <select v-model="form.time_slot" @change="onSlotChange" class="input text-sm" required>
                  <option value="">-- 选择节次 --</option>
                  <option v-for="s in slotPresets" :key="s.slot" :value="s.slot">{{ s.slot }} ({{ s.label }})</option>
                  <option value="custom">自定义时间段</option>
                </select>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-medium text-gray-500 mb-1">开始时间</label>
                  <input v-model="form.start_time" type="time" class="input text-sm" required />
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-500 mb-1">结束时间</label>
                  <input v-model="form.end_time" type="time" class="input text-sm" required />
                </div>
              </div>

              <div>
                <label class="block text-xs font-medium text-gray-500 mb-1">课程名称</label>
                <input v-model="form.course_name" type="text" class="input text-sm" placeholder="如：信息安全风险评估" required />
              </div>

              <div>
                <label class="block text-xs font-medium text-gray-500 mb-1">上课地点</label>
                <input v-model="form.location" type="text" class="input text-sm" placeholder="如：修德楼109" />
              </div>

              <div>
                <label class="block text-xs font-medium text-gray-500 mb-1">上课教师</label>
                <input v-model="form.teacher_name" type="text" class="input text-sm" placeholder="如：管清超" />
              </div>

              <div class="flex gap-3 pt-2">
                <button type="button" @click="closeModal" class="btn btn-secondary flex-1 h-10 text-sm">取消</button>
                <button type="submit" class="btn btn-primary flex-1 h-10 text-sm" :disabled="saving">
                  {{ saving ? '保存中...' : '保存' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useClassStore } from '@/stores/class'
import { useScheduleStore } from '@/stores/schedule'

const router = useRouter()
const authStore = useAuthStore()
const classStore = useClassStore()
const scheduleStore = useScheduleStore()

const selectedClassId = ref('')
const loading = ref(false)
const showModal = ref(false)
const editing = ref(null)
const saving = ref(false)

const dayOptions = [
  { value: 1, label: '周一' },
  { value: 2, label: '周二' },
  { value: 3, label: '周三' },
  { value: 4, label: '周四' },
  { value: 5, label: '周五' },
  { value: 6, label: '周六' },
  { value: 7, label: '周日' }
]

const slotPresets = [
  { slot: '1-2节', label: '8:00-9:40', start: '08:00', end: '09:40' },
  { slot: '3-4节', label: '10:00-11:40', start: '10:00', end: '11:40' },
  { slot: '5-6节', label: '14:00-15:40', start: '14:00', end: '15:40' },
  { slot: '7-8节', label: '16:00-17:40', start: '16:00', end: '17:40' }
]

const form = ref({
  day_of_week: 1,
  time_slot: '',
  course_name: '',
  location: '',
  teacher_name: '',
  start_time: '',
  end_time: ''
})

// 按星期分组
const groupedSchedules = computed(() => {
  const groups = []
  for (const d of dayOptions) {
    const items = scheduleStore.schedules.filter(s => s.day_of_week === d.value)
    if (items.length) {
      groups.push({ day: d.value, label: d.label, items })
    }
  }
  return groups
})

function onSlotChange() {
  const slot = slotPresets.find(s => s.slot === form.value.time_slot)
  if (slot) {
    form.value.start_time = slot.start
    form.value.end_time = slot.end
  }
}

function onClassChange() {
  if (selectedClassId.value) {
    loadSchedules()
  }
}

async function loadSchedules() {
  loading.value = true
  try {
    await scheduleStore.fetchByClass(selectedClassId.value)
  } finally {
    loading.value = false
  }
}

function openAddModal() {
  editing.value = null
  form.value = {
    day_of_week: new Date().getDay() === 0 ? 7 : new Date().getDay(),
    time_slot: '',
    course_name: '',
    location: '',
    teacher_name: authStore.user?.name || '',
    start_time: '',
    end_time: ''
  }
  showModal.value = true
}

function editItem(item) {
  editing.value = item
  form.value = {
    day_of_week: item.day_of_week,
    time_slot: item.time_slot,
    course_name: item.course_name,
    location: item.location || '',
    teacher_name: item.teacher_name || '',
    start_time: item.start_time || '',
    end_time: item.end_time || ''
  }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editing.value = null
}

async function saveItem() {
  saving.value = true
  try {
    const data = {
      class_id: selectedClassId.value,
      ...form.value
    }
    if (editing.value) {
      await scheduleStore.update(editing.value.id, data)
    } else {
      await scheduleStore.create(data)
    }
    closeModal()
  } catch (e) {
    alert(e.response?.data?.error || '保存失败')
  } finally {
    saving.value = false
  }
}

async function deleteItem(item) {
  if (!confirm(`确定删除「${item.course_name}」(${item.time_slot})？`)) return
  try {
    await scheduleStore.remove(item.id)
  } catch (e) {
    alert(e.response?.data?.error || '删除失败')
  }
}

onMounted(async () => {
  await classStore.fetchClasses()
})
</script>
