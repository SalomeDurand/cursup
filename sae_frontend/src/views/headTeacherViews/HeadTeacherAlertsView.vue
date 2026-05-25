<script setup lang="ts">
import Alerts from '~icons/material-symbols/warning-rounded'
import Edit from '~icons/material-symbols/edit-document-outline'
import { computed, onMounted, ref, unref, watch } from 'vue'
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import StudentCard from '@/components/student/StudentCard.vue'
import type { Student } from '@/types/student.ts'
import type { StudentListItem, StudentGradeResult } from '@/types/studentGrade.ts'
import { useStudentStore } from '@/stores/studentStore.ts'
import apiService from '@/services/apiService.ts'

const studentStore = useStudentStore()
const grades = ref<StudentGradeResult[]>([])
const annotationsCount = ref(0)
const pageSize = 5
const currentPage = ref(1)

const studentList = computed<StudentListItem[]>(() => unref(studentStore.students) ?? [])

const getAverage = (studentGrade: StudentGradeResult) => {
  const notes = studentGrade.ues.flatMap((ue) => ue.subjects)
    .filter((subject) => subject.note !== null && subject.note !== undefined)
    .map((subject) => subject.note as number)

  if (notes.length === 0) return undefined
  return notes.reduce((sum, note) => sum + note, 0) / notes.length
}

const gradeAverages = computed<Record<string, number>>(() => {
  return grades.value.reduce((map, studentGrade) => {
    const key = `${studentGrade.studentFirstName} ${studentGrade.studentName}`
    const average = getAverage(studentGrade)
    if (average !== undefined) {
      map[key] = average
    }
    return map
  }, {} as Record<string, number>)
})

const studentsData = computed<Student[]>(() =>
  studentList.value.map((student, index) => {
    const name = `${student.firstName} ${student.lastName}`
    const average = gradeAverages.value[name]

    return {
      id: index + 1,
      name,
      studentNumber: `${student.firstName[0] ?? 'X'}${student.lastName[0] ?? 'X'}${String(index + 1).padStart(4, '0')}`,
      group: 'N/A',
      level: 'N/A',
      average,
      enDifficulte: average !== undefined ? average < 10 : false,
    }
  }),
)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(studentsData.value.length / pageSize))
)

const paginatedStudents = computed(() => {
  const startIndex = (currentPage.value - 1) * pageSize
  return studentsData.value.slice(startIndex, startIndex + pageSize)
})

const totalstudentsInDifficulty = computed(() =>
  studentsData.value.filter((s) => s.enDifficulte).length.toString(),
)
const studentsInDifficulty = computed(() =>
  studentsData.value.filter((s) => s.enDifficulte),
)
const annotationCountText = computed(() => annotationsCount.value.toString())

watch(totalPages, (value) => {
  if (currentPage.value > value) {
    currentPage.value = value
  }
})

const fetchAlertData = async () => {
  try {
    await studentStore.fetchStudents()
    grades.value = await apiService.getStudentGrades()
    const annotations = await apiService.get<any[]>('/annotation/get_all_annotation')
    annotationsCount.value = Array.isArray(annotations) ? annotations.length : 0
  } catch (error) {
    console.error('Erreur chargement HeadTeacher alerts :', error)
  }
}

onMounted(fetchAlertData)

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
      <QuickInfoCard title="Étudiants en difficulté pour toutes les cohortes suivies" :data="totalstudentsInDifficulty" :icon="Alerts" info="" color="red" />
      <QuickInfoCard title="Annotations" :data="annotationCountText" :icon="Edit" info="" color="yellow" />
    </div>

    <div
      class="m-2 flex-1 bg-white rounded-lg shadow-md flex flex-col items-start gap-3 border border-gray-border p-5 overflow-auto"
    >
      <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Étudiants en difficulté</h2>
      <div class="flex flex-col justify-center items-start w-full pr-7">
      <StudentCard v-for="student in studentsInDifficulty"
      :key="student.id"
  :selectedCard="student.id"
  variant="banner"
  type="student"
  :studentData="student"
  :enDifficulte="student.enDifficulte"
/>
       </div>

      <div
        v-if="studentsData.length > pageSize"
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
