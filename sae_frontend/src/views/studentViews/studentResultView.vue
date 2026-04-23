<script lang="ts" setup>
import TabNav from '@/components/common/TabNav.vue';
import { useRoute } from 'vue-router'
import { ref, computed, onMounted, watch, type Component } from 'vue'
import DropDown from '@/components/dropDown.vue';
import gradeCardComponent from '@/components/student/gradeCardComponent.vue';
import resultDropDown from '@/components/resultDropDown.vue';

import CheckCircle from '~icons/material-symbols/check-circle'
import Cancel from '~icons/material-symbols/cancel'
import HourglassEmpty from '~icons/material-symbols/hourglass-empty'
import AnnotationComponent from '@/components/student/AnnotationComponent.vue';

import { useStudentStore } from '@/stores/studentStore';

const studentStore = useStudentStore()

const tabNavItems = [
  { label: 'Notes'},
  { label: 'Annotations'},
]

const selectedYear = ref('2025-2026')

const dropDownItems = computed(() => {
  if (studentStore.availableYears.length > 0) {
    return studentStore.availableYears.map(y => ({ label: y }))
  }
  return [{ label: '2025-2026' }]
})

onMounted(async () => {
  await studentStore.fetchYears()
  if (studentStore.availableYears.length > 0) {
    selectedYear.value = studentStore.availableYears[0]
  }
  await studentStore.fetchGrades(undefined, undefined, selectedYear.value)
  await studentStore.fetchStudents(selectedYear.value)
})

watch(selectedYear, async (newYear) => {
  studentStore.selectedYear = newYear
  await studentStore.fetchGrades(undefined, undefined, newYear)
})

const filteredUeData = computed(() => {
  const student = studentStore.currentStudentGrades
  if (!student) return []
  return student.ues
})

const annotationsData = [
  {
    type: 'positive',
    label: 'Excellent travail sur le projet de programmation. Code propre et bien documenté.',
    author: 'M. Dupont',
    date: '15/12/2025',
    year: '2025-2026'
  },
  {
    type: 'negative',
    label: 'Retard répété aux cours de mathématiques. Merci de faire un effort de ponctualité.',
    author: 'Mme Martin',
    date: '10/12/2025',
    year: '2025-2026'
  },
  {
    type: 'positive',
    label: 'Participation active en cours et bonne progression ce semestre.',
    author: 'M. Bernard',
    date: '05/12/2025',
    year: '2024-2025'
  }
]

const filteredAnnotationsData = computed(() => {
  return annotationsData.filter(a => a.year === selectedYear.value)
})

const getStatusIcon = (status: string): Component => {
  if (status === 'valid') return CheckCircle
  if (status === 'invalid') return Cancel
  return HourglassEmpty
}

const getStatusColor = (status: string): string => {
  if (status === 'valid') return 'text-green-primary'
  if (status === 'invalid') return 'text-red-primary'
  return 'text-orange-primary'
}

const route = useRoute()
const activeIndex = ref(Number(route.query.tab) || 0)

const setActive = (index: number) => {
  activeIndex.value = index
}

defineExpose({
  activeIndex,
  setActive,
  getStatusIcon,
  getStatusColor,
  selectedYear,
})
</script>
<template>
    <div class="flex-1 overflow-auto bg-gray-light-bg">
    <div class="flex items-center gap-4 p-4">
        <slot name="tabNavComponent">
        <TabNav v-for="(item, index) in tabNavItems" :key="index" :label="item.label"
            :model-value="activeIndex === index" @update:model-value="setActive(index)" />
        </slot>
        <div class="ml-auto">
        <slot name="listComponent">
            <DropDown :options="dropDownItems" placeholder="Année scolaire" v-model="selectedYear" />
        </slot>
        </div>
    </div>
    <slot name="mainElement">
        <div v-if="studentStore.loading" class="p-4 text-center text-gray-secondary-text">
          Chargement des notes...
        </div>

        <div v-else-if="studentStore.error" class="p-4 text-center text-red-primary">
          {{ studentStore.error }}
        </div>

        <div v-show="activeIndex === 0 && !studentStore.loading" class="p-4 space-y-6 bg-white rounded-md mx-4 mb-4">
        <h2 class="text-lg font-semibold">Notes</h2>

        <div v-if="filteredUeData.length === 0 && !studentStore.loading" class="text-gray-secondary-text text-sm">
          Aucune note disponible pour cette année scolaire.
        </div>

        <div v-for="(ue, ueIndex) in filteredUeData" :key="ueIndex" class="space-y-2">
            <h3 class="text-sm font-medium text-gray-secondary-text flex items-center gap-2">
            {{ ue.ueLabel }}
            <component :is="getStatusIcon(ue.ueStatus)" :class="getStatusColor(ue.ueStatus)" class="w-5 h-5" />
            </h3>

            <resultDropDown
            v-for="(subject, index) in ue.subjects"
            :key="index"
            :label="subject.label"
            :note="subject.note ?? 0"
            >
            <gradeCardComponent
                v-for="(evaluation, evalIndex) in subject.evaluations"
                :key="evalIndex"
                :label="evaluation.label"
                :note="evaluation.note ?? 0"
            />
            </resultDropDown>
        </div>
        </div>
        <div v-show="activeIndex === 1" class="p-4 space-y-6 bg-white rounded-md mx-4 mb-4">
        <h2 class="text-lg font-semibold">Annotations</h2>
        <AnnotationComponent
          v-for="(annotation, index) in filteredAnnotationsData"
          :key="index"
          :type="annotation.type"
          :label="annotation.label"
          :author="annotation.author"
          :date="annotation.date"
        />
        </div>
    </slot>
    </div>
</template>
