<script setup lang="ts">
import StudentCard from '../../components/student/StudentCard.vue'
import { computed, ref } from 'vue'
import SutdentPanelComponent from '@/components/student/sutdentPanelComponent.vue'
import TabNav from '@/components/common/TabNav.vue'
import ResultsLayout from '@/components/layouts/ResultLayout.vue'
import ResultDropDown from '@/components/resultDropDown.vue'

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

type Student = {
  id: number
  name: string
  subjects: { label: string; note: number }[]
}

type Group = {
  id: number
  label: string
  students: Student[]
}

const groupsData: Group[] = [
  {
    id: 0,
    label: 'Groupe A',
    students: [
      { id: 0, name: 'Alice', subjects: [{ label: 'Math', note: 15 }, { label: 'Physique', note: 12 }] },
      { id: 1, name: 'Bob', subjects: [{ label: 'Math', note: 10 }, { label: 'Physique', note: 14 }] },
    ],
  },
  {
    id: 1,
    label: 'Groupe B',
    students: [
      { id: 2, name: 'Charlie', subjects: [{ label: 'Math', note: 18 }, { label: 'Physique', note: 16 }] },
      { id: 3, name: 'David', subjects: [{ label: 'Math', note: 11 }, { label: 'Physique', note: 13 }] },
    ],
  },
]

const subjectsStats = computed(() => {
  const allSubjects: Record<string, number[]> = {}
  groupsData.forEach(group => {
    group.students.forEach(student => {
      student.subjects.forEach(s => {
        if (!allSubjects[s.label]) allSubjects[s.label] = []
        allSubjects[s.label].push(s.note)
      })
    })
  })
  return Object.entries(allSubjects).map(([label, notes]) => ({
    label,
    moyenne: (notes.reduce((a, b) => a + b, 0) / notes.length).toFixed(2),
    min: Math.min(...notes),
    max: Math.max(...notes),
  }))
})
</script>

<template>
  <div class="flex gap-4 h-screen">
    <SutdentPanelComponent>
      <template v-slot:title>
        <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Mes étudiants</h2>
      </template>
      <template v-slot:content>
        <StudentCard
          v-for="(card, index) in groupsData"
          :key="index"
          :model-value="activeCard === index"
          @update:model-value="setActiveCard(index)"
          type="subject"
        />
      </template>
    </SutdentPanelComponent>

    <div class="flex flex-col flex-1 pr-4">
      <div class="pr-8">
        <StudentCard variant="banner" :selectedCard="selectedCard" type="subject"/>
      </div>

      <ResultsLayout
        v-model:activeIndex="activeIndex"
        :tabs-order="['students', 'notes', 'stats']"
      >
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
            <ResultDropDown
              v-for="group in groupsData"
              :key="group.id"
              :label="group.label"
            >
              <ul class="pl-2 text-sm text-gray-600 space-y-1">
                <li v-for="student in group.students" :key="student.id">
                  {{ student.name }}
                </li>
              </ul>
            </ResultDropDown>
          </div>
        </template>

        <template #tab-notes>
          <h2 class="text-lg font-semibold mb-4">Notes par matière</h2>
          <div class="space-y-2">
            <ResultDropDown
              v-for="group in groupsData"
              :key="group.id"
              :label="group.label"
            >
              <ul class="pl-2 text-sm text-gray-600 space-y-1">
                <li v-for="student in group.students" :key="student.id">
                  {{ student.name }}
                  <ul class="pl-4">
                    <li v-for="subject in student.subjects" :key="subject.label">
                      {{ subject.label }} : {{ subject.note }}
                    </li>
                  </ul>
                </li>
              </ul>
            </ResultDropDown>
          </div>
        </template>

        <template #tab-stats>
          <h2 class="text-lg font-semibold mb-4">Statistiques par matière</h2>
          <div class="space-y-2">
            <ResultDropDown
              v-for="stat in subjectsStats"
              :key="stat.label"
              :label="stat.label"
            >
              <ul class="pl-2 text-sm text-gray-600 space-y-1">
                <li>Moyenne : {{ stat.moyenne }}</li>
                <li>Minimum : {{ stat.min }}</li>
                <li>Maximum : {{ stat.max }}</li>
              </ul>
            </ResultDropDown>
          </div>
        </template>

      </ResultsLayout>
    </div>
  </div>
</template>
