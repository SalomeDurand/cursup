<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'
import { useSurveyStore, type Survey } from '@/stores/surveyStore'
import { computed } from 'vue'
import taskCompleted from '~icons/material-symbols/task-sharp'
import HourGlass from '~icons/material-symbols/hourglass-bottom'
import Edit from '~icons/material-symbols/edit-document-outline'
import QuickInfoCard from '@/components/QuickInfoCard.vue'

const router = useRouter()
const route = useRoute()
const store = useSurveyStore()

const activeTab = computed(() => {
  const path = route.path
  if (path.includes('/new') || path.includes('/edit')) return 'create'
  if (path.includes('/results')) return 'results'
  if (path.includes('/statistics')) return 'statistics'
  return 'list'
})

function backToList() {
  router.push('/headteacher/surveys')
}

function createSurvey() {
  router.push('/headteacher/surveys/new')
}

function editSurvey(survey: Survey) {
  router.push(`/headteacher/surveys/${survey.id}/edit`)
}

function viewResults() {
  router.push(`/headteacher/surveys/results`)
}

function viewStatistics() {
  router.push(`/headteacher/surveys/statistics`)
}

function deleteSurvey(id: number) {
  if (confirm('Supprimer ce questionnaire ?')) {
    store.deleteSurvey(id)
  }
}

const surveys = computed(() => store.surveys)
const answers = computed(() => store.answers)

const answersBySurveyId = computed(() => {
  return store.answers.reduce<Record<number, number>>((acc, a) => {
    acc[a.surveyId] = (acc[a.surveyId] || 0) + 1
    return acc
  }, {})
})

const ongoingSurveysCount = computed(() =>
  surveys.value.filter(s => !answersBySurveyId.value[s.id!]).length
)

const completedSurveysCount = computed(() =>
  surveys.value.filter(s => answersBySurveyId.value[s.id!]).length
)

const totalAnswersCount = computed(() => answers.value.length)

defineExpose({
  surveys,
  answers,
  answersBySurveyId,
  ongoingSurveysCount,
  completedSurveysCount,
  totalAnswersCount,
})
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <div class="flex flex-wrap gap-4 mb-6">
      <QuickInfoCard title="Campagnes en cours" :data="ongoingSurveysCount" :icon="HourGlass" info="" color="yellow" />
      <QuickInfoCard title="Réponses aux campagnes" :data="totalAnswersCount" :icon="Edit" info="" color="yellow" />
      <QuickInfoCard title="Campagnes terminées" :data="completedSurveysCount" :icon="taskCompleted" info="" color="green" />
    </div>

    <div class="flex space-x-4 mb-6 border-b">
      <button
        @click="backToList"
        :class="['px-4 py-2', activeTab === 'list' ? 'border-b-2 border-blue-primary font-semibold' : 'text-gray-600']"
      >
        Liste
      </button>
      <button
        @click="createSurvey"
        :class="['px-4 py-2', activeTab === 'create' ? 'border-b-2 border-blue-primary font-semibold' : 'text-gray-600']"
      >
        Créer
      </button>
      <button
        @click="viewResults"
        :class="['px-4 py-2', activeTab === 'results' ? 'border-b-2 border-blue-primary font-semibold' : 'text-gray-600']"
      >
        Résultats
      </button>
      <button
        @click="viewStatistics"
        :class="['px-4 py-2', activeTab === 'statistics' ? 'border-b-2 border-blue-primary font-semibold' : 'text-gray-600']"
      >
        Statistiques
      </button>
    </div>

    <RouterView
      @new="createSurvey"
      @edit="editSurvey"
      @delete="deleteSurvey"
      @results="viewResults"
      @cancel="backToList"
    />
  </div>
</template>
