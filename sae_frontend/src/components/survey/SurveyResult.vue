<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  type SurveyAnswerValue,
  useSurveyStore,
} from '@/stores/surveyStore'

const route = useRoute()
const router = useRouter()
const store = useSurveyStore()

const surveyId = computed(() => Number(route.params.id))

const survey = computed(() =>
  store.surveys.find(s => s.id === surveyId.value)
)

const answers = computed(() =>
  store.getAnswersForSurvey(surveyId.value)
)

function back() {
  router.push('/admin/surveys')
}

function formatDate(date: Date) {
  return new Date(date).toLocaleString('fr-FR')
}

function displayAnswer(val: SurveyAnswerValue) {
  if (Array.isArray(val)) return val.join(', ')
  return val ?? '(Non répondu)'
}
</script>

<template>
  <div v-if="survey" class="max-w-6xl mx-auto p-6">
    <button @click="back" class="text-blue-primary hover:underline mb-4">
      ← Retour
    </button>

    <h1 class="text-2xl font-bold mb-2">{{ survey.title }}</h1>
    <p class="text-sm text-gray-600 mb-6">
      {{ answers.length }} réponse(s)
    </p>

    <div
      v-for="(answer, idx) in answers"
      :key="idx"
      class="bg-white border rounded-lg p-6 mb-4"
    >
      <h3 class="font-semibold mb-4">
        Réponse #{{ idx + 1 }} – {{ formatDate(answer.submittedAt) }}
      </h3>

      <div class="space-y-3">
        <div
          v-for="(q, qIndex) in survey.questions"
          :key="q.id"
          class="border-l-2 border-blue-200 pl-4"
        >
          <p class="text-sm font-medium text-gray-700">
            {{ qIndex + 1 }}. {{ q.label }}
          </p>
          <p class="text-gray-900">
            {{ displayAnswer(answer.answers[q.id]) }}
          </p>
        </div>
      </div>
    </div>

    <div v-if="answers.length === 0" class="text-center text-gray-500 py-10">
      Aucune réponse pour le moment
    </div>
  </div>
</template>
