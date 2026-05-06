<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useSurveyStore, type Survey, type Question } from '@/stores/surveyStore'
import type { Student } from '@/types/student'

const surveyStore = useSurveyStore()
const selectedSurveyId = ref<number | null>(null)
const pageSize = 5
const currentPage = ref(1)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(surveyStore.surveys.length / pageSize))
)

const paginatedSurveys = computed(() => {
  const startIndex = (currentPage.value - 1) * pageSize
  return surveyStore.surveys.slice(startIndex, startIndex + pageSize)
})

watch(totalPages, value => {
  if (currentPage.value > value) {
    currentPage.value = value
  }
})

const selectedSurvey = computed(() =>
  surveyStore.surveys.find((s) => s.id === selectedSurveyId.value),
)

function getTargetedStudents(survey: Survey): Student[] {
  const allStudents: Student[] = surveyStore.getStudents()

  if (!survey.targetGroup || survey.targetGroup === 'all') {
    return allStudents
  }

  return allStudents.filter((s) => s.group === survey.targetGroup)
}

const responses = computed(() => {
  if (!selectedSurveyId.value) return []
  return surveyStore.getAnswersForSurvey(selectedSurveyId.value)
})

const stats = computed(() => {
  if (!selectedSurvey.value) return null

  const targetedStudents = getTargetedStudents(selectedSurvey.value)
  const totalExpected = targetedStudents.length
  const totalResponses = responses.value.length
  const responseRate = totalExpected > 0 ? Math.round((totalResponses / totalExpected) * 100) : 0

  const respondentIds = responses.value.map((r) => r.studentId)
  const respondents = targetedStudents.filter((s) => respondentIds.includes(s.id))
  const nonRespondents = targetedStudents.filter((s) => !respondentIds.includes(s.id))

  return {
    totalExpected,
    totalResponses,
    responseRate,
    respondents,
    nonRespondents,
    questionCount: selectedSurvey.value.questions.length,
  }
})

const completionRate = (count: number, total: number) =>
  total > 0 ? Math.round((count / total) * 100) : 0

const computeTextStats = (question: Question, answers: unknown[], total: number) => {
  const textAnswers = answers.filter((a) => a && String(a).trim() !== '')
  return {
    question,
    type: 'text' as const,
    totalAnswers: textAnswers.length,
    responses: textAnswers,
    completionRate: completionRate(textAnswers.length, total),
  }
}

const computeNumberStats = (question: Question, answers: unknown[], total: number) => {
  const numAnswers = answers.filter((a) => a !== null && a !== undefined && !isNaN(Number(a)))
  const numbers = numAnswers.map((a) => Number(a))
  return {
    question,
    type: 'number' as const,
    totalAnswers: numAnswers.length,
    average:
      numbers.length > 0 ? (numbers.reduce((s, n) => s + n, 0) / numbers.length).toFixed(2) : '0',
    min: numbers.length > 0 ? Math.min(...numbers) : 0,
    max: numbers.length > 0 ? Math.max(...numbers) : 0,
    completionRate: completionRate(numAnswers.length, total),
  }
}

const computeRadioStats = (question: Question, answers: unknown[], total: number) => {
  const radioAnswers = answers.filter((a) => a)
  const distribution: Record<string, number> = {}
  radioAnswers.forEach((a) => {
    const val = String(a)
    distribution[val] = (distribution[val] || 0) + 1
  })
  return {
    question,
    type: 'radio' as const,
    totalAnswers: radioAnswers.length,
    distribution,
    completionRate: completionRate(radioAnswers.length, total),
  }
}

const computeCheckboxStats = (question: Question, answers: unknown[], total: number) => {
  const distribution: Record<string, number> = {}
  const checkboxAnswers = answers.filter((a) => Array.isArray(a) && a.length > 0)
  answers.forEach((a) => {
    if (Array.isArray(a)) {
      a.forEach((option) => {
        distribution[option] = (distribution[option] || 0) + 1
      })
    }
  })
  return {
    question,
    type: 'checkbox' as const,
    totalAnswers: checkboxAnswers.length,
    distribution,
    completionRate: completionRate(checkboxAnswers.length, total),
  }
}

const questionStats = computed(() => {
  if (!selectedSurvey.value) return []

  const total = responses.value.length

  return selectedSurvey.value.questions.map((question) => {
    const answers = responses.value.map((r) => r.answers[question.id])

    switch (question.type) {
      case 'text':
      case 'textarea':
        return computeTextStats(question, answers, total)
      case 'number':
        return computeNumberStats(question, answers, total)
      case 'radio':
        return computeRadioStats(question, answers, total)
      case 'checkbox':
        return computeCheckboxStats(question, answers, total)
      default:
        return { question, type: 'unknown' as const, totalAnswers: 0, completionRate: 0 }
    }
  })
})

