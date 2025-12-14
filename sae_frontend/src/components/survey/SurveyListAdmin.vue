<script setup lang="ts">
import SurveyCard from './SurveyCard.vue'
import { type Survey, useSurveyStore } from '@/stores/surveyStore'
import { computed } from 'vue'

const store = useSurveyStore()
const surveys = computed(() => store.surveys)

const emit = defineEmits<{
  (e: 'new'): void
  (e: 'edit', survey: Survey): void
  (e: 'delete', id: number): void
  (e: 'results', survey: Survey): void
}>()
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <div class="flex justify-between mb-6">
      <h1 class="text-2xl font-bold">Mes questionnaires</h1>
      <button @click="emit('new')" class="btn-primary">Nouveau</button>
    </div>

    <SurveyCard v-for="s in surveys" :key="s.id" :survey="s">
      <button @click="emit('results', s)">Résultats</button>
      <button @click="emit('edit', s)">Éditer</button>
      <button @click="emit('delete', s.id)">Supprimer</button>
    </SurveyCard>

    <p v-if="surveys.length === 0" class="text-center text-gray-secondary-text">
      Pas de questionnaires en cours
    </p>
  </div>
</template>
