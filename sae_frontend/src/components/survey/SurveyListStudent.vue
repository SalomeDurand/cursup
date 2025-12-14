<script setup lang="ts">
import { type Survey, useSurveyStore } from '@/stores/surveyStore'
import SurveyCard from './SurveyCard.vue'
import { computed } from 'vue'

const store = useSurveyStore()
const surveys = computed(() => store.surveys)

const emit = defineEmits<{
  (e: 'answer', survey: Survey): void
}>()
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <h1 class="text-2xl font-bold mb-6">
      Questionnaires disponibles
    </h1>

    <div class="grid gap-4">
      <SurveyCard
        v-for="survey in surveys"
        :key="survey.id"
        :survey="survey"
      >
        <button
          @click="emit('answer', survey)"
          class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Répondre
        </button>
      </SurveyCard>

      <p
        v-if="surveys.length === 0"
        class="text-center text-gray-secondary-text py-10"
      >
        Pas de campagnes en cours</p>
    </div>
  </div>
</template>
