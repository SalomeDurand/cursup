<script setup lang="ts">
import StudentCard from '../../components/student/StudentCard.vue'
import { computed, ref, onMounted } from 'vue'
import SutdentPanelComponent from '@/components/student/sutdentPanelComponent.vue'
import TabNav from '@/components/common/TabNav.vue'
import ResultsLayout from '@/components/layouts/ResultLayout.vue'
import ResultDropDown from '@/components/resultDropDown.vue'
import GradeCardComponent from '@/components/student/gradeCardComponent.vue'
import ChartComponent from '@/components/charts/ChartComponent.vue'
import type { Group } from '@/types/group'
import type { Student } from '@/types/student'
import { useToast } from 'vue-toastification'
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'
import apiService from '@/services/apiService.ts'
import type { StudentGradeResult } from '@/types/studentGrade'

const tabNavItems = [
  { label: 'Étudiants', href: '#' },
  { label: 'Notes', href: '#' },
  { label: 'Statistiques', href: '#' },
]

const toast = useToast()
const subjectPanelOpen = ref(false)
const activeCard = ref(0)
const activeIndex = ref(0)
const loading = ref(true)
const error = ref<string | null>(null)

const setActiveCard = (index: number) => {
  activeCard.value = index
}

const setActive = (index: number) => {
  activeIndex.value = index
}

const groupsData = ref<Group[]>([])

function buildGroupsFromGrades(apiData: StudentGradeResult[]): Group[] {
  const groupMap = new Map<string, Group>()
  let studentId = 0

  apiData.forEach((studentResult) => {
    const subjects = studentResult.ues.flatMap((ue) =>
      ue.subjects.map((subject) => ({
        label: subject.label,
        evaluations: subject.evaluations?.length
          ? subject.evaluations.map((e, i) => ({
            label: e.label || `Évaluation n°${i + 1}`,
            note: e.note ?? 0,
          }))
          : [{ label: subject.label, note: subject.note ?? 0 }],
      }))
    )
    const groupLabel = studentResult.ues[0]?.ueLabel ?? 'Groupe général'

    if (!groupMap.has(groupLabel)) {
      groupMap.set(groupLabel, {
        id: groupMap.size,
        label: groupLabel,
        students: [],
      })
    }

    groupMap.get(groupLabel)!.students.push({
      id: studentId++,
      name: `${studentResult.studentFirstName} ${studentResult.studentName}`,
      studentNumber: `S${studentId}`,
      group: groupLabel,
      level: '',
      subjects,
    })
  })

  return Array.from(groupMap.values())
}

const subjectsStats = computed(() => {
  return groupsData.value.map((group) => {
    const groupStats: Record<string, number[]> = {}
    group.students.forEach((student) => {
      student.subjects?.forEach((subject) => {
        subject.evaluations.forEach((evalItem) => {
          if (!groupStats[subject.label]) groupStats[subject.label] = []
          if (evalItem.note !== null) groupStats[subject.label].push(evalItem.note)
        })
      })
    })
    return {
      groupLabel: group.label,
      subjects: Object.entries(groupStats).map(([label, notes]) => ({
        label,
        moyenne: (notes.reduce((a, b) => a + b, 0) / notes.length).toFixed(2),
        min: Math.min(...notes),
        max: Math.max(...notes),
      })),
    }
  })
})

const cardStates = ref<Record<number, boolean>>({})

const studentsInDifficultyList = computed(() => {
  const list: Student[] = []
  groupsData.value.forEach((group) => {
    group.students.forEach((student) => {
      const notes = student.subjects?.flatMap((s) => s.evaluations.map((e) => e.note)) ?? []
      const avg = notes.length
        ? notes.filter((n): n is number => n !== null).reduce((a, b) => a + b, 0) / notes.length
        : null
      if (avg !== null && avg < 10) {
        list.push(student)
      }
    })
  })
  return list
})

const studentsInDifficulty = computed(() => studentsInDifficultyList.value.length)

const successRate = computed(() => {
  let total = 0
  let success = 0
  groupsData.value.forEach((group) => {
    group.students.forEach((student) => {
      const notes = student.subjects?.flatMap((s) => s.evaluations.map((e) => e.note)) ?? []
      const avg = notes.length ? notes.filter((n): n is number => n !== null).reduce((a, b) => a + b, 0) / notes.length : null
      if (avg !== null) {
        total++
        if (avg >= 10) success++
      }
    })
  })
  return total ? Math.round((success / total) * 100) : 0
})

const selectedSubjectLabel = ref<string | undefined>(undefined)
const allSubjects = computed(() => {
  const subjects = new Set<string>()
  groupsData.value.forEach((group) => {
    group.students.forEach((student) => {
      student.subjects?.forEach((subject) => subjects.add(subject.label))
    })
  })
  return Array.from(subjects)
})

