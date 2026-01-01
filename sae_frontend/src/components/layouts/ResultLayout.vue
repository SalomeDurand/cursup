<script lang="ts" setup>
import AppHeader from '@/components/common/AppHeader.vue'
import TabNav from '../TabNav.vue';
import { ref } from 'vue'
import DropDown from '../dropDown.vue';
import gradeCardComponent from '../gradeCardComponent.vue';
import resultDropDown from '../resultDropDown.vue';

const tabNavItems = [
  { label: 'Notes', href: '#'}, //put notes link in the href
  { label: 'Annotations', href: '#'}, //put annotations link in the href
]

const dropDownItems = [
  { label: '2025-2026'},
  { label: '2024-2025'},
  { label: '2023-2024'},
]

const subjectsData = [
  { 
    label: 'Mathématiques', 
    note: 9, 
    noteColor: 'text-red-primary',
    evaluations: [
      { label: 'Évaluation n°1', note: 10 },
      { label: 'Évaluation n°2', note: 8 }
    ]
  },
  { 
    label: 'Autre', 
    note: 0, 
    noteColor: 'text-red-primary',
    evaluations: [
      { label: 'Évaluation n°3', note: 0 }
    ]
  },
  { 
    label: 'Autre', 
    note: 8, 
    noteColor: 'text-red-primary',
    evaluations: [
      { label: 'Évaluation n°4', note: 8 }
    ]
  }
]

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
      <div class="flex-1 overflow-auto bg-white">
        <div class="flex items-center gap-4 p-4 bg-gray-light-bg">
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
          <h2>Résultats</h2>
          <div class="p-4 space-y-4">
            <resultDropDown 
              v-for="(subject, index) in subjectsData" 
              :key="index"
              :label="subject.label" 
              :note="subject.note" 
              :noteColor="subject.noteColor"
            >
              <gradeCardComponent 
                v-for="(evaluation, evalIndex) in subject.evaluations" 
                :key="evalIndex"
                :label="evaluation.label" 
                :note="evaluation.note" 
              />
            </resultDropDown>
          </div>
        </slot>
      </div>
    </div>
  </div>
</template>
