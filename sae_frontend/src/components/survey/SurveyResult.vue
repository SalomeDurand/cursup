<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useSurveyStore, type SurveyAnswerValue } from '@/stores/surveyStore'

const store = useSurveyStore()
const selectedSurveyId = ref<number | null>(null)
const pageSize = 5
const currentPage = ref(1)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(store.surveys.length / pageSize))
)

const paginatedSurveys = computed(() => {
  const startIndex = (currentPage.value - 1) * pageSize
  return store.surveys.slice(startIndex, startIndex + pageSize)
})

watch(totalPages, value => {
  if (currentPage.value > value) {
    currentPage.value = value
  }
})

function getAnswerCount(surveyId: number | undefined) {
  if (!surveyId) return 0
  return store.getAnswersForSurvey(surveyId).length
}

function viewDetails(surveyId: number | undefined) {
  if (!surveyId) return
  selectedSurveyId.value = surveyId
}

function backToList() {
  selectedSurveyId.value = null
}

function formatDate(date: Date) {
  return new Date(date).toLocaleString('fr-FR')
}

function displayAnswer(val: SurveyAnswerValue) {
  if (Array.isArray(val)) return val.join(', ')
  return val ?? '(Non répondu)'
}

function goToPreviousPage() {
  if (currentPage.value > 1) {
    currentPage.value -= 1
  }
}

function goToNextPage() {
  if (currentPage.value < totalPages.value) {
    currentPage.value += 1
  }
}
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <div v-if="!selectedSurveyId">
      <h1 class="text-2xl font-bold mb-6">Résultats des questionnaires</h1>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="survey in paginatedSurveys"
          :key="survey.id"
          class="bg-white border border-gray-border rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
          @click="viewDetails(survey.id)"
        >
          <h2 class="text-lg font-semibold mb-2">{{ survey.title }}</h2>
          <p class="text-sm text-gray-600 mb-4">
            {{ survey.questions.length }} question(s)
          </p>
          <div class="flex items-center justify-between">
            <span class="text-2xl font-bold text-blue-primary">
              {{ getAnswerCount(survey.id) }}
            </span>
            <span class="text-sm text-gray-500">réponse(s)</span>
          </div>
        </div>
      </div>

      <div v-if="store.surveys.length === 0" class="text-center text-gray-500 py-10">
        Aucun questionnaire disponible
      </div>

      <div
        v-if="store.surveys.length > pageSize"
        class="flex items-center justify-center gap-3 mt-6"
      >
        <button
          type="button"
          @click="goToPreviousPage"
          :disabled="currentPage === 1"
          :class="[
            'px-3 py-2 rounded border text-sm transition-colors',
            currentPage === 1
              ? 'border-gray-200 text-gray-400 cursor-not-allowed'
              : 'border-gray-300 text-gray-700 hover:bg-gray-50'
          ]"
        >
          Precedent
        </button>

        <span class="text-sm text-gray-600">
          Page {{ currentPage }} sur {{ totalPages }}
        </span>

        <button
          type="button"
          @click="goToNextPage"
          :disabled="currentPage === totalPages"
          :class="[
            'px-3 py-2 rounded border text-sm transition-colors',
            currentPage === totalPages
              ? 'border-gray-200 text-gray-400 cursor-not-allowed'
              : 'border-gray-300 text-gray-700 hover:bg-gray-50'
          ]"
        >
          Suivant
        </button>
      </div>
    </div>

    <div v-else>
      <button
        @click="backToList"
        class="mb-4 flex items-center text-blue-primary hover:text-blue-800"
      >
        ← Retour à la liste
      </button>

      <div v-if="store.surveys.find(s => s.id === selectedSurveyId)">
        <h1 class="text-2xl font-bold mb-2">
          {{ store.surveys.find(s => s.id === selectedSurveyId)?.title }}
        </h1>
        <p class="text-sm text-gray-600 mb-6">
          {{ getAnswerCount(selectedSurveyId) }} réponse(s)
        </p>

        <div
          v-for="(answer, idx) in store.getAnswersForSurvey(selectedSurveyId)"
          :key="idx"
          class="bg-white border border-gray-border rounded-lg p-6 mb-4"
        >
          <h3 class="font-semibold mb-4">
            Réponse #{{ idx + 1 }} – {{ formatDate(answer.submittedAt) }}
          </h3>

          <div class="space-y-3">
            <div
              v-for="(q, qIndex) in store.surveys.find(s => s.id === selectedSurveyId)?.questions"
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

        <div v-if="getAnswerCount(selectedSurveyId) === 0" class="text-center text-gray-500 py-10">
          Aucune réponse pour le moment
        </div>
      </div>
    </div>
  </div>
</template>
