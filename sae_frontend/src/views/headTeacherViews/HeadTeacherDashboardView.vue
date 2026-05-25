<script setup lang="ts">
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import GroupStudent from '~icons/material-symbols/groups'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'
import Edit from '~icons/material-symbols/edit-document-outline'
import StudentCard from '@/components/student/StudentCard.vue'
import { computed, onMounted, ref, unref } from 'vue'
import { difficultyFilter } from '@/util.ts'
import type { Student } from '@/types/student'
import type { StudentListItem, StudentGradeResult } from '@/types/studentGrade'
import { useStudentStore } from '@/stores/studentStore.ts'
import apiService from '@/services/apiService.ts'

const studentStore = useStudentStore()
const annotationsCount = ref(0)
const grades = ref<StudentGradeResult[]>([])

const levelMap: Record<string, string> = {
  Dupont: 'BUT 2',
  Martin: 'BUT 2',
  Bernard: 'BUT 1',
}

const groupMap: Record<string, string> = {
  Dupont: 'R3-G3',
  Martin: 'R3-G2',
  Bernard: 'R3-G1',
}

const getAverageFromGrade = (studentGrade: StudentGradeResult) => {
  let total = 0
  let count = 0

  for (const ue of studentGrade.ues) {
    for (const subject of ue.subjects) {
      if (subject.note !== null && subject.note !== undefined) {
        total += subject.note
        count += 1
      }
    }
  }

  return count > 0 ? total / count : undefined
}

const gradeAverages = computed<Record<string, number>>(() => {
  return grades.value.reduce((map, studentGrade) => {
    const key = `${studentGrade.studentFirstName} ${studentGrade.studentName}`
    const average = getAverageFromGrade(studentGrade)
    if (average !== undefined) {
      map[key] = average
    }
    return map
  }, {} as Record<string, number>)
})

const studentList = computed<StudentListItem[]>(() => {
  const students = unref(studentStore.students)
  return (students ?? []) as StudentListItem[]
})

const studentsData = computed<Student[]>(() =>
  studentList.value.map((student, index) => {
    const name = `${student.firstName} ${student.lastName}`
    const average = gradeAverages.value[name]

    return {
      id: index + 1,
      name,
      studentNumber: `20240${index + 1}`,
      group: groupMap[student.lastName] ?? 'R3-G1',
      level: levelMap[student.lastName] ?? 'BUT 2',
      average,
      enDifficulte: average !== undefined ? average < 10 : undefined,
    }
  }),
)

const totalStudents = computed(() => studentsData.value.length.toString())
const studentsInDifficulty = computed(() =>
  studentsData.value.filter((s) => s.enDifficulte).length.toString(),
)
const successRate = computed(() => {
  const validStudents = studentsData.value.filter((s) => s.average !== undefined)
  if (validStudents.length === 0) return 'N/A'
  const successCount = validStudents.filter((s) => (s.average ?? 0) >= 10).length
  return `${Math.round((successCount / validStudents.length) * 100)} %`
})
const annotationCountText = computed(() => annotationsCount.value.toString())

const filteredStudents = computed(() => {
  if (!studentsData.value) return []

  switch (difficultyFilter.value) {
    case 'enDifficulte':
      return studentsData.value.filter((s) => s.enDifficulte)
    case 'normal':
      return studentsData.value.filter((s) => !s.enDifficulte)
    default:
      return studentsData.value
  }
})

const fetchDashboardData = async () => {
  try {
    await studentStore.fetchStudents()

    grades.value = await apiService.getStudentGrades()
    const annotations = await apiService.get<any[]>('/annotation/get_all_annotation')
    annotationsCount.value = Array.isArray(annotations) ? annotations.length : 0
  } catch (error) {
    console.error('Erreur chargement HeadTeacher dashboard :', error)
  }
}

onMounted(fetchDashboardData)
</script>

<template>
  <div class="flex flex-col bg-gray-100 p-4 gap-4 overflow-auto">
    <div class="flex flex-wrap gap-4">
      <QuickInfoCard
        title="Étudiants suivis"
        :data="totalStudents"
        :icon="GroupStudent"
        info=""
        color="blue"
        link="students"
        linkText="Voir tous les étudiants suivis ↗"
      />
      <QuickInfoCard
        title="Étudiants en difficulté"
        :data="studentsInDifficulty"
        :icon="Alerts"
        info=""
        color="red"
      />
      <QuickInfoCard
        title="Taux de réussite"
        :data="successRate"
        :icon="Stats"
        info=""
        color="green"
      />
      <QuickInfoCard
        title="Annotations"
        :data="annotationCountText"
        :icon="Edit"
        info=""
        color="yellow"
      />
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
