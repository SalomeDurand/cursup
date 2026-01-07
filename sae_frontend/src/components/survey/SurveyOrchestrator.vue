<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'
import { useSurveyStore, type Survey, type SurveyAnswerValue } from '@/stores/surveyStore'
import { computed } from 'vue'

const router = useRouter()
const route = useRoute()
const store = useSurveyStore()

const isAdmin = computed(() => route.path.startsWith('/headteacher'))

const activeTab = computed(() => {
  const path = route.path
  if (path.includes('/new') || path.includes('/edit')) return 'create'
  if (path.includes('/results')) return 'results'
  return 'list'
})

function backToList() {
  router.push(isAdmin.value ? '/headteacher/surveys' : '/student/surveys')
}

// admin
function createSurvey() {
  router.push('/headteacher/surveys/new')
}

function editSurvey(survey: Survey) {
  router.push(`/headteacher/surveys/${survey.id}/edit`)
}

function viewResults() {
  router.push(`/headteacher/surveys/results`)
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
  const id = Number(route.params.id)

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
  <div class="max-w-6xl mx-auto p-6">
    <div v-if="isAdmin" class="flex space-x-4 mb-6 border-b">
      <button
        @click="backToList"
        :class="['px-4 py-2', activeTab === 'list' ? 'border-b-2 border-blue-primary font-semibold' : 'text-gray-600']"
      >Liste</button>
      <button
        @click="createSurvey"
        :class="['px-4 py-2', activeTab === 'create' ? 'border-b-2 border-blue-primary font-semibold' : 'text-gray-600']"
      >Créer</button>
      <button
        @click="viewResults"
        :class="['px-4 py-2', activeTab === 'results' ? 'border-b-2 border-blue-primary font-semibold' : 'text-gray-600']"
      >Résultats</button>
    </div>

    <RouterView
      @new="createSurvey"
      @edit="editSurvey"
      @delete="deleteSurvey"
      @results="viewResults"
      @answer="answerSurvey"
      @submit="submitAnswers"
      @cancel="backToList"
    />
  </div>
</template>

