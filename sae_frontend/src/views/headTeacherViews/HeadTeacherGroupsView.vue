<script setup lang="ts">
import SutdentPanelComponent from '@/components/student/sutdentPanelComponent.vue'
import StudentCard from '@/components/student/StudentCard.vue'
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import { computed, ref } from 'vue'
import GroupStudent from '~icons/material-symbols/groups'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'
import Edit from '~icons/material-symbols/edit-document-outline'

const activeCard = ref(0)
const setActiveCard = (index: number) => {
  activeCard.value = index
}
const selectedCard = computed(() => activeCard.value)

type Student = {
  id: number
  name: string,
  enDifficulte?: boolean
}

type Group = {
  id: number
  label: string
  students: Student[]
  stats: {
    suivi: number
    enDifficulte: number
    tauxReussite: string
    annotations: number
  }
}

const groupsData: Group[] = [
  {
    id: 0,
    label: 'Groupe A',
    students: [
      { id: 0, name: 'Alice', enDifficulte: true },
      { id: 1, name: 'Bob' },
      { id: 2, name: 'Charlie', enDifficulte: true },
    ],
    stats: { suivi: 20, enDifficulte: 2, tauxReussite: '95%', annotations: 3 },
  },
  {
    id: 1,
    label: 'Groupe B',
    students: [
      { id: 3, name: 'David' },
      { id: 4, name: 'Emma', enDifficulte: true },
    ],
    stats: { suivi: 15, enDifficulte: 1, tauxReussite: '90%', annotations: 2 },
  },
  {
    id: 2,
    label: 'Groupe C',
    students: [
      { id: 5, name: 'Fiona' },
      { id: 6, name: 'George', enDifficulte: true },
      { id: 7, name: 'Hugo', enDifficulte: true },
    ],
    stats: { suivi: 30, enDifficulte: 2, tauxReussite: '88%', annotations: 4 },
  },
]

const selectedGroup = computed(() => groupsData.find(g => g.id === selectedCard.value) ?? groupsData[0])

const difficultyFilter = ref<'all' | 'inDifficulty' | 'normal'>('all')

const filteredStudents = computed(() => {
  if (!selectedGroup.value) return []

  switch (difficultyFilter.value) {
    case 'inDifficulty':
      return selectedGroup.value.students.filter(s => s.enDifficulte)
    case 'normal':
      return selectedGroup.value.students.filter(s => !s.enDifficulte)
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
          :data="selectedGroup.stats.suivi"
          :icon="GroupStudent"
          color="blue"
        />
        <QuickInfoCard
          title="Étudiants en difficulté"
          :data="selectedGroup.stats.enDifficulte"
          :icon="Alerts"
          color="red"
        />
        <QuickInfoCard
          title="Taux de réussite"
          :data="selectedGroup.stats.tauxReussite"
          :icon="Stats"
          color="green"
        />
        <QuickInfoCard
          title="Annotations"
          :data="selectedGroup.stats.annotations"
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
            :class="{'bg-blue-primary text-white': difficultyFilter === 'all', 'bg-gray-200': difficultyFilter !== 'all'}"
            @click="difficultyFilter = 'all'"
          >Tous</button>

          <button
            class="px-3 py-1 rounded-lg"
            :class="{'bg-red-primary text-white': difficultyFilter === 'inDifficulty', 'bg-gray-200': difficultyFilter !== 'inDifficulty'}"
            @click="difficultyFilter = 'inDifficulty'"
          >En difficulté</button>

          <button
            class="px-3 py-1 rounded-lg"
            :class="{'bg-green-primary text-white': difficultyFilter === 'normal', 'bg-gray-200': difficultyFilter !== 'normal'}"
            @click="difficultyFilter = 'normal'"
          >Normaux</button>
        </div>
        </div>
        <div class="flex flex-col w-full gap-2 overflow-y-auto">
          <studentCard
            v-for="student in filteredStudents"
            :key="student.id"
            variant="banner"
            :in-difficulty="student.enDifficulte"
          />
        </div>
      </div>
    </div>
  </div>
</template>

