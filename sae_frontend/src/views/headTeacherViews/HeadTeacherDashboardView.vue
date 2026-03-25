<script setup lang="ts">
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import GroupStudent from '~icons/material-symbols/groups'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'
import Edit from '~icons/material-symbols/edit-document-outline'
import StudentCard from '@/components/student/StudentCard.vue'
import { computed } from 'vue'
import { difficultyFilter } from '@/util.ts'
import type { Student } from '@/types/student'

const studentsData: Student[] = [
  {
    id: 1,
    name: 'Sophie Leclerc',
    studentNumber: '2024004',
    group: 'R3-G3',
    level: 'BUT 2',
    average: 9.5,
    enDifficulte: true,
  },
  {
    id: 2,
    name: 'Pierre Durant',
    studentNumber: '2024003',
    group: 'R3-G2',
    level: 'BUT 2',
    average: 12.3,
    enDifficulte: true,
  },
]

const filteredStudents = computed(() => {
  if (!studentsData) return []

  switch (difficultyFilter.value) {
    case 'enDifficulte':
      return studentsData.filter((s) => s.enDifficulte)
    case 'normal':
      return studentsData.filter((s) => !s.enDifficulte)
    default:
      return studentsData
  }
})
</script>

<template>
  <div class="flex flex-col bg-gray-100 p-4 gap-4 overflow-auto">
    <div class="flex flex-wrap gap-4">
      <QuickInfoCard
        title="Étudiants suivis"
        data="65"
        :icon="GroupStudent"
        info=""
        color="blue"
        link="students"
        linkText="Voir tous les étudiants suivis ↗"
      />
      <QuickInfoCard title="Étudiants en difficulté" data="5" :icon="Alerts" info="" color="red" />
      <QuickInfoCard title="Taux de réussite" data="89 %" :icon="Stats" info="" color="green" />
      <QuickInfoCard title="Annotations" data="4" :icon="Edit" info="" color="yellow" />
    </div>

    <div
      class="flex-1 bg-white rounded-lg shadow-md flex flex-col items-start gap-3 border border-gray-border p-5 overflow-auto"
    >
      <div class="flex items-center w-full justify-between">
        <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Mes étudiants</h2>
        <div class="flex gap-2 mb-3">
          <button
            class="px-3 py-1 rounded-lg"
            :class="{
              'bg-blue-primary text-white': difficultyFilter === 'all',
              'bg-gray-200': difficultyFilter !== 'all',
            }"
            @click="difficultyFilter = 'all'"
          >
            Tous
          </button>

          <button
            class="px-3 py-1 rounded-lg"
            :class="{
              'bg-red-primary text-white': difficultyFilter === 'enDifficulte',
              'bg-gray-200': difficultyFilter !== 'enDifficulte',
            }"
            @click="difficultyFilter = 'enDifficulte'"
          >
            En difficulté
          </button>

          <button
            class="px-3 py-1 rounded-lg"
            :class="{
              'bg-green-primary text-white': difficultyFilter === 'normal',
              'bg-gray-200': difficultyFilter !== 'normal',
            }"
            @click="difficultyFilter = 'normal'"
          >
            Normaux
          </button>
        </div>
      </div>
      <div class="flex flex-col justify-center items-start w-full min-h-[200px]">
        <StudentCard
          v-for="student in filteredStudents"
          :key="student.id"
          variant="banner"
          :selectedCard="student.id"
          type="student"
          :studentData="student"
          basePath="/headteacher/students/"
          :clickable="true"
        />
      </div>
    </div>
  </div>
</template>
