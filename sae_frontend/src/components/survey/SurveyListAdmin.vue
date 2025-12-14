<script setup lang="ts">
import SurveyCard from './SurveyCard.vue'
import type { Survey } from '@/stores/surveyStore'

const props = defineProps<{
  surveys: Survey[] }>()
defineEmits(['new', 'edit', 'delete', 'results'])
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <div class="flex justify-between mb-6">
      <h1 class="text-2xl font-bold">Mes campagnes</h1>
      <button @click="$emit('new')" class="btn-primary">Nouvelle</button>
    </div>

    <SurveyCard
      v-for="c in props.surveys"
      :key="c.id"
      :survey="c"
    >
      <button @click="$emit('results', c)">Résultats</button>
      <button @click="$emit('edit', c)">Éditer</button>
      <button @click="$emit('delete', c.id)">Supprimer</button>
    </SurveyCard>
    <p v-if="props.surveys.length === 0" class="text-center text-gray-secondary-text">Pas de campagnes en cours</p>
  </div>
</template>
