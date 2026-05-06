<script setup lang="ts">
import Alerts from '~icons/material-symbols/warning-rounded'
import Edit from '~icons/material-symbols/edit-document-outline'
import { computed, ref, watch } from 'vue'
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

const pageSize = 5
const currentPage = ref(1)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(students.length / pageSize))
)

const paginatedStudents = computed(() => {
  const startIndex = (currentPage.value - 1) * pageSize
  return students.slice(startIndex, startIndex + pageSize)
})

watch(totalPages, value => {
  if (currentPage.value > value) {
    currentPage.value = value
  }
})

function goToPreviousPage() {
  if (currentPage.value > 1) {
    currentPage.value -= 1
  }
}

function goToNextPage() {
  if (currentPage.value < totalPages.value) {
    currentPage.value += 1
  }
}
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <div class="flex flex-wrap gap-4 overflow-x-auto">
      <QuickInfoCard title="Étudiants en difficulté pour toutes les cohortes suivies" data="4" :icon="Alerts" info="" color="red" />
      <QuickInfoCard title="Annotations" data="5" :icon="Edit" info="" color="yellow" />
    </div>

    <div
      class="m-2 flex-1 bg-white rounded-lg shadow-md flex flex-col items-start gap-3 border border-gray-border p-5 overflow-auto"
    >
      <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Étudiants en difficulté</h2>
      <div class="flex flex-col justify-center items-start w-full pr-7">
        <studentCard v-for="student in paginatedStudents"
                     :key="student.id"
                     :selectedCard="student.id"
                     variant="banner"
                     type="student"
                     :in-difficulty="student.enDifficulte"
        />      </div>

      <div
        v-if="students.length > pageSize"
        class="flex items-center justify-center gap-3 mt-2 w-full"
      >
        <button
          type="button"
          @click="goToPreviousPage"
          :disabled="currentPage === 1"
          :class="[
            'px-3 py-2 rounded border text-sm transition-colors',
            currentPage === 1
              ? 'border-gray-200 text-gray-400 cursor-not-allowed'
              : 'border-gray-300 text-gray-700 hover:bg-gray-50'
          ]"
        >
          Precedent
        </button>

        <span class="text-sm text-gray-600">
          Page {{ currentPage }} sur {{ totalPages }}
        </span>

        <button
          type="button"
          @click="goToNextPage"
          :disabled="currentPage === totalPages"
          :class="[
            'px-3 py-2 rounded border text-sm transition-colors',
            currentPage === totalPages
              ? 'border-gray-200 text-gray-400 cursor-not-allowed'
              : 'border-gray-300 text-gray-700 hover:bg-gray-50'
          ]"
        >
          Suivant
        </button>
      </div>
    </div>
  </div>
</template>
