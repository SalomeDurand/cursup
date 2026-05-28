<script setup lang="ts">
import StudentPanelComponent from '@/components/student/sutdentPanelComponent.vue'
import StudentCard from '@/components/student/StudentCard.vue'
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import { computed, ref, unref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import GroupStudent from '~icons/material-symbols/groups'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'
import Edit from '~icons/material-symbols/edit-document-outline'
import { useStudentStore } from '@/stores/studentStore.ts'
import apiService from '@/services/apiService.ts'
import type { Student } from '@/types/student'
import type { StudentListItem, StudentGradeResult } from '@/types/studentGrade'

const toast = useToast()
const studentStore = useStudentStore()
const grades = ref<StudentGradeResult[]>([])
const annotationsCount = ref(0)
const activeCard = ref(0)
const selectedCard = computed(() => activeCard.value)
const studentPanelOpen = ref(false)
const difficultyFilter = ref<'all' | 'enDifficulte' | 'normal'>('all')

const studentList = computed<StudentListItem[]>(() => unref(studentStore.students) ?? [])

const getAverageForGrade = (studentGrade: StudentGradeResult) => {
  const notes = studentGrade.ues.flatMap((ue) => ue.subjects)
    .filter((subject) => subject.note !== null && subject.note !== undefined)
    .map((subject) => subject.note as number)

  if (notes.length === 0) return undefined
  return notes.reduce((sum, note) => sum + note, 0) / notes.length
}

const gradeAverages = computed<Record<string, number>>(() => {
  return grades.value.reduce((map, studentGrade) => {
    const key = `${studentGrade.studentFirstName} ${studentGrade.studentName}`
    const average = getAverageForGrade(studentGrade)
    if (average !== undefined) {
      map[key] = average
    }
    return map
  }, {} as Record<string, number>)
})

const studentGroupName = (student: StudentListItem) => {
  const index = (student.lastName.charCodeAt(0) % 3) + 1
  return `Groupe ${index}`
}

const studentsData = computed<Student[]>(() =>
  studentList.value.map((student, index) => {
    const name = `${student.firstName} ${student.lastName}`
    const average = gradeAverages.value[name]
    const group = studentGroupName(student)
    return {
      id: index + 1,
      name,
      studentNumber: `${student.firstName[0] ?? 'X'}${student.lastName[0] ?? 'X'}${String(index + 1).padStart(4, '0')}`,
      group,
      level: 'N/A',
      average,
      enDifficulte: average !== undefined ? average < 10 : false,
    }
  }),
)

const groupsData = computed(() => {
  const groupMap = new Map<string, {
    id: number
    label: string
    students: Student[]
    stats: { suivi: number; enDifficulte: number; tauxReussite: string; annotations: number }
  }>()

  studentsData.value.forEach((student) => {
    const groupLabel = student.group || 'Groupe 1'
    const existing = groupMap.get(groupLabel)
    if (existing) {
      existing.students.push(student)
    } else {
      groupMap.set(groupLabel, {
        id: groupMap.size,
        label: groupLabel,
        students: [student],
        stats: { suivi: 0, enDifficulte: 0, tauxReussite: 'N/A', annotations: 0 },
      })
    }
  })

  return Array.from(groupMap.values()).map((group) => {
    const validStudents = group.students.filter((s) => s.average !== undefined)
    const successCount = validStudents.filter((s) => (s.average ?? 0) >= 10).length
    const tauxReussite = validStudents.length > 0 ? `${Math.round((successCount / validStudents.length) * 100)}%` : 'N/A'
    return {
      ...group,
      stats: {
        suivi: group.students.length,
        enDifficulte: group.students.filter((s) => s.enDifficulte).length,
        tauxReussite,
        annotations: annotationsCount.value,
      },
    }
  })
})

const selectedGroup = computed(() => groupsData.value[activeCard.value] ?? groupsData.value[0] ?? {
  id: 0,
  label: 'Groupe',
  students: [],
  stats: { suivi: 0, enDifficulte: 0, tauxReussite: 'N/A', annotations: annotationsCount.value },
})

const filteredStudents = computed(() => {
  if (!selectedGroup.value) return []

  switch (difficultyFilter.value) {
    case 'enDifficulte':
      return selectedGroup.value.students.filter((s) => s.enDifficulte)
    case 'normal':
      return selectedGroup.value.students.filter((s) => !s.enDifficulte)
    default:
      return selectedGroup.value.students
  }
})

const fetchGroupData = async () => {
  try {
    await studentStore.fetchStudents()
    grades.value = await apiService.getStudentGrades()
    const annotations = await apiService.get<unknown[]>('/annotation/get_all_annotation')
    annotationsCount.value = Array.isArray(annotations) ? annotations.length : 0
  } catch (error) {
    console.error('Erreur chargement HeadTeacher groups :', error)
  }
}

onMounted(fetchGroupData)

function setActiveCard(index: number) {
  activeCard.value = index
}

const studentsInDifficultyList = computed(() => {
  const allInDifficulty = groupsData.value.flatMap((g) => g.students).filter((s) => s.enDifficulte)
  return Array.from(new Map(allInDifficulty.map((s) => [s.id, s])).values())
})

onMounted(() => {
  const today = new Date()
  if (today.getDay() === 1 && studentsInDifficultyList.value.length > 0) {
    const names = studentsInDifficultyList.value.map((s) => s.name).join(', ')
    toast.warning(
      'Alerte hebdomadaire : ' +
        studentsInDifficultyList.value.length +
        ' étudiants sont en difficulté : ' +
        names,
      { timeout: 8000 },
    )
  }
})

defineExpose({
  activeCard,
  setActiveCard,
  selectedCard,
  studentPanelOpen,
  selectedGroup,
  filteredStudents,
})
</script>

<template>
  <div class="flex flex-col custom-md:flex-row h-screen bg-gray-100 gap-4 min-h-0">
    <StudentPanelComponent class="hidden custom-md:flex w-64 flex-shrink-0 h-full">
      <template v-slot:title>
        <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Mes étudiants</h2>
      </template>
      <template v-slot:content>
        <StudentCard
          v-for="(group, index) in groupsData"
          :key="group.id"
          :model-value="activeCard === index"
          @update:model-value="setActiveCard(index)"
          type="groups"
          :groupData="{
            label: group.label,
            detailLabel: `${group.stats.suivi} étudiants`,
            studentCount: group.stats.suivi,
            details: `${group.stats.enDifficulte} en difficulté`,
          }"
        />
      </template>
    </StudentPanelComponent>

    <Transition name="drawer">
      <div v-if="studentPanelOpen" class="fixed inset-0 z-40 custom-md:hidden">
        <div class="absolute inset-0 bg-black/40" @click="studentPanelOpen = false" />
        <div class="absolute left-0 right-0 top-0 w-full bg-white z-50 overflow-auto shadow-xl max-h-[60vh]
            md:left-0 md:right-auto md:top-0 md:h-full md:w-64 md:max-h-none">
          <StudentPanelComponent class="w-full">
            <template #title>
              <div class="flex items-center justify-between p-4">
                <h2 class="font-bold text-[22px] tracking-tight">Mes groupes</h2>
                <button @click="studentPanelOpen = false" class="text-gray-500 hover:text-gray-800">✕</button>
              </div>
            </template>
            <template #content>
              <StudentCard
                v-for="(group, index) in groupsData"
                :key="group.id"
                :model-value="activeCard === index"
                @update:model-value="setActiveCard(index)"
                type="groups"
                :groupData="{
                  label: group.label,
                  detailLabel: `${group.stats.suivi} étudiants`,
                  studentCount: group.stats.suivi,
                  details: `${group.stats.enDifficulte} en difficulté`,
                }"
              />
            </template>
          </StudentPanelComponent>
        </div>
      </div>
    </Transition>

    <div class="flex flex-col flex-1 bg-gray-100 p-4 gap-4 overflow-auto">
      <button
        class="custom-md:hidden self-start mb-4 px-4 py-2 bg-blue-primary text-white rounded-md text-sm"
        @click="studentPanelOpen = true"
      >
        Filtrer par groupe
      </button>

      <div class="flex flex-wrap gap-4">
        <QuickInfoCard title="Étudiants suivis" :data="selectedGroup.stats?.suivi ?? 0" :icon="GroupStudent" color="blue" />
        <QuickInfoCard title="Étudiants en difficulté" :data="selectedGroup.stats?.enDifficulte ?? 0" :icon="Alerts" color="red" />
        <QuickInfoCard title="Taux de réussite" :data="selectedGroup.stats?.tauxReussite ?? 0" :icon="Stats" color="green" />
        <QuickInfoCard title="Annotations" :data="selectedGroup.stats?.annotations ?? 0" :icon="Edit" color="yellow" />
      </div>

      <div class="flex-1 bg-white rounded-lg shadow-md flex flex-col items-start gap-3 border border-gray-border p-5 min-h-[400px]">
        <div class="flex items-center w-full justify-between">
          <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight flex-shrink-0">
            {{ selectedGroup.label }}
          </h2>
          <div class="flex gap-2 mb-3">
            <button
              class="px-3 py-1 rounded-lg"
              :class="{ 'bg-blue-primary text-white': difficultyFilter === 'all', 'bg-gray-200': difficultyFilter !== 'all' }"
              @click="difficultyFilter = 'all'"
            >
              Tous
            </button>
            <button
              class="px-3 py-1 rounded-lg"
              :class="{ 'bg-red-primary text-white': difficultyFilter === 'enDifficulte', 'bg-gray-200': difficultyFilter !== 'enDifficulte' }"
              @click="difficultyFilter = 'enDifficulte'"
            >
              En difficulté
            </button>
            <button
              class="px-3 py-1 rounded-lg"
              :class="{ 'bg-green-primary text-white': difficultyFilter === 'normal', 'bg-gray-200': difficultyFilter !== 'normal' }"
              @click="difficultyFilter = 'normal'"
            >
              Normaux
            </button>
          </div>
        </div>
        <div class="flex flex-col w-full gap-2 overflow-y-auto">
          <StudentCard
            v-for="student in filteredStudents"
            :key="student.id"
            variant="banner"
            type="student"
            :studentData="student"
            :selectedCard="student.id"
          />
        </div>
      </div>
    </div>
  </div>
</template>