function getAnswerCount(surveyId: number | undefined) {
  if (!surveyId) return 0
  return surveyStore.getAnswersForSurvey(surveyId).length
}

function viewDetails(surveyId: number | undefined) {
  if (!surveyId) return
  selectedSurveyId.value = surveyId
}

function backToList() {
  selectedSurveyId.value = null
}

function getPercentage(count: number, total: number): number {
  if (total === 0) return 0
  return Math.round((count / total) * 100)
}

function getResponseRateColor(rate: number): string {
  if (rate >= 75) return 'text-green-600'
  if (rate >= 50) return 'text-orange-500'
  return 'text-red-500'
}

function getGroupLabel(group?: string): string {
  if (!group || group === 'all') return 'Tous les étudiants'
  return group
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

defineExpose({ selectedSurveyId, viewDetails, backToList, getResponseRateColor, getGroupLabel, questionStats, stats })
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <div v-if="!selectedSurveyId">
      <h1 class="text-2xl font-bold mb-6">Statistiques des questionnaires</h1>

      <div v-if="surveyStore.surveys.length === 0" class="text-center text-gray-500 py-10">
        Aucun questionnaire disponible
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="survey in paginatedSurveys"
          :key="survey.id"
          class="bg-white border border-gray-border rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer"
          @click="viewDetails(survey.id)"
        >
          <h2 class="text-lg font-semibold mb-2">{{ survey.title }}</h2>
          <p class="text-sm text-gray-600 mb-1">{{ survey.questions.length }} question(s)</p>
          <p class="text-sm text-gray-600 mb-4">
            {{ getGroupLabel(survey.targetGroup) }}
          </p>
          <div class="flex items-center justify-between">
            <span class="text-2xl font-bold text-blue-primary">
              {{ getAnswerCount(survey.id) }}
            </span>
            <span class="text-sm text-gray-500">réponse(s)</span>
          </div>
        </div>
      </div>

      <div
        v-if="surveyStore.surveys.length > pageSize"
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

    <div v-else-if="selectedSurvey && stats">
      <button
        @click="backToList"
        class="mb-4 flex items-center text-blue-primary hover:text-blue-dark"
      >
        ← Retour à la liste
      </button>

      <div class="mb-6">
        <h1 class="text-2xl font-bold mb-2">{{ selectedSurvey.title }}</h1>
        <p v-if="selectedSurvey.description" class="text-gray-600 mb-2">
          {{ selectedSurvey.description }}
        </p>
        <p class="text-sm text-gray-600">
          Groupe ciblé :
          <span class="font-medium">{{ getGroupLabel(selectedSurvey.targetGroup) }}</span>
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div class="bg-white border border-gray-border rounded-lg p-6">
          <div class="text-3xl font-bold text-blue-primary">{{ stats.totalResponses }}</div>
          <div class="text-sm text-gray-600 mt-1">Réponses reçues</div>
        </div>

        <div class="bg-white border border-gray-border rounded-lg p-6">
          <div class="text-3xl font-bold text-blue-primary">{{ stats.totalExpected }}</div>
          <div class="text-sm text-gray-600 mt-1">Étudiants ciblés</div>
        </div>

        <div class="bg-white border border-gray-border rounded-lg p-6">
          <div class="text-3xl font-bold" :class="getResponseRateColor(stats.responseRate)">
            {{ stats.responseRate }}%
          </div>
          <div class="text-sm text-gray-600 mt-1">Taux de réponse</div>
        </div>

        <div class="bg-white border border-gray-border rounded-lg p-6">
          <div class="text-3xl font-bold text-blue-primary">{{ stats.questionCount }}</div>
          <div class="text-sm text-gray-600 mt-1">Questions</div>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        <div class="bg-white border border-gray-border rounded-lg p-6">
          <h3 class="font-semibold text-lg mb-4 flex items-center gap-2">
            <span class="text-green-600">✓</span>
            Ont répondu ({{ stats.respondents.length }})
          </h3>
          <div v-if="stats.respondents.length === 0" class="text-gray-500 text-sm">
            Aucun étudiant n'a encore répondu
          </div>
          <div v-else class="max-h-60 overflow-y-auto space-y-2">
            <div
              v-for="student in stats.respondents"
              :key="student.id"
              class="flex items-center justify-between p-2 bg-green-50 rounded text-sm"
            >
              <span class="font-medium">{{ student.name }}</span>
              <span class="text-gray-600">{{ student.group }}</span>
            </div>
          </div>
        </div>

        <div class="bg-white border border-gray-border rounded-lg p-6">
          <h3 class="font-semibold text-lg mb-4 flex items-center gap-2">
            <span class="text-red-600">✗</span>
            N'ont pas répondu ({{ stats.nonRespondents.length }})
          </h3>
          <div v-if="stats.nonRespondents.length === 0" class="text-gray-500 text-sm">
            Tous les étudiants ont répondu ! 🎉
          </div>
          <div v-else class="max-h-60 overflow-y-auto space-y-2">
            <div
              v-for="student in stats.nonRespondents"
              :key="student.id"
              class="flex items-center justify-between p-2 bg-red-50 rounded text-sm"
            >
              <span class="font-medium">{{ student.name }}</span>
              <span class="text-gray-600">{{ student.group }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-white border border-gray-border rounded-lg p-6 mb-8">
        <h2 class="text-xl font-semibold mb-4">Taux de complétion par question</h2>
        <div class="space-y-3">
          <div v-for="(stat, index) in questionStats" :key="stat.question.id">
            <div class="flex justify-between text-sm mb-1">
              <span class="font-medium">{{ index + 1 }}. {{ stat.question.label }}</span>
              <span class="text-gray-600">{{ stat.completionRate }}%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div
                class="bg-blue-primary h-2 rounded-full transition-all"
                :style="{ width: `${stat.completionRate}%` }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div class="space-y-6">
        <div
          v-for="(stat, index) in questionStats"
          :key="stat.question.id"
          class="bg-white border border-gray-border rounded-lg p-6"
        >
          <div class="flex justify-between items-start mb-4">
            <div>
              <h3 class="font-semibold text-lg">Question {{ index + 1 }}</h3>
              <p class="text-gray-700 mt-1">{{ stat.question.label }}</p>
              <div class="flex gap-2 mt-2">
                <span class="inline-block px-2 py-1 bg-gray-100 text-xs rounded">
                  {{ stat.question.type }}
                </span>
                <span
                  v-if="stat.question.required"
                  class="inline-block px-2 py-1 bg-red-100 text-red-700 text-xs rounded"
                >
                  Obligatoire
                </span>
              </div>
            </div>
            <div class="text-right">
              <div class="text-2xl font-bold text-blue-primary">{{ stat.totalAnswers }}</div>
              <div class="text-sm text-gray-600">/ {{ stats.totalResponses }} réponses</div>
            </div>
          </div>

          <div v-if="stat.type === 'text'" class="mt-4">
            <p class="text-sm text-gray-600 mb-2">Exemples de réponses :</p>
            <div class="space-y-2 max-h-60 overflow-y-auto">
              <div
                v-for="(response, i) in (stat.responses as string[]).slice(0, 10)"
                :key="i"
                class="p-3 bg-gray-50 rounded text-sm"
              >
                "{{ response }}"
              </div>
            </div>
            <p v-if="stat.responses.length > 10" class="text-sm text-gray-500 mt-2">
              ... et {{ stat.responses.length - 10 }} autre(s) réponse(s)
            </p>
          </div>

          <div v-if="stat.type === 'number'" class="mt-4">
            <div class="grid grid-cols-3 gap-4">
              <div class="p-4 bg-blue-50 rounded">
                <div class="text-xs text-gray-600 mb-1">Moyenne</div>
                <div class="text-2xl font-bold text-blue-primary">{{ stat.average }}</div>
              </div>
              <div class="p-4 bg-green-50 rounded">
                <div class="text-xs text-gray-600 mb-1">Minimum</div>
                <div class="text-2xl font-bold text-green-600">{{ stat.min }}</div>
              </div>
              <div class="p-4 bg-orange-50 rounded">
                <div class="text-xs text-gray-600 mb-1">Maximum</div>
                <div class="text-2xl font-bold text-orange-600">{{ stat.max }}</div>
              </div>
            </div>
          </div>

          <div v-if="stat.type === 'radio' || stat.type === 'checkbox'" class="mt-4">
            <div class="space-y-3">
              <div v-for="(count, option) in stat.distribution" :key="option">
                <div class="flex justify-between text-sm mb-1">
                  <span class="font-medium">{{ option }}</span>
                  <span class="text-gray-600">
                    {{ count }} ({{ getPercentage(count, stats.totalResponses) }}%)
                  </span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-3">
                  <div
                    class="bg-blue-primary h-3 rounded-full transition-all flex items-center justify-end pr-2"
                    :style="{ width: `${getPercentage(count, stats.totalResponses)}%` }"
                  >
                    <span
                      v-if="getPercentage(count, stats.totalResponses) > 15"
                      class="text-xs text-white font-medium"
                    >
                      {{ count }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
