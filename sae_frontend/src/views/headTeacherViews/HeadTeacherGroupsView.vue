<script setup lang="ts">
import SutdentPanelComponent from '@/components/student/sutdentPanelComponent.vue'
import StudentCard from '@/components/student/StudentCard.vue'
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import { computed, ref } from 'vue'
import GroupStudent from '~icons/material-symbols/groups'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'
import Edit from '~icons/material-symbols/edit-document-outline'
import { difficultyFilter } from '@/util.ts'
import type { Group } from '@/types/group'

const activeCard = ref(0)
const setActiveCard = (index: number) => {
  activeCard.value = index
}
const selectedCard = computed(() => activeCard.value)

const groupsData: Group[] = [
  {
    id: 0,
    label: 'Groupe A',
    students: [
      {
        id: 1,
        name: 'Sophie Leclerc',
        studentNumber: '2024004',
        group: 'R3-G3',
        level: 'BUT 2',
        average: 9.5,
        enDifficulte: true,
      },
      {
        id: 2,
        name: 'Pierre Durant',
        studentNumber: '2024003',
        group: 'R3-G2',
        level: 'BUT 2',
        average: 12.3,
        enDifficulte: true,
      },
    ],
    stats: { suivi: 20, enDifficulte: 2, tauxReussite: '95%', annotations: 3 },
  },
  {
    id: 1,
    label: 'Groupe B',
    students: [
      {
        id: 1,
        name: 'Sophie Leclerc',
        studentNumber: '2024004',
        group: 'R3-G3',
        level: 'BUT 2',
        average: 9.5,
        enDifficulte: true,
      },
      {
        id: 2,
        name: 'Pierre Durant',
        studentNumber: '2024003',
        group: 'R3-G2',
        level: 'BUT 2',
        average: 12.3,
        enDifficulte: true,
      },
    ],
    stats: { suivi: 15, enDifficulte: 1, tauxReussite: '90%', annotations: 2 },
  },
  {
    id: 2,
    label: 'Groupe C',
    students: [
      {
        id: 1,
        name: 'Sophie Leclerc',
        studentNumber: '2024004',
        group: 'R3-G3',
        level: 'BUT 2',
        average: 9.5,
        enDifficulte: true,
      },
      {
        id: 2,
        name: 'Pierre Durant',
        studentNumber: '2024003',
        group: 'R3-G2',
        level: 'BUT 2',
        average: 12.3,
        enDifficulte: true,
      },
    ],
    stats: { suivi: 30, enDifficulte: 2, tauxReussite: '88%', annotations: 4 },
  },
]

const selectedGroup = computed(
  () => groupsData.find((g) => g.id === selectedCard.value) ?? groupsData[0],
)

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
</script>

<template>
  <div class="flex gap-4 h-screen overflow-hidden">
    <SutdentPanelComponent>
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
        />
      </template>
    </SutdentPanelComponent>

    <div class="flex flex-col flex-1 bg-gray-100 p-4 gap-4 overflow-y-auto">
      <div class="flex gap-4 flex-shrink-0">
        <QuickInfoCard
          title="Étudiants suivis"
          :data="selectedGroup.stats?.suivi ?? 0"
          :icon="GroupStudent"
          color="blue"
        />
        <QuickInfoCard
          title="Étudiants en difficulté"
          :data="selectedGroup.stats?.enDifficulte ?? 0"
          :icon="Alerts"
          color="red"
        />
        <QuickInfoCard
          title="Taux de réussite"
          :data="selectedGroup.stats?.tauxReussite ?? 0"
          :icon="Stats"
          color="green"
        />
        <QuickInfoCard
          title="Annotations"
          :data="selectedGroup.stats?.annotations ?? 0"
          :icon="Edit"
          color="yellow"
        />
      </div>

      <div
        class="flex-1 bg-white rounded-lg shadow-md flex flex-col items-start gap-3 border border-gray-border p-5 min-h-0"
      >
        <div class="flex items-center w-full justify-between">
          <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight flex-shrink-0">
            {{ selectedGroup.label }}
          </h2>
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
