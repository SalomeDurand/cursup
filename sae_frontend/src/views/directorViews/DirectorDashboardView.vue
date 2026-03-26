<script setup lang="ts">
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import ChartComponent from '@/components/charts/ChartComponent.vue'
import GroupStudent from '~icons/material-symbols/groups'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'
import Close from '~icons/material-symbols/close'
import CheckCircle from '~icons/material-symbols/check-circle'
import { ref } from 'vue'

const lineChartData = ref({
  labels: ['2021', '2022', '2023', '2024', '2025'],
  datasets: [
    {
      label: 'Taux de réussite',
      data: [65, 78, 45, 60, 55],
      borderColor: 'rgb(234, 88, 12)',
      backgroundColor: 'rgba(234, 88, 12, 0.1)',
      tension: 0.3,
      pointBackgroundColor: 'rgb(234, 88, 12)',
      pointBorderColor: '#fff',
      pointRadius: 5,
    },
  ],
})

const lineChartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      max: 100,
      grid: {
        color: 'rgba(0, 0, 0, 0.05)',
      },
    },
    x: {
      grid: {
        display: false,
      },
    },
  },
})

const pieChartData = ref({
  labels: ['Informatique', 'GEA', 'TC', 'Autres'],
  datasets: [
    {
      data: [35.2, 28.7, 22.1, 14.0],
      backgroundColor: [
        'rgb(234, 88, 12)',
        'rgb(22, 163, 74)',
        'rgb(107, 114, 128)',
        'rgb(202, 138, 4)',
      ],
      borderWidth: 0,
    },
  ],
})

const pieChartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: 'right' as const,
      labels: {
        usePointStyle: true,
        padding: 15,
      },
    },
  },
})

const validationUEData = [
  { label: 'BUT 1', value: 92 },
  { label: 'BUT 2', value: 86 },
  { label: 'BUT 3', value: null },
]

const suiviAlumniData = [
  { label: 'Insertion Pro', value: '78%', color: 'text-green-primary' },
  { label: 'Poursuite Études', value: '65%', color: 'text-green-primary' },
  { label: 'Mobilité Internationale', value: '23%', color: 'text-orange-primary' },
]

const campagnesData = [
  { label: 'Enquête RA', value: 72, color: 'bg-red-primary' },
  { label: 'Enquête AGED', value: 68, color: 'bg-green-primary' },
  { label: 'Enquête DACS', value: 81, color: 'bg-orange-primary' },
]
</script>
<template>
  <div class="flex flex-col h-full bg-gray-light-bg p-4 gap-4 overflow-auto">
    <div class="flex gap-4 flex-wrap flex-shrink-0">
      <QuickInfoCard title="Étudiants suivis" data="65" :icon="GroupStudent" info="+5 élèves par rapport à 2024-25" color="blue" />
      <QuickInfoCard title="Réorientations" data="5" :icon="Alerts" info="+12 % par rapport à 2024-25" color="red" />
      <QuickInfoCard title="Taux de réussite" data="89 %" :icon="Stats" info="+1 % par rapport à 2024-25" color="green" />
      <QuickInfoCard title="Abandons" data="4" :icon="Close" info="+12 % par rapport à 2024-25" color="red" />
    </div>

    <div class="flex flex-col custom-md:flex-row gap-4 flex-shrink-0">
      <div class="bg-white rounded-xl shadow-sm p-6 flex-1 min-w-0">
        <h3 class="text-lg font-semibold text-blue-dark mb-4">Évolution taux de réussite</h3>
        <div class="h-48 relative">
          <ChartComponent type="line" :data="lineChartData" :options="lineChartOptions" />
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm p-6 flex-1 min-w-0">
        <h3 class="text-lg fnt-semibold text-blue-dark mb-4">Répartition par parcours</h3>
        <div class="h-48 relative">
          <ChartComponent type="pie" :data="pieChartData" :options="pieChartOptions" />
        </div>
      </div>
    </div>

    <div class="flex flex-col custom-md:flex-row gap-4 flex-shrink-0">
      <div class="bg-white rounded-xl shadow-sm p-6 flex-1 min-w-0">
        <h3 class="text-lg font-semibold text-blue-dark mb-4">Validation UE</h3>
        <div class="flex flex-col gap-3">
          <div
            v-for="(item, index) in validationUEData"
            :key="index"
            class="flex items-center gap-3"
          >
            <span class="text-gray-primary-text w-12">{{ item.label }}</span>
            <div class="flex-1 bg-gray-light-bg rounded-full h-2 overflow-hidden">
              <div
                v-if="item.value"
                class="h-full bg-green-primary rounded-full"
                :style="{ width: `${item.value}%` }"
              ></div>
            </div>
            <span class="text-gray-primary-text w-10 text-right">{{ item.value ? `${item.value}%` : '-' }}</span>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm p-6 flex-1 min-w-0">
        <h3 class="text-lg font-semibold text-blue-dark mb-4">Suivi Alumni</h3>
        <div class="flex flex-col gap-3">
          <div
            v-for="(item, index) in suiviAlumniData"
            :key="index"
            class="flex items-center justify-between"
          >
            <div class="flex items-center gap-2">
              <CheckCircle class="w-5 h-5" :class="item.color" />
              <span class="text-gray-primary-text">{{ item.label }}</span>
            </div>
            <span class="font-semibold" :class="item.color">{{ item.value }}</span>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm p-6 flex-1 min-w-0">
        <h3 class="text-lg font-semibold text-blue-dark mb-4">Taux de réponse campagnes</h3>
        <div class="flex flex-col gap-3">
          <div
            v-for="(item, index) in campagnesData"
            :key="index"
            class="flex items-center gap-3"
          >
            <span class="text-gray-primary-text text-sm w-24 truncate">{{ item.label }}</span>
            <div class="flex-1 bg-gray-light-bg rounded-full h-4 overflow-hidden">
              <div
                class="h-full rounded-full"
                :class="item.color"
                :style="{ width: `${item.value}%` }"
              ></div>
            </div>
            <span class="text-gray-primary-text w-10 text-right font-semibold">{{ item.value }}%</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