const handleSelectSubject = (label: string, index: number) => {
  selectedSubjectLabel.value = label
  Object.keys(cardStates.value).forEach((key) => {
    cardStates.value[Number(key)] = Number(key) === index
  })
  setActiveCard(index)
}

onMounted(async () => {
  try {
    const apiData = await apiService.getStudentGrades()
    groupsData.value = buildGroupsFromGrades(apiData)

    if (allSubjects.value.length > 0) {
      allSubjects.value.forEach((_, i) => {
        cardStates.value[i] = i === 0
      })
      selectedSubjectLabel.value = allSubjects.value[0]
    }

    // Alerte hebdomadaire (Lundi matin)
    const today = new Date()
    if (today.getDay() === 1 && studentsInDifficultyList.value.length > 0) {
      const names = studentsInDifficultyList.value.map((s) => s.name).join(', ')
      toast.warning(
        'Alerte hebdomadaire : ' + studentsInDifficultyList.value.length + ' étudiants sont en difficulté : ' + names,
        {
          timeout: 8000,
        }
      )
    }
  } catch (e) {
    error.value = 'Impossible de charger les données étudiants.'
    console.error(e)
  } finally {
    loading.value = false
  }
})

const lineChartData = ref({
  labels: ['2021', '2022', '2023', '2024', '2025'],
  datasets: [
    {
      label: 'Moyenne ',
      data: [15, 12, 12, 13, 14],
      borderColor: 'rgb(234, 88, 12)',
      backgroundColor: 'rgba(234, 88, 12, 0.1)',
      tension: 0.3,
      pointBackgroundColor: 'rgb(234, 88, 12)',
      pointBorderColor: '#fff',
      pointRadius: 5,
    },
  ],
})

const lineChartOptions = ref({
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    y: { beginAtZero: true, max: 20, grid: { color: 'rgba(0, 0, 0, 0.05)' } },
    x: { grid: { display: false } },
  },
})

