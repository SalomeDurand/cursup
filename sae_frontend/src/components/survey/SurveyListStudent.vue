<script setup lang="ts">
import { type Survey, type SurveyAnswerValue, useSurveyStore } from '@/stores/surveyStore'
import { useUserStore } from '@/stores/userStore'
import SurveyCard from './SurveyCard.vue'
import { computed } from 'vue'

const store = useSurveyStore()
const userStore = useUserStore()
const surveys = computed(() => store.surveys)

const emit = defineEmits<{
  (e: 'new'): void
  (e: 'edit', survey: Survey): void
  (e: 'delete', id: number): void
  (e: 'results'): void
  (e: 'answer', survey: Survey): void
  (e: 'submit', answers: Record<number, SurveyAnswerValue>): void
  (e: 'cancel'): void
}>()

function hasAnswered(surveyId: number) {
  return store.answers.find(
    a => a.surveyId === surveyId && a.studentId === userStore.id
  )
}
</script>

<template>
  <h1 class="font-bold text-[22px] tracking-tight mb-6">Questionnaires disponibles</h1>

  <div class="grid gap-4">
    <SurveyCard v-for="survey in surveys" :key="survey.id" :survey="survey">
      <div class="flex flex-col gap-2">
        <button
          @click="emit('answer', survey)"
          :disabled="!!hasAnswered(survey.id!)"
          :class="[
            'px-4 py-2 rounded transition-colors',
            hasAnswered(survey.id!)
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-primary text-white hover:bg-blue-dark'
          ]"
        >
          Répondre
        </button>

        <p
          v-if="hasAnswered(survey.id!)"
          class="text-sm text-gray-600 text-center"
        >
          Répondu le {{ new Date(hasAnswered(survey.id!)!.submittedAt).toLocaleDateString('fr-FR', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }) }}
        </p>
      </div>
    </SurveyCard>

    <p v-if="surveys.length === 0" class="text-center text-gray-secondary-text py-10">
      Pas de campagnes en cours
    </p>
  </div>
</template>
