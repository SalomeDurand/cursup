<script setup lang="ts">
import { computed } from 'vue'
import SurveyCard from './SurveyCard.vue'
import { useSurveyStore, type Survey } from '@/stores/surveyStore'

const store = useSurveyStore()
const surveys = computed(() => store.surveys)

const emit = defineEmits<{
  new: []
  edit: [survey: Survey]
  delete: [id: number]
  results: [survey: Survey]
}>()

function handleEdit(survey: Survey) {
  emit('edit', survey)
}

function handleDelete(id: number | undefined) {
  if (id !== undefined) {
    emit('delete', id)
  }
}
</script>

<template>
  <div>
      <h2 class="text-xl font-bold mb-6">Mes questionnaires</h2>

    <div class="space-y-4">
      <SurveyCard v-for="s in surveys" :key="s.id" :survey="s">
        <button @click="handleEdit(s)" class="btn">Éditer</button>
        <button @click="handleDelete(s.id)" class="btn">Supprimer</button>
      </SurveyCard>

      <p v-if="surveys.length === 0" class="text-center text-gray-500 py-8">
        Aucun questionnaire créé
      </p>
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
