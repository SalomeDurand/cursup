<script lang="ts" setup>
import AppHeader from '@/components/common/AppHeader.vue'
import TabNav from '../TabNav.vue';
import { ref, type Component } from 'vue'
import DropDown from '../dropDown.vue';
import gradeCardComponent from '../gradeCardComponent.vue';
import resultDropDown from '../resultDropDown.vue';

import CheckCircle from '~icons/material-symbols/check-circle'
import Cancel from '~icons/material-symbols/cancel'
import HourglassEmpty from '~icons/material-symbols/hourglass-empty'
import Annotation from '../student/Annotation.vue';

const tabNavItems = [
  { label: 'Notes', href: '#'}, //put notes link in the href
  { label: 'Annotations', href: '#'}, //put annotations link in the href
]

const dropDownItems = [
  { label: '2025-2026'},
  { label: '2024-2025'},
  { label: '2023-2024'},
]

const ueData = [
  {
    ueLabel: 'UE1 - Programmation',
    ueStatus: 'valid',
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

const activeIndex = ref(0)

const setActive = (index: number) => {
  activeIndex.value = index
}

</script>
<template>
  <div class="flex h-screen">
    <slot name="sidebar"></slot>

    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- Header -->
      <AppHeader :hasSearch="true">
        <template v-slot:title>Résultats</template>
        <template v-slot:description>Récapitulatif de vos résultats et annotations.</template>
        <template v-slot:user_name>John Doe</template>
      </AppHeader>

      <!-- Main content -->
      <div class="flex-1 overflow-auto bg-gray-light-bg">
        <div class="flex items-center gap-4 p-4">
          <slot name="tabNavComponent">
            <TabNav v-for="(item, index) in tabNavItems" :key="index" :href="item.href" :label="item.label"
              :model-value="activeIndex === index" @update:model-value="setActive(index)" />
          </slot>
          <div class="ml-auto">
            <slot name="listComponent">
              <DropDown :options="dropDownItems" placeholder="Année scolaire" />
            </slot>
          </div>
        </div>
        <slot name="mainElement">
          <div v-show="activeIndex === 0" class="p-4 space-y-6 bg-white rounded-md mx-4 mb-4">
            <h2 class="text-lg font-semibold">Notes</h2>
            
            <div v-for="(ue, ueIndex) in ueData" :key="ueIndex" class="space-y-2">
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
            <Annotation></Annotation>
          </div>
        </slot>
      </div>
    </div>
  </div>
</template>
