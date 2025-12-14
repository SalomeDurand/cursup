<script setup lang="ts">
import { reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import QuestionRenderer from './QuestionRenderer.vue'
import { useSurveyStore, type SurveyAnswerValue, type Answer } from '@/stores/surveyStore'
import { useUserStore } from '@/stores/userStore'

const route = useRoute()
const router = useRouter()
const surveyStore = useSurveyStore()
const userStore = useUserStore()

const survey = computed(() => {
  const id = Number(route.params.id)
  return surveyStore.surveys.find(s => s.id === id)
})

const answers = reactive<Record<number, SurveyAnswerValue>>({})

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

function cancel(){
  router.push('/')
}

function submit() {
  if (!survey.value) return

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

  router.push('/student/surveys')
}
</script>

<template>
  <div v-if="survey" class="max-w-3xl mx-auto p-6">
    <h1 class="font-bold text-[22px] tracking-tight mb-4">{{ survey.title }}</h1>

    <QuestionRenderer
      class="py-2"
      v-for="(q, i) in survey.questions"
      :key="q.id"
      :question="q"
      :index="i"
      v-model="answers[q.id]"
    />

    <div class="flex gap-4">
    <button @click="cancel" class="bg-red-primary text-white px-4 py-2 rounded hover:bg-red-dark">Annuler</button>
    <button @click="submit" class="bg-blue-primary text-white px-4 py-2 rounded hover:bg-blue-dark">Envoyer</button>
    </div>
  </div>

  <p v-else class="text-center mt-6 text-gray-500">
    Chargement du questionnaire...
  </p>
</template>
