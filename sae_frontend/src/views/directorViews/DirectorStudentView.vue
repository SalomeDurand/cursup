<script setup lang="ts">
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import ChartComponent from '@/components/charts/ChartComponent.vue'
import GroupStudent from '~icons/material-symbols/groups'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'
import Edit from '~icons/material-symbols/edit-document-outline'
import ArrowUp from '~icons/material-symbols/arrow-upward'
import ArrowDown from '~icons/material-symbols/arrow-downward'
import { ref } from 'vue'

const pieChartData = ref({
  labels: ['15,2%', '32,7%', '28,1%', '18,4%', '5,6%'],
  datasets: [
    {
      data: [15.2, 32.7, 28.1, 18.4, 5.6],
      backgroundColor: [
        'rgb(37, 99, 235)',   // blue (text-green-primary... doesnt work)
        'rgb(234, 88, 12)',   // orange
        'rgb(22, 163, 74)',   // green
        'rgb(107, 114, 128)', // gray
        'rgb(202, 138, 4)',   // yellow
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
      display: false,
    },
  },
})

const progressionData = [
  { label: 'BUT 1 → BUT 2', value: '92.3%', trend: 'up', color: 'text-green-primary' },
  { label: 'BUT 2 → BUT 3', value: '88.7%', trend: 'up', color: 'text-green-primary' },
  { label: 'Redoublements', value: '9.2%', trend: 'neutral', color: 'text-gray-primary-text' },
  { label: 'Abandons', value: '3.1%', trend: 'down', color: 'text-red-primary' },
]
</script>
<template>
  <div class="flex flex-col h-full bg-gray-light-bg p-4 gap-4 overflow-auto">
    <div class="flex flex-wrap gap-4 flex-shrink-0">
      <QuickInfoCard title="Étudiants suivis" data="65" :icon="GroupStudent" info="" color="blue" />
      <QuickInfoCard title="Réorientations" data="5" :icon="Alerts" info="" color="red" />
      <QuickInfoCard title="Taux de réussite" data="89 %" :icon="Stats" info="" color="green" />
      <QuickInfoCard title="Abandons" data="4" :icon="Edit" info="" color="yellow" />
    </div>

    <div class="flex flex-col custom-md:flex-row gap-4 flex-shrink-0">
      <div class="bg-white rounded-xl shadow-sm p-6 flex-1 min-w-0">
        <h3 class="text-lg font-semibold text-blue-dark mb-4">Répartition des Notes</h3>
        <div class="h-64 relative">
          <ChartComponent type="pie" :data="pieChartData" :options="pieChartOptions" />
        </div>
      </div>

      <div class="bg-white rounded-xl shadow-sm p-6 flex-1">
        <h3 class="text-lg font-semibold text-blue-dark mb-4">Suivi de Progression</h3>
        <div class="flex flex-col gap-4">
          <div
            v-for="(item, index) in progressionData"
            :key="index"
            class="flex items-center justify-between py-2 border-b border-gray-border last:border-b-0"
          >
            <span class="text-gray-primary-text">{{ item.label }}</span>
            <div class="flex items-center gap-1" :class="item.color">
              <component
                :is="item.trend === 'up' ? ArrowUp : item.trend === 'down' ? ArrowDown : 'span'"
                v-if="item.trend !== 'neutral'"
                class="w-5 h-5"
              />
              <span v-else class="w-5 text-center">—</span>
              <span class="font-semibold">{{ item.value }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm p-4 flex items-center justify-between flex-wrap">
      <h3 class="text-lg font-semibold text-blue-dark">Actions et Exports</h3>
      <div class="flex flex-wrap gap-3">
        <button class="px-4 py-2 bg-gray-light-bg text-gray-secondary-text rounded-lg hover:bg-gray-border transition-colors">
          Filtre avancés
        </button>
        <button class="px-4 py-2 border border-blue-primary text-blue-primary rounded-lg hover:bg-blue-secondary transition-colors">
          Exporter les données
        </button>
      </div>
    </div>

  </div>
</template>
