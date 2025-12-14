<script setup lang="ts">
import type { Survey, Answer, SurveyAnswerValue } from '@/stores/surveyStore'

const props = defineProps<{
  survey: Survey
  answers: Answer[]
}>()

defineEmits(['back'])

function formatDate(date: Date) {
  return new Date(date).toLocaleString('fr-FR')
}

function displayAnswer(val: SurveyAnswerValue) {
  if (Array.isArray(val)) return val.join(', ')
  return val ?? '(Non répondu)'
}
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <button @click="$emit('back')" class="text-blue-primary hover:underline mb-4">← Retour</button>

    <h1 class="text-2xl font-bold mb-2">{{ props.survey.title }}</h1>
    <p class="text-sm text-gray-600 mb-6">{{ props.answers.length }} réponse(s)</p>

    <div
      v-for="(answer, idx) in props.answers"
      :key="idx"
      class="bg-white border rounded-lg p-6 mb-4"
    >
      <h3 class="font-semibold mb-4">
        Réponse #{{ idx + 1 }} – {{ formatDate(answer.submittedAt) }}
      </h3>

      <div class="space-y-3">
        <div
          v-for="(q, qIndex) in props.survey.questions"
          :key="q.id"
          class="border-l-2 border-blue-200 pl-4"
        >
          <p class="text-sm font-medium text-gray-700">{{ qIndex + 1 }}. {{ q.label }}</p>
          <p class="text-gray-900">
            {{ displayAnswer(answer.answers[q.id]) }}
          </p>
        </div>
      </div>
    </div>

    <div v-if="props.answers.length === 0" class="text-center text-gray-500 py-10">
      Aucune réponse pour le moment
    </div>
  </div>
</template>
