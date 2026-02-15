<script setup lang="ts">
import StudentCard from '../../components/student/StudentCard.vue'
import { computed, ref } from 'vue'
import SutdentPanelComponent from '@/components/student/sutdentPanelComponent.vue'
import TabNav from '@/components/common/TabNav.vue'
import ResultsLayout from '@/components/layouts/ResultLayout.vue'
import ResultDropDown from '@/components/resultDropDown.vue'
import GradeCardComponent from '@/components/student/gradeCardComponent.vue'
import ChartComponent from '@/components/charts/ChartComponent.vue'
import type { Group } from '@/types/group'

const tabNavItems = [
  { label: 'Étudiants', href: '#' },
  { label: 'Notes', href: '#' },
  { label: 'Statistiques', href: '#' },
]

const activeCard = ref(0)
const activeIndex = ref(0)

const setActiveCard = (index: number) => {
  activeCard.value = index
}

const setActive = (index: number) => {
  activeIndex.value = index
}

const selectedCard = computed(() => activeCard.value)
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
</script>

<template>
  <div class="flex gap-4 h-screen">
    <SutdentPanelComponent>
      <template v-slot:title>
        <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Mes étudiants</h2>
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

    <div class="flex flex-col flex-1 pr-4">
      <div class="pr-8">
        <StudentCard
          variant="banner"
          :selectedCard="selectedCard"
          type="subject"
          :subjectLabel="selectedSubjectLabel"
          class="mt-6"
        />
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
                  Total : {{ group.students.length }} élève<span v-if="group.students.length > 1"
                    >s</span
                  >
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
          <div v-if="activeIndex === 2" class="space-y-2">
            <ResultDropDown
              v-for="groupStat in subjectsStats"
              :key="groupStat.groupLabel"
              :label="groupStat.groupLabel"
            >
              <div class="space-y-3">
                <div
                  v-for="subject in groupStat.subjects.filter(
                    (s) => !selectedSubjectLabel || s.label === selectedSubjectLabel,
                  )"
                  :key="subject.label"
                  class="pl-2"
                >
                  <div class="flex pl-4 text-sm text-gray-secondary-text space-y-1">
                    <ChartComponent
                      type="pie"
                      :data="{
                        labels: ['Minimum', 'Moyenne', 'Maximum'],
                        datasets: [
                          {
                            data: [subject.min, Number(subject.moyenne), subject.max],
                            backgroundColor: ['#22c55e', '#3b82f6', '#ef4444'],
                          },
                        ],
                      }"
                    />
                    <ChartComponent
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
                          y: {
                            beginAtZero: true,
                            max: 20,
                          },
                        },
                      }"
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
