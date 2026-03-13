<script setup lang="ts">
import { reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import QuestionRenderer from './QuestionRenderer.vue'
import { useSurveyStore, type SurveyAnswerValue, type Answer } from '@/stores/surveyStore'
import { useUserStore } from '@/stores/userStore'
import { validateSurveyAnswers, formatValidationErrors, convertValidatedAnswers } from '../../surveyValidator.ts'

const route = useRoute()
const router = useRouter()
const surveyStore = useSurveyStore()
const userStore = useUserStore()

const survey = computed(() => {
  const id = Number(route.params.id)
  return surveyStore.surveys.find((s) => s.id === id)
})

const answers = reactive<Record<number, SurveyAnswerValue>>({})
const errors = reactive<Record<number, string>>({})

const existingAnswer = computed(() => {
  if (!survey.value) return null
  return surveyStore.answers.find(
    (a) => a.surveyId === survey.value!.id && a.studentId === userStore.id,
  )
})

function initAnswers(s: typeof survey.value) {
  if (!s) return
  s.questions.forEach((q) => {
    const existing = existingAnswer.value?.answers[q.id]

    // Initialiser avec les bonnes valeurs par défaut selon le type
    if (q.type === 'checkbox') {
      answers[q.id] = Array.isArray(existing) ? [...existing] : []
    } else if (q.type === 'number') {
      answers[q.id] = existing ?? ''
    } else {
      answers[q.id] = existing ?? ''
    }
  })
}

watch(
  [survey, existingAnswer],
  ([newSurvey]) => {
    initAnswers(newSurvey)
  },
  { immediate: true },
)

function cancel() {
  router.push('/student/surveys')
}

async function handleSubmit(event: Event) {
  event.preventDefault()
  event.stopPropagation()

  if (!survey.value) {
    return
  }

  Object.keys(errors).forEach((k) => delete errors[Number(k)])

  const result = validateSurveyAnswers(survey.value, answers)

  if (!result.success) {
    const formatted = formatValidationErrors(result.issues)
    Object.entries(formatted).forEach(([key, msg]) => {
      errors[Number(key)] = msg
    })

    const firstKey = Object.keys(errors)[0]
    const el = document.querySelector(`[data-question-id="${firstKey}"]`)

    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }

    return false
  }

  const answer: Answer = {
    surveyId: survey.value.id!,
    studentId: userStore.id!,
    answers: convertValidatedAnswers(result.output),
    submittedAt: new Date(),
  }

  const index = surveyStore.answers.findIndex(
    (a) => a.surveyId === answer.surveyId && a.studentId === answer.studentId,
  )

  if (index >= 0) {
    surveyStore.answers[index] = answer
  } else {
    surveyStore.submitAnswers(answer)
  }

  await router.push('/student/surveys')
}
</script>

<template>
  <div v-if="survey" class="max-w-3xl mx-auto p-6">
    <div class="mb-6">
      <button
        @click="cancel"
        type="button"
        class="text-blue-primary hover:text-blue-dark mb-4 flex items-center gap-2"
      >
        ← Retour aux questionnaires
      </button>

      <h1 class="font-bold text-[22px] tracking-tight mb-2">{{ survey.title }}</h1>
      <p v-if="survey.description" class="text-gray-600">{{ survey.description }}</p>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-6">
      <div
        v-for="(q, i) in survey.questions"
        :key="q.id"
        :data-question-id="q.id"
        class="bg-white p-6 rounded-lg shadow"
      >
        <QuestionRenderer
          :question="q"
          :index="i"
          v-model="answers[q.id]"
          :error="errors[q.id]"
        />
      </div>

      <div class="flex gap-4 justify-end sticky bottom-4 bg-white p-4 rounded-lg shadow-lg">
        <button
          type="button"
          @click="cancel"
          class="px-6 py-2 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
        >
          Annuler
        </button>
        <button
          type="submit"
          class="px-6 py-2 bg-blue-primary text-white rounded hover:bg-blue-dark transition-colors"
        >
          Soumettre mes réponses
        </button>
      </div>
    </form>
  </div>

  <div v-else class="max-w-3xl mx-auto p-6 text-center">
    <p class="text-gray-600">Chargement du questionnaire...</p>
  </div>
</template>
