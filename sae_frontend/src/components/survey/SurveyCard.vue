<script setup lang="ts">
import type { Survey } from '@/stores/surveyStore'

const props = defineProps<{
  survey: Survey
}>()
</script>

<template>
  <div class="bg-white border border-gray-200 rounded-lg p-6 hover:shadow transition">
    <div class="flex justify-between items-start">
      <div class="flex-1">
        <h3 class="text-lg font-semibold text-gray-800">{{ props.survey.title }}</h3>
        <p class="text-sm text-gray-600 mb-2">{{ props.survey.description }}</p>
        <span class="text-xs text-gray-500">
{{ props.survey.questions.length }} question(s)
</span>
      </div>
      <div class="flex gap-2">
        <slot />
      </div>
    </div>
  </div>
</template>
