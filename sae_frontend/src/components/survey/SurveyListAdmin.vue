<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import SurveyCard from './SurveyCard.vue'
import { useSurveyStore, type Survey } from '@/stores/surveyStore'

const store = useSurveyStore()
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

const emit = defineEmits<{
  new: []
  edit: [survey: Survey]
  delete: [id: number]
  results: [survey: Survey]
}>()

function handleEdit(survey: Survey) {
  emit('edit', survey)
}

function handleDelete(id?: number) {
  if (id !== undefined) {
    emit('delete', id)
  }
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
  <div>
      <h2 class="text-xl font-bold mb-6">Mes questionnaires</h2>

    <div class="space-y-4">
      <SurveyCard v-for="s in paginatedSurveys" :key="s.id" :survey="s">
        <button @click="handleEdit(s)" class="btn">Éditer</button>
        <button @click="handleDelete(s.id)" class="btn">Supprimer</button>
      </SurveyCard>

      <p v-if="surveys.length === 0" class="text-center text-gray-500 py-8">
        Aucun questionnaire créé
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

<style scoped>
.btn {
  @apply px-3 py-2 bg-gray-100 rounded text-sm hover:bg-gray-200;
}
.btn-primary {
  @apply bg-blue-primary text-white px-4 py-2 rounded hover:bg-blue-secondary;
}
</style>
