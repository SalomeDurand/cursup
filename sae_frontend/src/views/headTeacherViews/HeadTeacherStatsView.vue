<script setup lang="ts">
import ResultDropDown from '@/components/resultDropDown.vue'
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'
import { computed, onMounted, ref } from 'vue'
import { useStudentStore } from '@/stores/studentStore.ts'
import apiService from '@/services/apiService.ts'
import type { StudentGradeResult } from '@/types/studentGrade.ts'

type TeachingType = {
  id: number
  label: string
  stats: {
    nbEnDifficulte: number
    tauxReussite: string
  }
}

const studentStore = useStudentStore()
const grades = ref<StudentGradeResult[]>([])

const getUeAverage = (ue: StudentGradeResult['ues'][number]) => {
  const notes = ue.subjects
    .filter((subject) => subject.note !== null && subject.note !== undefined)
    .map((subject) => subject.note as number)

  if (notes.length === 0) return undefined
  return notes.reduce((sum, note) => sum + note, 0) / notes.length
}

const teachingData = computed<TeachingType[]>(() => {
  const ueMap = new Map<string, { label: string; studentResults: { average?: number }[] }>()

  grades.value.forEach((studentGrade) => {
    studentGrade.ues.forEach((ue) => {
      const existing = ueMap.get(ue.ueLabel)
      const average = getUeAverage(ue)
      const entry = existing ?? { label: ue.ueLabel, studentResults: [] }
      entry.studentResults.push({ average })
      ueMap.set(ue.ueLabel, entry)
    })
  })

  return Array.from(ueMap.values()).map((entry, index) => {
    const validResults = entry.studentResults.filter((result) => result.average !== undefined)
    const difficultyCount = validResults.filter((result) => (result.average ?? 0) < 10).length
    const successRate = validResults.length
      ? `${Math.round((validResults.filter((result) => (result.average ?? 0) >= 10).length / validResults.length) * 100)}%`
      : 'N/A'

    return {
      id: index,
      label: entry.label,
      stats: {
        nbEnDifficulte: difficultyCount,
        tauxReussite: successRate,
      },
    }
  })
})

const fetchStatsData = async () => {
  try {
    await studentStore.fetchStudents()
    grades.value = await apiService.getStudentGrades()
  } catch (error) {
    console.error('Erreur chargement HeadTeacher stats :', error)
  }
}

onMounted(fetchStatsData)
</script>

<template>
  <div class="flex-1 bg-white rounded-lg shadow-md flex flex-col items-start gap-3 border border-gray-border p-5 m-4">
    <h2 class="font-bold text-[22px] tracking-tight mb-4">
      Statistiques
    </h2>

    <div class="space-y-4 p-2 w-full">
      <ResultDropDown
        v-for="teaching in teachingData"
        :key="teaching.id"
        :label="teaching.label"
        class="w-full"
      >
      <div class="flex flex-wrap gap-3 p-2 w-full justify-between">
        <QuickInfoCard
          title="Élèves en difficulté"
          :data="teaching.stats.nbEnDifficulte"
          :icon="Alerts"
          color="red"
          class="flex-1"
        />
        <QuickInfoCard
          title="Taux de réussite"
          :data="teaching.stats.tauxReussite"
          :icon="Stats"
          color="green"
          class="flex-1"
        />
      </div>
      </ResultDropDown>
    </div>
  </div>
</template>

