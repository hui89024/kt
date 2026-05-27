<template>
  <div class="page-container bg-gray-50 dark:bg-slate-900 min-h-screen">
    <header class="page-header safe-area-top bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 sticky top-0 z-10">
      <div class="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <div class="flex-1">
          <h1 class="text-lg font-bold text-gray-900 dark:text-white">课表管理</h1>
        </div>
        <select v-if="classStore.classes.length > 0" v-model="selectedClassId" @change="onClassChange" class="input text-sm py-1.5 w-auto max-w-[180px]">
          <option v-for="c in classStore.classes" :key="c.id" :value="c.id">{{ c.name }}</option>
        </select>
      </div>
      <div class="max-w-6xl mx-auto px-4 flex border-b border-gray-200 dark:border-slate-700">
        <button v-for="tab in tabs" :key="tab.key"
          :class="['px-4 py-2.5 text-sm border-b-2 transition-colors -mb-px',
            activeTab === tab.key
              ? 'border-blue-500 text-blue-600 dark:text-blue-400 font-medium'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300']"
          @click="activeTab = tab.key"
        >{{ tab.label }}</button>
      </div>
    </header>

    <main class="page-content max-w-6xl mx-auto px-4 py-4">
      <div v-if="!selectedClassId" class="bg-white dark:bg-slate-800 rounded-xl p-8 text-center shadow-sm">
        <p class="text-gray-500">请先在顶部选择班级</p>
      </div>

      <!-- 课表设置 -->
      <template v-else-if="activeTab === 'setting'">
        <div class="flex items-center justify-between mb-3">
          <button @click="showSlotModal = true" class="inline-flex items-center gap-1.5 text-xs text-blue-500 hover:text-blue-600">
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
            节次设置（{{ slots.length }}节）
          </button>
          <button @click="openBatchModal" class="px-3 py-1.5 text-xs font-medium bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors">
            批量设置
          </button>
        </div>

        <div v-if="slotsLoading" class="text-center py-8 text-gray-400 text-sm">加载中...</div>

        <div v-else class="bg-white dark:bg-slate-800 rounded-xl shadow-sm overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full border-collapse text-sm" :style="{ minWidth: (weekDays.length * 100 + 100) + 'px' }">
              <thead>
                <tr class="bg-gray-50 dark:bg-slate-700/60">
                  <th class="py-2.5 px-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 w-[100px] border-b border-r border-gray-200 dark:border-slate-600 sticky left-0 bg-gray-50 dark:bg-slate-700/60 z-[1]">节次</th>
                  <th v-for="day in weekDays" :key="day.value"
                    class="py-2.5 px-1 text-center text-xs font-semibold text-gray-600 dark:text-gray-300 border-b border-r last:border-r-0 border-gray-200 dark:border-slate-600"
                  >{{ day.label }}</th>
                </tr>
              </thead>
              <tbody>
                <template v-for="(group, gIdx) in periodGroups" :key="gIdx">
                  <tr v-if="group.label" class="bg-gray-50/80 dark:bg-slate-700/30">
                    <td :colspan="weekDays.length + 1" class="py-1.5 px-3 text-xs font-medium text-gray-400 dark:text-gray-500 border-b border-gray-200 dark:border-slate-600 sticky left-0 bg-gray-50/80 dark:bg-slate-700/30 z-[1]">
                      {{ group.label }}
                    </td>
                  </tr>
                  <tr v-for="slot in group.items" :key="slot.id">
                    <td class="py-0 px-2 align-top border-b border-r border-gray-100 dark:border-slate-700 sticky left-0 bg-white dark:bg-slate-800 z-[1]">
                      <div class="py-2">
                        <div class="text-xs font-semibold text-gray-700 dark:text-gray-300 leading-tight">{{ slot.name }}</div>
                        <div class="text-[10px] text-gray-400 mt-0.5 leading-tight tabular-nums">{{ slot.start_time?.slice(0,5) }}-{{ slot.end_time?.slice(0,5) }}</div>
                      </div>
                    </td>
                    <td v-for="day in weekDays" :key="day.value"
                      class="border-b border-r last:border-r-0 border-gray-100 dark:border-slate-700 cursor-pointer transition-colors align-top"
                      @click="openCell(day.value, slot)"
                    >
                      <div :class="[
                        'm-0.5 p-1.5 rounded-md min-h-[48px] flex flex-col justify-center transition-all',
                        getCellData(day.value, slot.id)
                          ? 'bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30'
                          : 'hover:bg-gray-50 dark:hover:bg-slate-700/30'
                      ]">
                        <template v-if="getCellData(day.value, slot.id)">
                          <div class="text-xs font-semibold text-blue-700 dark:text-blue-300 truncate leading-tight">{{ getCellData(day.value, slot.id).course_name }}</div>
                          <div class="text-[10px] text-gray-400 truncate leading-tight mt-0.5">{{ getCellData(day.value, slot.id).location }}</div>
                          <div v-if="getCellData(day.value, slot.id).teacher_name" class="text-[10px] text-gray-400 truncate leading-tight">{{ getCellData(day.value, slot.id).teacher_name }}</div>
                        </template>
                        <template v-else>
                          <div class="flex items-center justify-center h-full opacity-0 hover:opacity-100 transition-opacity">
                            <svg class="w-4 h-4 text-gray-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                            </svg>
                          </div>
                        </template>
                      </div>
                    </td>
                  </tr>
                </template>
              </tbody>
            </table>
          </div>
        </div>
      </template>

      <!-- 课表分享 -->
      <template v-else-if="activeTab === 'share'">
        <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-5">
          <h3 class="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-3">{{ selectedClassName }} 课表</h3>
          <pre class="bg-gray-50 dark:bg-slate-700 rounded-lg p-4 text-xs text-gray-700 dark:text-gray-300 whitespace-pre-wrap font-mono leading-relaxed">{{ shareText }}</pre>
          <button @click="copyShareText" class="mt-3 btn btn-primary h-9 text-sm w-full">
            {{ copySuccess ? '已复制' : '复制课表文本' }}
          </button>
        </div>
      </template>

      <!-- 课表模板 -->
      <template v-else-if="activeTab === 'template'">
        <div class="space-y-3">
          <p class="text-xs text-gray-500">选择模板快速填充课表（会覆盖同位置已有课程）</p>
          <div class="grid gap-3">
            <div v-for="tpl in templates" :key="tpl.name" class="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-4">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="text-sm font-semibold text-gray-800 dark:text-gray-200">{{ tpl.name }}</h3>
                  <p class="text-xs text-gray-400 mt-0.5">{{ tpl.desc }}</p>
                </div>
                <button @click="applyTemplate(tpl)" class="px-3 py-1.5 text-xs font-medium bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors" :disabled="applying">
                  {{ applying ? '应用中...' : '应用' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- 清空课表 -->
      <template v-else-if="activeTab === 'clear'">
        <div class="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-5 text-center">
          <div class="py-6">
            <svg class="w-12 h-12 mx-auto text-red-300 dark:text-red-700 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            <h3 class="text-base font-semibold text-gray-800 dark:text-gray-200 mb-1">清空课表</h3>
            <p class="text-sm text-gray-500 mb-4">将删除「{{ selectedClassName }}」的所有课表数据，此操作不可恢复</p>
            <button @click="clearSchedule" class="px-6 py-2 text-sm font-medium bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors" :disabled="clearing">
              {{ clearing ? '清空中...' : '确认清空' }}
            </button>
          </div>
        </div>
      </template>
    </main>

    <!-- 节次设置弹窗 -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showSlotModal" class="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50 px-4 pb-safe-bottom" @click.self="showSlotModal = false">
          <div class="bg-white dark:bg-slate-800 w-full max-w-md rounded-t-2xl sm:rounded-2xl p-5 shadow-xl animate-slide-up max-h-[85vh] flex flex-col">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-base font-bold text-gray-900 dark:text-white">节次设置</h2>
              <button @click="showSlotModal = false" class="p-1.5 -mr-1.5 text-gray-400 hover:text-gray-600 rounded-lg">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div class="flex-1 overflow-y-auto -mx-5 px-5 space-y-2">
              <div v-for="(slot, idx) in slotFormItems" :key="idx" class="flex items-center gap-2 p-2 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                <div class="flex-1 grid grid-cols-[1fr_70px_70px] gap-2 items-center">
                  <input v-model="slot.name" type="text" class="input text-xs py-1.5" placeholder="节次名" />
                  <input v-model="slot.start_time" type="time" class="input text-xs py-1.5" />
                  <input v-model="slot.end_time" type="time" class="input text-xs py-1.5" />
                </div>
                <button @click="removeSlotItem(idx)" class="p-1 text-gray-400 hover:text-red-500 transition-colors" :disabled="slotFormItems.length <= 1">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div class="pt-3 space-y-3">
              <button @click="addSlotItem" class="w-full py-2 text-xs font-medium text-blue-500 border border-dashed border-blue-300 dark:border-blue-700 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors">
                + 添加节次
              </button>
              <div class="flex gap-3">
                <button @click="resetSlotDefaults" class="btn btn-secondary flex-1 h-9 text-sm">恢复默认</button>
                <button @click="saveSlots" class="btn btn-primary flex-1 h-9 text-sm" :disabled="saving">
                  {{ saving ? '保存中...' : '保存' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 单元格编辑弹窗 -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showModal" class="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50 px-4 pb-safe-bottom" @click.self="closeModal">
          <div class="bg-white dark:bg-slate-800 w-full max-w-sm rounded-t-2xl sm:rounded-2xl p-5 shadow-xl animate-slide-up">
            <div class="flex items-center justify-between mb-4">
              <div>
                <h2 class="text-base font-bold text-gray-900 dark:text-white">{{ existingItem ? '编辑课程' : '添加课程' }}</h2>
                <p class="text-xs text-gray-400 mt-0.5">{{ currentSlotLabel }}</p>
              </div>
              <button @click="closeModal" class="p-1.5 -mr-1.5 text-gray-400 hover:text-gray-600 rounded-lg">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form @submit.prevent="saveItem" class="space-y-3">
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
              <div class="flex gap-2 pt-2">
                <button v-if="existingItem" type="button" @click="removeCurrent" class="px-3 h-9 text-sm text-red-600 border border-red-300 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">删除</button>
                <div class="flex-1"></div>
                <button type="button" @click="closeModal" class="btn btn-secondary h-9 text-sm px-4">取消</button>
                <button type="submit" class="btn btn-primary h-9 text-sm px-4" :disabled="saving">{{ saving ? '保存中...' : '保存' }}</button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- 批量设置弹窗 -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showBatchModal" class="fixed inset-0 bg-black/40 flex items-end sm:items-center justify-center z-50 px-4 pb-safe-bottom" @click.self="showBatchModal = false">
          <div class="bg-white dark:bg-slate-800 w-full max-w-md rounded-t-2xl sm:rounded-2xl p-5 shadow-xl animate-slide-up max-h-[85vh] overflow-y-auto">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-base font-bold text-gray-900 dark:text-white">批量设置</h2>
              <button @click="showBatchModal = false" class="p-1.5 -mr-1.5 text-gray-400 hover:text-gray-600 rounded-lg">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form @submit.prevent="saveBatch" class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-gray-500 mb-2">选择星期</label>
                <div class="flex flex-wrap gap-2">
                  <label v-for="d in weekDays" :key="d.value"
                    :class="['px-3 py-1.5 text-xs rounded-lg border cursor-pointer transition-colors',
                      batchForm.days.includes(d.value)
                        ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 font-medium'
                        : 'bg-white dark:bg-slate-700 border-gray-200 dark:border-slate-600 text-gray-600 dark:text-gray-300']"
                  >
                    <input type="checkbox" :value="d.value" v-model="batchForm.days" class="sr-only" />
                    {{ d.label }}
                  </label>
                </div>
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-500 mb-2">选择节次</label>
                <div class="flex flex-wrap gap-2">
                  <label v-for="slot in slots" :key="slot.id"
                    :class="['px-3 py-1.5 text-xs rounded-lg border cursor-pointer transition-colors',
                      batchForm.slotIds.includes(slot.id)
                        ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 font-medium'
                        : 'bg-white dark:bg-slate-700 border-gray-200 dark:border-slate-600 text-gray-600 dark:text-gray-300']"
                  >
                    <input type="checkbox" :value="slot.id" v-model="batchForm.slotIds" class="sr-only" />
                    {{ slot.name }}
                  </label>
                </div>
                <div class="flex gap-2 mt-2">
                  <button type="button" @click="batchForm.slotIds = slots.map(s=>s.id)" class="text-[10px] text-blue-500 hover:underline">全选</button>
                  <button type="button" @click="batchForm.slotIds = []" class="text-[10px] text-gray-400 hover:underline">清空</button>
                </div>
              </div>
              <div>
                <label class="block text-xs font-medium text-gray-500 mb-1">课程名称</label>
                <input v-model="batchForm.course_name" type="text" class="input text-sm" placeholder="如：信息安全风险评估" required />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-medium text-gray-500 mb-1">上课地点</label>
                  <input v-model="batchForm.location" type="text" class="input text-sm" placeholder="如：修德楼109" />
                </div>
                <div>
                  <label class="block text-xs font-medium text-gray-500 mb-1">上课教师</label>
                  <input v-model="batchForm.teacher_name" type="text" class="input text-sm" placeholder="如：管清超" />
                </div>
              </div>
              <div class="flex gap-3 pt-2">
                <button type="button" @click="showBatchModal = false" class="btn btn-secondary flex-1 h-9 text-sm">取消</button>
                <button type="submit" class="btn btn-primary flex-1 h-9 text-sm" :disabled="saving">{{ saving ? '设置中...' : '确认设置' }}</button>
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
import { useTimeSlotStore } from '@/stores/timeSlot'

const router = useRouter()
const authStore = useAuthStore()
const classStore = useClassStore()
const scheduleStore = useScheduleStore()
const timeSlotStore = useTimeSlotStore()

const weekDays = [
  { value: 1, label: '周一' },
  { value: 2, label: '周二' },
  { value: 3, label: '周三' },
  { value: 4, label: '周四' },
  { value: 5, label: '周五' }
]

const tabs = [
  { key: 'setting', label: '课表设置' },
  { key: 'share', label: '课表分享' },
  { key: 'template', label: '课表模板' },
  { key: 'clear', label: '清空课表' }
]

const DEFAULT_SLOT_ITEMS = [
  { name: '1(第1~2节)', start_time: '08:30', end_time: '09:50' },
  { name: '2(第3~4节)', start_time: '10:10', end_time: '11:30' },
  { name: '3(第5节)', start_time: '11:40', end_time: '12:20' },
  { name: '4(第6节)', start_time: '12:20', end_time: '13:00' },
  { name: '5(第7~8节)', start_time: '14:20', end_time: '15:40' },
  { name: '6(第9~10节)', start_time: '16:00', end_time: '17:20' },
  { name: '7(第11~12节)', start_time: '17:30', end_time: '18:50' },
  { name: '8(第13~14节)', start_time: '19:00', end_time: '20:20' },
  { name: '9(第15~16节)', start_time: '20:40', end_time: '22:00' }
]

// ---- 状态 ----
const activeTab = ref('setting')
const selectedClassId = ref('')
const showModal = ref(false)
const showBatchModal = ref(false)
const showSlotModal = ref(false)
const editingDay = ref(null)
const editingSlot = ref(null) // 当前编辑的 timeSlot 对象
const saving = ref(false)
const applying = ref(false)
const clearing = ref(false)
const copySuccess = ref(false)
const slotsLoading = ref(false)

const form = ref({ course_name: '', location: '', teacher_name: '' })
const batchForm = ref({ days: [], slotIds: [], course_name: '', location: '', teacher_name: '' })
const slotFormItems = ref([])

// ---- 计算属性 ----
const selectedClassName = computed(() => {
  const c = classStore.classes.find(c => c.id == selectedClassId.value)
  return c?.name || ''
})

const slots = computed(() => timeSlotStore.timeSlots)

// 按上午/下午自动分组
const periodGroups = computed(() => {
  const allSlots = slots.value
  if (!allSlots.length) return []

  const morning = allSlots.filter(s => s.start_time < '11:40')
  const noon = allSlots.filter(s => s.start_time >= '11:40' && s.start_time < '14:00')
  const afternoon = allSlots.filter(s => s.start_time >= '14:00' && s.start_time < '17:30')
  const evening = allSlots.filter(s => s.start_time >= '17:30' && s.start_time < '19:00')
  const night = allSlots.filter(s => s.start_time >= '19:00')

  const groups = []
  if (morning.length) groups.push({ label: '上午', items: morning })
  if (noon.length) groups.push({ label: '中午', items: noon })
  if (afternoon.length) groups.push({ label: '下午', items: afternoon })
  if (evening.length) groups.push({ label: '傍晚', items: evening })
  if (night.length) groups.push({ label: '晚上', items: night })
  if (groups.length === 0) groups.push({ label: '', items: allSlots })
  return groups
})

// 单元格映射：key = "dayOfWeek-slotId"
const cellMap = computed(() => {
  const map = {}
  for (const s of scheduleStore.schedules) {
    // 用 time_slot 字段匹配：找到对应 slot
    const matchedSlot = slots.value.find(sl => sl.name === s.time_slot)
    if (matchedSlot) {
      map[`${s.day_of_week}-${matchedSlot.id}`] = s
    }
  }
  return map
})

function getCellData(dayOfWeek, slotId) {
  return cellMap.value[`${dayOfWeek}-${slotId}`] || null
}

const currentSlotLabel = computed(() => {
  if (!editingDay.value || !editingSlot.value) return ''
  const day = weekDays.find(d => d.value === editingDay.value)?.label || ''
  const s = editingSlot.value
  return `${day} · ${s.name} (${(s.start_time||'').slice(0,5)}-${(s.end_time||'').slice(0,5)})`
})

const existingItem = computed(() => {
  if (!editingDay.value || !editingSlot.value) return null
  return getCellData(editingDay.value, editingSlot.value.id)
})

const shareText = computed(() => {
  if (!selectedClassName.value) return '暂无课表'
  const lines = [`📋 ${selectedClassName.value} 课表\n`]
  for (const day of weekDays) {
    const dayItems = []
    for (const slot of slots.value) {
      const item = getCellData(day.value, slot.id)
      if (item) {
        dayItems.push(`  ${slot.name} ${item.course_name} ${item.location || ''} ${item.teacher_name || ''}`)
      }
    }
    lines.push(dayItems.length ? `${day.label}：\n` + dayItems.join('\n') : `${day.label}：无课`)
  }
  return lines.join('\n')
})

// 课表模板
const templates = [
  { name: '全天课程', desc: '周一至周五，所有节次同一门课' },
  { name: '上午课程', desc: '周一至周五，12点前的节次' },
  { name: '下午课程', desc: '周一至周五，12点后的节次' }
]

// ---- 方法 ----
function onClassChange() {
  loadData()
}

async function loadData() {
  if (!selectedClassId.value) return
  slotsLoading.value = true
  try {
    await Promise.all([
      timeSlotStore.fetchByClass(selectedClassId.value),
      scheduleStore.fetchByClass(selectedClassId.value)
    ])
  } finally {
    slotsLoading.value = false
  }
}

function openCell(dayOfWeek, slot) {
  editingDay.value = dayOfWeek
  editingSlot.value = slot
  const item = getCellData(dayOfWeek, slot.id)
  form.value = item
    ? { course_name: item.course_name, location: item.location || '', teacher_name: item.teacher_name || '' }
    : { course_name: '', location: '', teacher_name: authStore.user?.name || '' }
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingDay.value = null
  editingSlot.value = null
}

function openBatchModal() {
  batchForm.value = { days: [], slotIds: [], course_name: '', location: '', teacher_name: authStore.user?.name || '' }
  showBatchModal.value = true
}

async function saveItem() {
  saving.value = true
  try {
    const s = editingSlot.value
    const data = {
      class_id: parseInt(selectedClassId.value),
      day_of_week: editingDay.value,
      time_slot: s.name,
      start_time: s.start_time,
      end_time: s.end_time,
      ...form.value
    }
    if (existingItem.value) {
      await scheduleStore.update(existingItem.value.id, data)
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

async function removeCurrent() {
  if (!existingItem.value) return
  if (!confirm(`确定删除「${existingItem.value.course_name}」？`)) return
  try {
    await scheduleStore.remove(existingItem.value.id)
    closeModal()
  } catch (e) {
    alert(e.response?.data?.error || '删除失败')
  }
}

async function saveBatch() {
  if (batchForm.value.days.length === 0) return alert('请选择至少一个星期')
  if (batchForm.value.slotIds.length === 0) return alert('请选择至少一个节次')

  saving.value = true
  try {
    for (const day of batchForm.value.days) {
      for (const slotId of batchForm.value.slotIds) {
        const slot = slots.value.find(s => s.id === slotId)
        if (!slot) continue
        const data = {
          class_id: parseInt(selectedClassId.value),
          day_of_week: parseInt(day),
          time_slot: slot.name,
          start_time: slot.start_time,
          end_time: slot.end_time,
          course_name: batchForm.value.course_name,
          location: batchForm.value.location || '',
          teacher_name: batchForm.value.teacher_name || ''
        }
        const exist = getCellData(parseInt(day), slotId)
        if (exist) {
          await scheduleStore.update(exist.id, data)
        } else {
          await scheduleStore.create(data)
        }
      }
    }
    showBatchModal.value = false
  } catch (e) {
    alert(e.response?.data?.error || '批量设置失败')
  } finally {
    saving.value = false
  }
}

async function applyTemplate(tpl) {
  const course = prompt('请输入课程名称')
  if (!course) return
  const location = prompt('上课地点（可留空）') || ''
  const teacher = prompt('上课教师（可留空）') || authStore.user?.name || ''

  applying.value = true
  try {
    const targetSlots = tpl.name === '上午课程'
      ? slots.value.filter(s => s.start_time < '12:00')
      : tpl.name === '下午课程'
        ? slots.value.filter(s => s.start_time >= '12:00')
        : slots.value

    const items = []
    for (let day = 1; day <= 5; day++) {
      for (const slot of targetSlots) {
        items.push({
          class_id: parseInt(selectedClassId.value),
          day_of_week: day,
          time_slot: slot.name,
          start_time: slot.start_time,
          end_time: slot.end_time,
          course_name: course,
          location,
          teacher_name: teacher
        })
      }
    }
    await scheduleStore.batchImport(parseInt(selectedClassId.value), items)
    await loadData()
    alert('模板应用成功！')
  } catch (e) {
    alert(e.response?.data?.error || '应用模板失败')
  } finally {
    applying.value = false
  }
}

async function clearSchedule() {
  if (!confirm(`确定清空「${selectedClassName.value}」的所有课表？此操作不可恢复！`)) return
  clearing.value = true
  try {
    await scheduleStore.clearByClass(selectedClassId.value)
    alert('课表已清空')
  } catch (e) {
    alert(e.response?.data?.error || '清空失败')
  } finally {
    clearing.value = false
  }
}

// ---- 节次设置 ----
function openSlotModal() {
  // 初始化表单为当前 slots 的副本
  slotFormItems.value = slots.value.map(s => ({
    name: s.name,
    start_time: (s.start_time || '').slice(0, 5),
    end_time: (s.end_time || '').slice(0, 5)
  }))
  if (slotFormItems.value.length === 0) resetSlotDefaults()
  showSlotModal.value = true
}

function addSlotItem() {
  const last = slotFormItems.value[slotFormItems.value.length - 1]
  const num = slotFormItems.value.length + 1
  slotFormItems.value.push({
    name: `第${num}节`,
    start_time: last ? last.end_time : '08:00',
    end_time: ''
  })
}

function removeSlotItem(idx) {
  slotFormItems.value.splice(idx, 1)
}

function resetSlotDefaults() {
  slotFormItems.value = DEFAULT_SLOT_ITEMS.map(s => ({ ...s }))
}

async function saveSlots() {
  // 校验
  for (const item of slotFormItems.value) {
    if (!item.name || !item.start_time || !item.end_time) {
      return alert('请填写完整的节次名称和时间')
    }
    if (item.start_time >= item.end_time) {
      return alert(`「${item.name}」的开始时间必须早于结束时间`)
    }
  }
  saving.value = true
  try {
    await timeSlotStore.batchSet(selectedClassId.value, slotFormItems.value)
    showSlotModal.value = false
  } catch (e) {
    alert(e.response?.data?.error || '保存节次失败')
  } finally {
    saving.value = false
  }
}

async function copyShareText() {
  try {
    await navigator.clipboard.writeText(shareText.value)
    copySuccess.value = true
    setTimeout(() => { copySuccess.value = false }, 2000)
  } catch {
    const ta = document.createElement('textarea')
    ta.value = shareText.value
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    copySuccess.value = true
    setTimeout(() => { copySuccess.value = false }, 2000)
  }
}

// 监听节次设置弹窗打开
import { watch } from 'vue'
watch(showSlotModal, (val) => {
  if (val) openSlotModal()
})

onMounted(async () => {
  await classStore.fetchClasses()
  if (classStore.classes.length > 0) {
    selectedClassId.value = classStore.classes[0].id
    loadData()
  }
})
</script>
