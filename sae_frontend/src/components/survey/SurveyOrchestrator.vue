<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useSurveyStore, type Survey, type SurveyAnswerValue } from '@/stores/surveyStore'

const router = useRouter()
const store = useSurveyStore()

function backToList() {
  router.push(router.currentRoute.value.path.startsWith('/admin')
    ? '/admin/surveys'
    : '/student/surveys')
}

// admin
function createSurvey() {
  router.push('/admin/surveys/new')
}

function editSurvey(survey: Survey) {
  router.push(`/admin/surveys/${survey.id}/edit`)
}

function viewResults(survey: Survey) {
  router.push(`/admin/surveys/${survey.id}/results`)
}

function deleteSurvey(id: number) {
  if (confirm('Supprimer ce questionnaire ?')) {
    store.deleteSurvey(id)
  }
}

// student
function answerSurvey(survey: Survey) {
  router.push(`/student/surveys/${survey.id}/answer`)
}

function submitAnswers(answers: Record<number, SurveyAnswerValue>) {
  const id = Number(router.currentRoute.value.params.id)

  store.submitAnswers({
    surveyId: id,
    studentId: 999,
    answers,
    submittedAt: new Date(),
  })

  backToList()
}
</script>

<template>
  <RouterView
    @new="createSurvey"
    @edit="editSurvey"
    @delete="deleteSurvey"
    @results="viewResults"
    @answer="answerSurvey"
    @submit="submitAnswers"
    @cancel="backToList"
  />
</template>
