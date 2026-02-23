<script setup lang="ts">
import Alerts from '~icons/material-symbols/warning-rounded'
import Edit from '~icons/material-symbols/edit-document-outline'
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import StudentCard from '@/components/student/StudentCard.vue'
import type { Student } from '@/types/student.ts'

const students: Student[] = [
  {
    id: 3232,
    name: 'Alice',
    enDifficulte: true,
    studentNumber: 'S3232',
    group: 'A',
    level: '6ème'
  },
  {
    id: 2232,
    name: 'Charlie',
    enDifficulte: true,
    studentNumber: 'S2232',
    group: 'B',
    level: '5ème'
  },
  {
    id: 654344,
    name: 'Emma',
    enDifficulte: true,
    studentNumber: 'S654344',
    group: 'A',
    level: '6ème'
  },
  {
    id: 43346,
    name: 'George',
    enDifficulte: true,
    studentNumber: 'S43346',
    group: 'C',
    level: '4ème'
  },
  {
    id: 75343,
    name: 'Hugo',
    enDifficulte: true,
    studentNumber: 'S75343',
    group: 'B',
    level: '5ème'
  },
];
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <div class="flex gap-4 overflow-x-auto">
      <QuickInfoCard class="w-full" title="Étudiants en difficulté pour toutes les cohortes suivies" data="4" :icon="Alerts" info="" color="red" />
      <QuickInfoCard class="w-full" title="Annotations" data="5" :icon="Edit" info="" color="yellow" />
    </div>

    <div
      class="m-2 flex-1 bg-white rounded-lg shadow-md flex flex-col items-start gap-3 border border-gray-border p-5 overflow-auto"
    >
      <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Étudiants en difficulté</h2>
      <div class="flex flex-col justify-center items-start w-full pr-7">
        <studentCard v-for="student in students"
                     :key="student.id"
                     :selectedCard="student.id"
                     variant="banner"
                     type="student"
                     :in-difficulty="student.enDifficulte"
        />      </div>
    </div>
  </div>
</template>
