<script setup lang="ts">
import type { Question } from '@/stores/surveyStore'
import type { SurveyAnswerValue } from '@/stores/surveyStore'

const props = defineProps<{
  question: Question
  index: number
}>()

const model = defineModel<SurveyAnswerValue>()
</script>

<template>
  <div>
    <label class="block text-sm font-medium mb-2">
      {{ props.index + 1 }}. {{ props.question.label }}
      <span v-if="props.question.required" class="text-red-primary">*</span>
    </label>

    <input
      v-if="props.question.type === 'text'"
      v-model="model"
      class="input"
      type="text"
    />

    <textarea
      v-else-if="props.question.type === 'textarea'"
      v-model="model"
      class="input"
    />

    <div v-else-if="props.question.type === 'radio'" class="space-y-2">
      <label v-for="opt in props.question.options" :key="opt" class="flex gap-2">
        <input type="radio" :value="opt" v-model="model" />
        {{ opt }}
      </label>
    </div>

    <div v-else-if="props.question.type === 'checkbox'" class="space-y-2">
      <label v-for="opt in props.question.options" :key="opt" class="flex gap-2">
        <input type="checkbox" :value="opt" v-model="model" />
        {{ opt }}
      </label>
    </div>
  </div>
</template>

<style scoped>
.input {
  @apply w-full border rounded px-3 py-2;
}
</style>
