<script setup lang="ts">
import StudentCard from '../../components/student/StudentCard.vue'
import { computed, ref } from 'vue'
import SutdentPanelComponent from '@/components/student/sutdentPanelComponent.vue'
import TeacherLayout from '@/components/layouts/TeacherLayout.vue'

const activeCard = ref(0)

const setActiveCard = (index: number) => {
  activeCard.value = index
}

const selectedCard = computed(() => activeCard.value)
</script>

<template>
    <div class="flex gap-4">
      <SutdentPanelComponent>
        <template v-slot:title>
          <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Mes étudiants</h2>
        </template>
        <template v-slot:content>
          <StudentCard
            v-for="(card, index) in 5"
            :key="index"
            :model-value="activeCard === index"
            @update:model-value="setActiveCard(index)"
            type="student"
          />
        </template>
      </SutdentPanelComponent>

      <StudentCard variant="banner" :selectedCard="selectedCard" type="student" />
    </div>
    </template>
