<script lang="ts" setup>
import TabNav from '@/components/common/TabNav.vue';
import { useRoute } from 'vue-router'
import { ref, computed, type Component } from 'vue'
import DropDown from '@/components/dropDown.vue';
import gradeCardComponent from '@/components/student/gradeCardComponent.vue';
import resultDropDown from '@/components/resultDropDown.vue';

import CheckCircle from '~icons/material-symbols/check-circle'
import Cancel from '~icons/material-symbols/cancel'
import HourglassEmpty from '~icons/material-symbols/hourglass-empty'
import AnnotationComponent from '@/components/student/AnnotationComponent.vue';

const tabNavItems = [
  { label: 'Notes'},
  { label: 'Annotations'},
]

const dropDownItems = [
  { label: '2025-2026'},
  { label: '2024-2025'},
  { label: '2023-2024'},
]

const selectedYear = ref('2025-2026')

const ueData = [
  {
    ueLabel: 'UE1 - Programmation',
    ueStatus: 'valid',
    year: '2025-2026',
    subjects: [
      {
        label: 'Mathématiques',
        note: 15,
        evaluations: [
          { label: 'Évaluation n°1', note: 20 },
          { label: 'Évaluation n°2', note: 10 }
        ]
      },
      {
        label: 'Autre',
        note: 10,
        evaluations: [
          { label: 'Évaluation n°2', note: 10 }
        ]
      },
      {
        label: 'Autre',
        note: 6,
        evaluations: [{ label: 'Évaluation n°2', note: 6 }]
      }
    ]
  },
  {
    ueLabel: 'UE2 - Programmation',
    ueStatus: 'invalid',
    year: '2025-2026',
    subjects: [
      {
        label: 'Autre',
        note: 10,
        evaluations: [
          { label: 'Évaluation n°2', note: 10 }
        ]
      },
      {
        label: 'Autre',
        note: 6,
        evaluations: [
          { label: 'Évaluation n°2', note: 6 }
        ]
      }
    ]
  },
  {
    ueLabel: 'UE3 - Programmation',
    ueStatus: 'pending',
    year: '2024-2025',
    subjects: [
      {
        label: 'Autre',
        note: 15,
        evaluations: [
          { label: 'Évaluation n°2', note: 15 }
        ]
      },
      {
        label: 'Autre',
        note: 6,
        evaluations: [
          { label: 'Évaluation n°2', note: 6 }
        ]
      },
      {
        label: 'Autre',
        note: 15,
        evaluations: [
          { label: 'Évaluation n°2', note: 15 }
        ]
      }
    ]
  }
]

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

const filteredUeData = computed(() => {
  return ueData.filter(ue => ue.year === selectedYear.value)
})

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
        <div v-show="activeIndex === 0" class="p-4 space-y-6 bg-white rounded-md mx-4 mb-4">
        <h2 class="text-lg font-semibold">Notes</h2>

        <div v-for="(ue, ueIndex) in filteredUeData" :key="ueIndex" class="space-y-2">
            <h3 class="text-sm font-medium text-gray-secondary-text flex items-center gap-2">
            {{ ue.ueLabel }}
            <component :is="getStatusIcon(ue.ueStatus)" :class="getStatusColor(ue.ueStatus)" class="w-5 h-5" />
            </h3>

            <resultDropDown
            v-for="(subject, index) in ue.subjects"
            :key="index"
            :label="subject.label"
            :note="subject.note"
            >
            <gradeCardComponent
                v-for="(evaluation, evalIndex) in subject.evaluations"
                :key="evalIndex"
                :label="evaluation.label"
                :note="evaluation.note"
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