const pieChartData = ref({
  labels: ['15,2%', '32,7%', '28,1%', '18,4%', '5,6%'],
  datasets: [
    {
      data: [15.2, 32.7, 28.1, 18.4, 5.6],
      backgroundColor: [
        'rgb(37, 99, 235)',   // blue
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

</script>

<template>
  <div v-if="loading" class="p-8 text-center text-gray-400">Chargement...</div>
  <div v-else-if="error" class="p-8 text-center text-red-500">{{ error }}</div>
  <div v-else class="flex flex-row min-w-0 h-full overflow-hidden">
    <SutdentPanelComponent class="hidden custom-md:flex flex-shrink-0 self-stretch">
      <template v-slot:title>
        <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Mes matières</h2>
      </template>
      <template v-slot:content>
        <StudentCard v-for="(subject, index) in allSubjects" :key="index" v-model="cardStates[index]" type="subject"
          :subjectLabel="subject" @select-subject="handleSelectSubject($event, index)" />
      </template>
    </SutdentPanelComponent>

    <Transition name="drawer">
      <div v-if="subjectPanelOpen" class="fixed inset-0 z-40 custom-md:hidden">
        <div class="absolute inset-0 bg-black/40" @click="subjectPanelOpen = false" />
        <div class="absolute left-0 right-0 top-0 w-full bg-white z-50 overflow-auto shadow-xl max-h-[60vh]
            md:left-0 md:right-auto md:top-0 md:h-full md:w-64 md:max-h-none">
          <SutdentPanelComponent class="w-full">
            <template #title>
              <div class="flex items-center justify-between p-4">
                <h2 class="font-bold text-[22px] tracking-tight">Mes matières</h2>
                <button @click="subjectPanelOpen = false" class="text-gray-500 hover:text-gray-800">✕</button>
              </div>
            </template>
            <template #content>
              <StudentCard v-for="(subject, index) in allSubjects" :key="index" v-model="cardStates[index]"
                type="subject" :subjectLabel="subject"
                @select-subject="handleSelectSubject($event, index); subjectPanelOpen = false" />
            </template>
          </SutdentPanelComponent>
        </div>
      </div>
    </Transition>

    <div class="flex flex-col flex-1 min-w-0 overflow-auto p-4">

      <button class="custom-md:hidden self-start mb-4 px-4 py-2 bg-blue-primary text-white rounded-md text-sm"
        @click="subjectPanelOpen = true">
        Filtrer par matière
      </button>

      <div class="flex flex-col xs:flex-row pr-8">
        <QuickInfoCard title="Étudiants en difficulté" :data="String(studentsInDifficulty)" :icon="Alerts"
          info="Moyenne < 10" color="red" />
        <QuickInfoCard title="Taux de réussite" :data="successRate + ' %'" :icon="Stats" info="Moyenne ≥ 10"
          color="green" />
      </div>

      <ResultsLayout v-model:activeIndex="activeIndex" :tabs-order="['students', 'notes', 'stats']">
        <template #tabNavComponent>
          <TabNav v-for="(item, index) in tabNavItems" :key="index" :href="item.href" :label="item.label"
            :model-value="activeIndex === index" @update:model-value="setActive(index)" />
        </template>

        <template #tab-students>
          <h2 class="text-lg font-semibold mb-4">Liste des étudiants</h2>
          <div class="space-y-2">
            <ResultDropDown v-for="group in groupsData" :key="group.id" :label="`${selectedSubjectLabel}`">
              <ul class="list-disc list-inside text-sm text-gray-secondary-text gap-x-8"
                :class="['grid', group.students.length >= 10 ? 'grid-cols-2' : 'grid-cols-1']">
                <li v-for="student in group.students" :key="student.id" class="break-inside-avoid">
                  {{ student.name }}
                </li>
                <p class="my-2 pt-2 text-sm font-semibold text-gray-primary-text">
                  Total : {{ group.students.length }} élève<span v-if="group.students.length > 1">s</span>
                </p>
              </ul>
            </ResultDropDown>
          </div>
        </template>

        <template #tab-notes>
          <h2 class="text-lg font-semibold mb-4">Notes par matière</h2>
          <div class="space-y-2">
            <ResultDropDown v-for="group in groupsData" :key="group.id" :label="`${selectedSubjectLabel}`">
              <div class="grid gap-2" :class="group.students.length > 10 ? 'grid-cols-2' : 'grid-cols-1'">
                <ResultDropDown v-for="student in group.students" :key="student.id" :label="student.name">
                  <div class="flex flex-col gap-2">
                    <div v-for="subject in student.subjects?.filter(
                      (s) => !selectedSubjectLabel || s.label === selectedSubjectLabel,
                    )" :key="subject.label">
                      <GradeCardComponent v-for="evaluation in subject.evaluations" :key="evaluation.label"
                        :label="evaluation.label" :note="evaluation.note ?? 0" class="mr-2" />
                    </div>
                    <button class="block px-3 py-1 rounded-md bg-blue-primary text-white text-sm self-start">
                      Ajouter une note
                    </button>
                  </div>
                </ResultDropDown>
              </div>
            </ResultDropDown>
          </div>
        </template>

        <template #tab-stats>
          <h2 class="text-lg font-semibold mb-4">Statistiques par matière</h2>
          <div v-if="activeIndex === 2" class="space-y-4">
            <ResultDropDown v-for="groupStat in subjectsStats" :key="groupStat.groupLabel"
              :label="`${selectedSubjectLabel}`">
              <div class="w-full bg-white p-4 rounded-md">
                <div v-for="subject in groupStat.subjects.filter(
                  (s) => !selectedSubjectLabel || s.label === selectedSubjectLabel
                )" :key="subject.label" class="mb-6">
                  <div class="grid w-full gap-4 grid-cols-1 custom-md:grid-cols-2">
                    <div class="flex flex-col h-48">
                      <p class="font-light mb-2">Répartition des notes</p>
                      <ChartComponent type="pie" :data="pieChartData" :options="pieChartOptions" class="p-4" />
                    </div>
                    <ChartComponent class="h-64 w-full p-4" type="bar" :data="{
                      labels: ['Minimum', 'Maximum'],
                      datasets: [
                        {
                          label: 'Notes',
                          data: [subject.min, subject.max],
                          backgroundColor: ['#22c55e', '#ef4444'],
                        },
                        {
                          label: 'Moyenne',
                          data: [Number(subject.moyenne), Number(subject.moyenne)],
                          type: 'line',
                          borderColor: '#3b82f6',
                          borderWidth: 2,
                          pointRadius: 0,
                        },
                      ],
                    }" :options="{
                      scales: {
                        y: { beginAtZero: true, max: 20 },
                      },
                    }" />
                    <ChartComponent class="h-64 w-full" type="line" :data="lineChartData" :options="lineChartOptions" />
                  </div>
                </div>
              </div>
            </ResultDropDown>
          </div>
        </template>
      </ResultsLayout>
    </div>
  </div>
</template>

<style scoped>
.drawer-enter-active,
.drawer-leave-active {
  transition: transform 0.3s ease, opacity 0.2s;
}

/* Mobile */
.drawer-enter-from,
.drawer-leave-to {
  transform: translateY(-100%);
  opacity: 0;
}

@media (min-width: 768px) {

  .drawer-enter-from,
  .drawer-leave-to {
    transform: translateX(-100%);
  }
}
</style>
