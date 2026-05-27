<script setup lang="ts">
import SutdentPanelComponent from '@/components/student/sutdentPanelComponent.vue'
import StudentCard from '@/components/student/StudentCard.vue'
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import { computed, ref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import GroupStudent from '~icons/material-symbols/groups'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'
import Edit from '~icons/material-symbols/edit-document-outline'
import { difficultyFilter } from '@/util.ts'
import type { Group } from '@/types/group'

const toast = useToast()
const typedDifficultyFilter = computed(() => difficultyFilter.value)
const activeCard = ref(0)
const setActiveCard = (index: number) => {
  activeCard.value = index
}
const selectedCard = computed(() => activeCard.value)
const studentPanelOpen = ref(false)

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

  switch (typedDifficultyFilter.value) {
    case 'enDifficulte':
      return selectedGroup.value.students.filter((s) => s.enDifficulte)
    case 'normal':
      return selectedGroup.value.students.filter((s) => !s.enDifficulte)
    default:
      return selectedGroup.value.students
  }
})

const studentsInDifficultyList = computed(() => {
  const allInDifficulty = groupsData.flatMap((g) => g.students).filter((s) => s.enDifficulte)
  // De-duplicate by student id to avoid repeating the same student in the toast
  return Array.from(new Map(allInDifficulty.map((s) => [s.id, s])).values())
})

onMounted(() => {
  // Monday alert
  const today = new Date()
  if (today.getDay() === 1 && studentsInDifficultyList.value.length > 0) {
    const names = studentsInDifficultyList.value.map((s) => s.name).join(', ')
    toast.warning(
      'Alerte hebdomadaire : ' +
        studentsInDifficultyList.value.length +
        ' étudiants sont en difficulté : ' +
        names,
      {
        timeout: 8000,
      },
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
  <div class="flex flex-col custom-md:flex-row  h-screen bg-gray-100 gap-4 min-h-0">
    <SutdentPanelComponent class="hidden custom-md:flex w-64 flex-shrink-0 h-full">      <template v-slot:title>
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

    <Transition name="drawer">
      <div v-if="studentPanelOpen" class="fixed inset-0 z-40 custom-md:hidden">
        <div class="absolute inset-0 bg-black/40" @click="studentPanelOpen = false" />
        <div class="absolute left-0 right-0 top-0 w-full bg-white z-50 overflow-auto shadow-xl max-h-[60vh]
            md:left-0 md:right-auto md:top-0 md:h-full md:w-64 md:max-h-none">
          <SutdentPanelComponent class="w-full">
            <template #title>
              <div class="flex items-center justify-between p-4">
                <h2 class="font-bold text-[22px] tracking-tight">Mes matières</h2>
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
              />
            </template>
          </SutdentPanelComponent>
        </div>
      </div>
    </Transition>

    <div class="flex flex-col flex-1 bg-gray-100 p-4 gap-4 overflow-auto">
      <button
        class="custom-md:hidden self-start mb-4 px-4 py-2 bg-blue-primary text-white rounded-md text-sm"
        @click="studentPanelOpen = true"
      >
        Filtrer par matière
      </button>

      <div class="flex flex-wrap gap-4">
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
        class="flex-1 bg-white rounded-lg shadow-md flex flex-col items-start gap-3 border border-gray-border p-5 min-h-[400px]"
      >
        <div class="flex items-center w-full justify-between">
          <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight flex-shrink-0">
            {{ selectedGroup.label }}
          </h2>
          <div class="flex gap-2 mb-3">
            <button
              class="px-3 py-1 rounded-lg"
              :class="{
                'bg-blue-primary text-white': typedDifficultyFilter === 'all',
                'bg-gray-200': typedDifficultyFilter !== 'all',
              }"
              @click="typedDifficultyFilter = 'all'"
            >
              Tous
            </button>

            <button
              class="px-3 py-1 rounded-lg"
              :class="{
                'bg-red-primary text-white': typedDifficultyFilter === 'enDifficulte',
                'bg-gray-200': typedDifficultyFilter !== 'enDifficulte',
              }"
              @click="typedDifficultyFilter = 'enDifficulte'"
            >
              En difficulté
            </button>

            <button
              class="px-3 py-1 rounded-lg"
              :class="{
                'bg-green-primary text-white': typedDifficultyFilter === 'normal',
                'bg-gray-200': typedDifficultyFilter !== 'normal',
              }"
              @click="typedDifficultyFilter = 'normal'"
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
