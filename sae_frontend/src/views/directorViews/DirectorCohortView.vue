<script setup lang="ts">
import CheckCircle from '~icons/material-symbols/check-circle'
import School from '~icons/material-symbols/school'
import { ref } from 'vue'

const cohortsData = ref([
  {
    title: 'BUT 1',
    stats: [
      { label: 'Effectif total', value: '342', color: 'text-blue-dark' },
      { label: 'Taux de réussite', value: '87,4%', color: 'text-green-primary' },
      { label: 'Redoublements', value: '28', color: 'text-orange-primary' },
      { label: 'Abandons', value: '15', color: 'text-red-primary' },
    ],
  },
  {
    title: 'BUT 2',
    stats: [
      { label: 'Effectif total', value: '298', color: 'text-blue-dark' },
      { label: 'Taux de réussite', value: '91,2%', color: 'text-green-primary' },
      { label: 'Redoublements', value: '18', color: 'text-orange-primary' },
      { label: 'Réorientations', value: '8', color: 'text-red-primary' },
    ],
  },
  {
    title: 'BUT 3',
    stats: [
      { label: 'Effectif total', value: '265', color: 'text-blue-dark' },
      { label: 'Taux de réussite', value: '94,7%', color: 'text-green-primary' },
      { label: 'Diplômés', value: '251', color: 'text-green-primary' },
      { label: 'En cours', value: '14', color: 'text-orange-primary' },
    ],
  },
])

const validationUEData = [
  { label: 'BUT 1', value: 82, color: 'bg-green-primary' },
  { label: 'BUT 2', value: 86, color: 'bg-orange-primary' },
  { label: 'BUT 3', value: 85, color: 'bg-orange-primary' },
]

const suiviAlumniData = [
  { label: 'Insertion Pro', value: '78%', color: 'text-green-primary' },
  { label: 'Poursuite Études', value: '65%', color: 'text-green-primary' },
  { label: 'Mobilité Internationale', value: '23%', color: 'text-orange-primary' },
]
</script>
<template>
  <div class="flex flex-col h-full bg-gray-light-bg p-4 gap-4 overflow-auto">
    <div class="flex flex-col custom-md:flex-row gap-4 flex-shrink-0">
      <div
        v-for="(cohort, index) in cohortsData"
        :key="index"
        class="bg-white rounded-xl shadow-sm p-6 flex-1 min-w-0"
      >
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-blue-dark">{{ cohort.title }}</h3>
          <div class="w-10 h-10 bg-orange-light rounded-lg flex items-center justify-center">
            <School class="w-6 h-6 text-orange-primary" />
          </div>
        </div>
        <div class="flex flex-col gap-2">
          <div
            v-for="(stat, statIndex) in cohort.stats"
            :key="statIndex"
            class="flex items-center justify-between"
          >
            <span class="text-gray-primary-text text-sm">{{ stat.label }}</span>
            <span class="font-semibold" :class="stat.color">{{ stat.value }}</span>
          </div>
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
                class="h-full rounded-full"
                :class="item.color"
                :style="{ width: `${item.value}%` }"
              ></div>
            </div>
            <span class="text-gray-primary-text w-10 text-right">{{ item.value }}%</span>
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
    </div>
  </div>
</template>
