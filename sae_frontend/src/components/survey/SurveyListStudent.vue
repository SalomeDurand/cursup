<script setup lang="ts">
import { type Survey, useSurveyStore } from '@/stores/surveyStore'
import { useUserStore } from '@/stores/userStore'
import { useRouter } from 'vue-router'
import SurveyCard from '@/components/survey/SurveyCard.vue'
import { computed, ref, watch } from 'vue'

const store = useSurveyStore()
const userStore = useUserStore()
const router = useRouter()
const surveys = computed(() => store.surveys)
const pageSize = 5
const currentPage = ref(1)

const totalPages = computed(() =>
  Math.max(1, Math.ceil(surveys.value.length / pageSize))
)

const paginatedSurveys = computed(() => {
  const startIndex = (currentPage.value - 1) * pageSize
  return surveys.value.slice(startIndex, startIndex + pageSize)
})

watch(totalPages, value => {
  if (currentPage.value > value) {
    currentPage.value = value
  }
})

function hasAnswered(surveyId: number) {
  return store.answers.find(
    a => a.surveyId === surveyId && a.studentId === userStore.id
  )
}

function goToAnswer(survey: Survey) {
  router.push(`/student/surveys/${survey.id}/answer`)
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
    <h1 class="font-bold text-[22px] tracking-tight mb-6">Questionnaires disponibles</h1>

    <div class="grid gap-4">
      <SurveyCard v-for="survey in paginatedSurveys" :key="survey.id" :survey="survey">
        <div class="flex flex-col gap-2">
          <button
            @click="goToAnswer(survey)"
            :disabled="!!hasAnswered(survey.id!)"
            :class="[
              'px-4 py-2 rounded transition-colors',
              hasAnswered(survey.id!)
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-primary text-white hover:bg-blue-dark'
            ]"
          >
            Répondre
          </button>

          <p
            v-if="hasAnswered(survey.id!)"
            class="text-sm text-gray-600 text-center"
          >
            Répondu le {{ new Date(hasAnswered(survey.id!)!.submittedAt).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          }) }}
          </p>
        </div>
      </SurveyCard>

      <p v-if="surveys.length === 0" class="text-center text-gray-secondary-text py-10">
        Pas de campagnes en cours
      </p>
    </div>

    <div
      v-if="surveys.length > pageSize"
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
</template>
