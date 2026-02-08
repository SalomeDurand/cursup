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
      { id: 3232, name: 'Alice', enDifficulte: true },
      { id: 123, name: 'Bob' },
      { id: 2232, name: 'Charlie', enDifficulte: true },
      { id: 654, name: 'David' },
      { id: 654344, name: 'Emma', enDifficulte: true },
      { id: 5543, name: 'Fiona' },
      { id: 43346, name: 'George', enDifficulte: true },
      { id: 75343, name: 'Hugo', enDifficulte: true },
]

const filteredStudents = computed(() => {
  if (!studentsData) return []

  switch (difficultyFilter.value) {
    case 'inDifficulty':
      return studentsData.filter(s => s.enDifficulte)
    case 'normal':
      return studentsData.filter(s => !s.enDifficulte)
    default:
      return studentsData
  }
})
</script>

<template>
  <div class="flex flex-col h-full bg-gray-100 p-4 gap-4">
    <div class="flex gap-4 overflow-x-auto">
      <QuickInfoCard title="Étudiants suivis" data="65" :icon="GroupStudent" info="" color="blue" link="students" linkText="Voir tous les étudiants suivis ↗"/>
      <QuickInfoCard title="Étudiants en difficulté" data="5" :icon="Alerts" info="" color="red"/>
      <QuickInfoCard title="Taux de réussite" data="89 %" :icon="Stats" info="" color="green"/>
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
          :class="{'bg-blue-primary text-white': difficultyFilter === 'all', 'bg-gray-200': difficultyFilter !== 'all'}"
          @click="difficultyFilter = 'all'"
        >Tous</button>

        <button
          class="px-3 py-1 rounded-lg"
          :class="{'bg-red-primary text-white': difficultyFilter === 'inDifficulty', 'bg-gray-200': difficultyFilter !== 'inDifficulty'}"
          @click="difficultyFilter = 'inDifficulty'"
        >En difficulté</button>

        <button
          class="px-3 py-1 rounded-lg"
          :class="{'bg-green-primary text-white': difficultyFilter === 'normal', 'bg-gray-200': difficultyFilter !== 'normal'}"
          @click="difficultyFilter = 'normal'"
        >Normaux</button>
      </div>
    </div>
      <div class="flex flex-col justify-center items-start w-full">
        <studentCard v-for="student in filteredStudents"
                     :key="student.id"
                     :selectedCard="student.id"
                     variant="banner"
                     type="student"
                     :in-difficulty="student.enDifficulte"
        />
      </div>
    </div>
  </div>
</template>
