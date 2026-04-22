<template>
  <div class="page-container">
    <header class="page-header safe-area-top">
      <div class="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
        <button @click="router.back()" class="p-2 -ml-2 text-gray-600 dark:text-gray-300">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 class="text-xl font-bold text-gray-900 dark:text-white">班级统计</h1>
      </div>
    </header>

    <main class="page-content">
      <div v-if="loading" class="space-y-6">
        <div class="card p-6 animate-pulse">
          <div class="h-64 bg-gray-200 dark:bg-slate-700 rounded"></div>
        </div>
      </div>
      
      <div v-else class="space-y-6">
        <!-- 出勤率趋势图 -->
        <div class="card p-6">
          <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span>📈</span> 出勤率趋势
          </h2>
          <div v-if="trendData.length > 0" class="h-64">
            <Line :data="chartData" :options="chartOptions" />
          </div>
          <div v-else class="h-64 flex items-center justify-center text-gray-400">
            <div class="text-center">
              <span class="text-4xl">📊</span>
              <p class="mt-2">暂无数据</p>
              <p class="text-sm">完成几次点名后即可查看趋势</p>
            </div>
          </div>
        </div>

        <!-- 统计概览 -->
        <div class="card p-6">
          <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <span>📋</span> 统计概览
          </h2>
          <div class="grid grid-cols-2 gap-4">
            <div class="text-center p-4 bg-primary-50 dark:bg-primary-900/20 rounded-xl">
              <div class="text-3xl font-bold text-primary-600">{{ stats.total_students || 0 }}</div>
              <div class="text-sm text-gray-500 mt-1">学生总数</div>
            </div>
            <div class="text-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl">
              <div class="text-3xl font-bold text-emerald-600">{{ stats.total_present || 0 }}</div>
              <div class="text-sm text-gray-500 mt-1">出勤次数</div>
            </div>
            <div class="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-xl">
              <div class="text-3xl font-bold text-red-600">{{ stats.total_absent || 0 }}</div>
              <div class="text-sm text-gray-500 mt-1">缺勤次数</div>
            </div>
            <div class="text-center p-4 bg-amber-50 dark:bg-amber-900/20 rounded-xl">
              <div class="text-3xl font-bold text-amber-600">{{ stats.total_late || 0 }}</div>
              <div class="text-sm text-gray-500 mt-1">迟到次数</div>
            </div>
          </div>
        </div>

        <!-- 整体出勤率 -->
        <div v-if="totalRecords > 0" class="card p-6">
          <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-4">整体出勤率</h2>
          <div class="flex items-center justify-center">
            <div class="relative w-40 h-40">
              <svg class="w-full h-full transform -rotate-90">
                <circle cx="80" cy="80" r="70" stroke="currentColor" stroke-width="12" fill="none" class="text-gray-200 dark:text-slate-700" />
                <circle 
                  cx="80" 
                  cy="80" 
                  r="70" 
                  stroke="currentColor" 
                  stroke-width="12" 
                  fill="none"
                  :stroke-dasharray="`${overallRate * 4.4} 440`"
                  class="text-emerald-500"
                  stroke-linecap="round"
                />
              </svg>
              <div class="absolute inset-0 flex items-center justify-center flex-col">
                <span class="text-4xl font-bold text-emerald-600">{{ overallRate }}%</span>
                <span class="text-sm text-gray-500">出勤率</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import api from '@/api'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const stats = ref({})
const trendData = ref([])

const chartData = computed(() => ({
  labels: trendData.value.map(d => d.date),
  datasets: [{
    label: '出勤率 (%)',
    data: trendData.value.map(d => d.rate),
    borderColor: '#4F46E5',
    backgroundColor: 'rgba(79, 70, 229, 0.1)',
    fill: true,
    tension: 0.3,
    pointBackgroundColor: '#4F46E5',
    pointRadius: 4
  }]
}))

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false }
  },
  scales: {
    y: {
      min: 0,
      max: 100,
      ticks: {
        callback: value => value + '%'
      }
    }
  }
}

const totalRecords = computed(() => {
  return (stats.value.total_present || 0) + (stats.value.total_absent || 0) + (stats.value.total_late || 0) + (stats.value.total_leave || 0)
})

const overallRate = computed(() => {
  if (totalRecords.value === 0) return 0
  return Math.round((stats.value.total_present || 0) / totalRecords.value * 100)
})

onMounted(async () => {
  try {
    const [statsRes, trendRes] = await Promise.all([
      api.get(`/stats/class/${route.params.classId}`),
      api.get(`/stats/class/${route.params.classId}/trend`)
    ])
    stats.value = statsRes.data
    trendData.value = trendRes.data
  } catch (e) {
    console.error('获取统计数据失败', e)
  } finally {
    loading.value = false
  }
})
</script>
