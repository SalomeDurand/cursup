<script setup lang="ts">
import { reactive, computed,  } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import QuestionRenderer from './QuestionRenderer.vue'
import { useSurveyStore, type SurveyAnswerValue, type Answer } from '@/stores/surveyStore'
import { useUserStore } from '@/stores/userStore'
import { validateSurveyAnswers, formatValidationErrors } from './surveyValidator'

const route = useRoute()
const router = useRouter()
const surveyStore = useSurveyStore()
const userStore = useUserStore()

const survey = computed(() => {
  const id = Number(route.params.id)
  return surveyStore.surveys.find(s => s.id === id)
})

const answers = reactive<Record<number, SurveyAnswerValue>>({})
const errors = reactive<Record<number, string>>({})

const existingAnswer = computed(() => {
  if (!survey.value) return null
  return surveyStore.answers.find(
    a => a.surveyId === survey.value!.id && a.studentId === userStore.id
  )
})

function initAnswers(s: typeof survey.value) {
  if (!s) return
  s.questions.forEach(q => {
    const existing = existingAnswer.value?.answers[q.id]

    if (q.type === 'checkbox') {
      answers[q.id] = Array.isArray(existing) ? [...existing] : []
    } else {
      answers[q.id] = existing ?? null
    }
  })
}

watch([survey, existingAnswer], ([newSurvey]) => {
  initAnswers(newSurvey)
}, { immediate: true })

function cancel() {
  router.push('/student/surveys')
}

async function handleSubmit(event: Event) {
  event.preventDefault()
  event.stopPropagation()

  if (!survey.value) {
    return
  }

  Object.keys(errors).forEach(k => delete errors[Number(k)])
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
    answers: { ...answers },
    submittedAt: new Date()
  }

  const index = surveyStore.answers.findIndex(
    a => a.surveyId === answer.surveyId && a.studentId === answer.studentId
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
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <h1 class="font-bold text-[22px] tracking-tight mb-4">{{ survey.title }}</h1>

      <div
        v-for="(q, i) in survey.questions"
        :key="q.id"
        :data-question-id="q.id"
      >
        <QuestionRenderer
          :question="q"
          :index="i"
          v-model="answers[q.id]"
          :error="errors[q.id]"
        />
      </div>

      <div class="flex gap-4">
        <button
          type="button"
          @click="cancel"
          class="bg-red-primary text-white px-4 py-2 rounded hover:bg-red-dark"
        >
          Annuler
        </button>
        <button
          type="submit"
          class="bg-blue-primary text-white px-4 py-2 rounded hover:bg-blue-dark"
        >
          Envoyer
        </button>
      </div>
    </form>
  </div>

  <p v-else class="text-center mt-6 gray-primary-text">Chargement du questionnaire...</p>
</template>
