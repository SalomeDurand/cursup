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
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'

const tabNavItems = [
  { label: 'Étudiants', href: '#' },
  { label: 'Notes', href: '#' },
  { label: 'Statistiques', href: '#' },
]

const subjectPanelOpen = ref(false)
const activeCard = ref(0)
const activeIndex = ref(0)

const setActiveCard = (index: number) => {
  activeCard.value = index
}

const setActive = (index: number) => {
  activeIndex.value = index
}

const selectedSubjectLabel = ref<string | undefined>(undefined)
const allSubjects = computed(() => {
  const subjects = new Set<string>()
  groupsData.forEach((group) => {
    group.students.forEach((student) => {
      student.subjects?.forEach((subject) => {
        subjects.add(subject.label)
      })
    })
  })
  return Array.from(subjects)
})
const groupsData: Group[] = [
  {
    id: 0,
    label: 'Groupe A',
    students: [
      {
        id: 0,
        name: 'Alice',
        studentNumber: 'S0',
        group: 'A',
        level: '6ème',
        subjects: [
          {
            label: 'Math',
            evaluations: [
              { label: 'Évaluation n°1', note: 11 },
              { label: 'Évaluation n°2', note: 13 },
            ],
          },
          {
            label: 'Physique',
            evaluations: [
              { label: 'Évaluation n°1', note: 14 },
              { label: 'Évaluation n°2', note: 12 },
            ],
          },
        ],
      },
      {
        id: 1,
        name: 'Bob',
        studentNumber: 'S1',
        group: 'A',
        level: '6ème',
        subjects: [
          {
            label: 'Math',
            evaluations: [
              { label: 'Évaluation n°1', note: 15 },
              { label: 'Évaluation n°2', note: 12 },
            ],
          },
          {
            label: 'Physique',
            evaluations: [
              { label: 'Évaluation n°1', note: 10 },
              { label: 'Évaluation n°2', note: 16 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 1,
    label: 'Groupe B',
    students: [
      {
        id: 2,
        name: 'Charlie',
        studentNumber: 'S2',
        group: 'B',
        level: '5ème',
        subjects: [
          {
            label: 'Math',
            evaluations: [
              { label: 'Évaluation n°1', note: 13 },
              { label: 'Évaluation n°2', note: 15 },
            ],
          },
          {
            label: 'Physique',
            evaluations: [
              { label: 'Évaluation n°1', note: 12 },
              { label: 'Évaluation n°2', note: 14 },
            ],
          },
        ],
      },
      {
        id: 3,
        name: 'David',
        studentNumber: 'S3',
        group: 'B',
        level: '5ème',
        subjects: [
          {
            label: 'Math',
            evaluations: [
              { label: 'Évaluation n°1', note: 10 },
              { label: 'Évaluation n°2', note: 9 },
            ],
          },
          {
            label: 'Physique',
            evaluations: [
              { label: 'Évaluation n°1', note: 15 },
              { label: 'Évaluation n°2', note: 13 },
            ],
          },
        ],
      },
    ],
  },
];

const subjectsStats = computed(() => {
  return groupsData.map((group) => {
    const groupStats: Record<string, number[]> = {}

    group.students.forEach((student) => {
      student.subjects?.forEach((subject) => {
        subject.evaluations.forEach((evalItem) => {
          if (!groupStats[subject.label]) groupStats[subject.label] = []
          groupStats[subject.label].push(evalItem.note)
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

const handleSelectSubject = (label: string, index: number) => {
  selectedSubjectLabel.value = label
  Object.keys(cardStates.value).forEach((key) => {
    cardStates.value[Number(key)] = Number(key) === index
  })
  setActiveCard(index)
}

onMounted(() => {
  if (allSubjects.value.length > 0) {
    cardStates.value[0] = true
    selectedSubjectLabel.value = allSubjects.value[0]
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
  <div class="flex flex-row min-w-0 h-full overflow-hidden">
    <SutdentPanelComponent class="hidden custom-md:flex flex-shrink-0 self-stretch">
      <template v-slot:title>
        <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Mes matières</h2>
      </template>
      <template v-slot:content>
        <StudentCard
          v-for="(subject, index) in allSubjects"
          :key="index"
          v-model="cardStates[index]"
          type="subject"
          :subjectLabel="subject"
          @select-subject="handleSelectSubject($event, index)"
        />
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
              <StudentCard
                v-for="(subject, index) in allSubjects"
                :key="index"
                v-model="cardStates[index]"
                type="subject"
                :subjectLabel="subject"
                @select-subject="handleSelectSubject($event, index); subjectPanelOpen = false"
              />
            </template>
          </SutdentPanelComponent>
        </div>
      </div>
    </Transition>

    <div class="flex flex-col flex-1 min-w-0 overflow-auto p-4">

      <button
        class="custom-md:hidden self-start mb-4 px-4 py-2 bg-blue-primary text-white rounded-md text-sm"
        @click="subjectPanelOpen = true"
      >
        Filtrer par matière
      </button>

      <div class="flex flex-col xs:flex-row pr-8">
        <QuickInfoCard title="Étudiants en difficulté" data="65" :icon="Alerts" info="+5 élèves par rapport à 2024-25" color="red" />
        <QuickInfoCard title="Taux de réussite" data="89 %" :icon="Stats" info="+1 % par rapport à 2024-25" color="green" />
      </div>

      <ResultsLayout v-model:activeIndex="activeIndex" :tabs-order="['students', 'notes', 'stats']">
        <template #tabNavComponent>
          <TabNav
            v-for="(item, index) in tabNavItems"
            :key="index"
            :href="item.href"
            :label="item.label"
            :model-value="activeIndex === index"
            @update:model-value="setActive(index)"
          />
        </template>

        <template #tab-students>
          <h2 class="text-lg font-semibold mb-4">Liste des étudiants</h2>
          <div class="space-y-2">
            <ResultDropDown v-for="group in groupsData" :key="group.id" :label="group.label">
              <ul
                class="list-disc list-inside text-sm text-gray-secondary-text gap-x-8"
                :class="['grid', group.students.length >= 10 ? 'grid-cols-2' : 'grid-cols-1']"
              >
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
            <ResultDropDown v-for="group in groupsData" :key="group.id" :label="group.label">
              <div
                class="grid gap-2"
                :class="group.students.length > 10 ? 'grid-cols-2' : 'grid-cols-1'"
              >
                <ResultDropDown
                  v-for="student in group.students"
                  :key="student.id"
                  :label="student.name"
                >
                  <div class="flex flex-col gap-2">
                    <div
                      v-for="subject in student.subjects?.filter(
                        (s) => !selectedSubjectLabel || s.label === selectedSubjectLabel,
                      )"
                      :key="subject.label"
                    >
                      <GradeCardComponent
                        v-for="evaluation in subject.evaluations"
                        :key="evaluation.label"
                        :label="evaluation.label"
                        :note="evaluation.note"
                        class="mr-2"
                      />
                    </div>
                    <button
                      class="block px-3 py-1 rounded-md bg-blue-primary text-white text-sm self-start"
                    >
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
            <ResultDropDown
              v-for="groupStat in subjectsStats"
              :key="groupStat.groupLabel"
              :label="groupStat.groupLabel"
            >
              <div class="w-full bg-white p-4 rounded-md">
                <div
                  v-for="subject in groupStat.subjects.filter(
            (s) => !selectedSubjectLabel || s.label === selectedSubjectLabel
          )"
                  :key="subject.label"
                  class="mb-6"
                >
                  <p class="font-semibold mb-2">{{ subject.label }}</p>
                  <div class="grid w-full gap-4 grid-cols-1 custom-md:grid-cols-2">
                    <div class="flex flex-col h-48">
                      <p class="font-light mb-2">Répartition des notes</p>
                      <ChartComponent type="pie" :data="pieChartData" :options="pieChartOptions" class="p-4" />
                    </div>
                    <ChartComponent
                      class="h-64 w-full p-4"
                      type="bar"
                      :data="{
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
              }"
                      :options="{
                scales: {
                  y: { beginAtZero: true, max: 20 },
                },
              }"
                    />
                    <ChartComponent
                      class="h-64 w-full"
                      type="line"
                      :data="lineChartData"
                      :options="lineChartOptions"
                    />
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
.drawer-enter-active, .drawer-leave-active { transition: transform 0.3s ease, opacity 0.2s; }

/* Mobile */
.drawer-enter-from, .drawer-leave-to { transform: translateY(-100%); opacity: 0; }

@media (min-width: 768px) {
  .drawer-enter-from, .drawer-leave-to { transform: translateX(-100%); }
}
</style>
