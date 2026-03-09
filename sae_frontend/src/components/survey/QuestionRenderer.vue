<script setup lang="ts">
import type { Question } from '@/stores/surveyStore'
import type { SurveyAnswerValue } from '@/stores/surveyStore'

const props = defineProps<{
  question: Question
  index: number
  modelValue?: SurveyAnswerValue
  error?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: SurveyAnswerValue): void
}>()

function updateModel(val: SurveyAnswerValue) {
  emit('update:modelValue', val)
}
</script>

<template>
  <div class="mb-4">
    <label class="block text-sm font-medium mb-2">
      {{ props.index + 1 }}. {{ props.question.label }}
      <span v-if="props.question.required" class="text-red-primary">*</span>
    </label>

    <!-- Text -->
    <input
      v-if="props.question.type === 'text'"
      :value="props.modelValue ?? ''"
      @input="(e: Event) => updateModel((e.target as HTMLInputElement).value)"
      class="input"
      :class="{ 'border-red-primary': props.error }"
      type="text"
    />

    <!-- Textarea -->
    <textarea
      v-else-if="props.question.type === 'textarea'"
      :value="props.modelValue ?? ''"
      @input="(e: Event) => updateModel((e.target as HTMLTextAreaElement).value)"
      rows="3"
      class="input"
      :class="{ 'border-red-primary': props.error }"
    />

    <!-- Number -->
    <input
      v-else-if="props.question.type === 'number'"
      :value="props.modelValue ?? ''"
      @input="(e: Event) => {
        const val = (e.target as HTMLInputElement).valueAsNumber
        updateModel(isNaN(val) ? '' : val)
      }"
      class="input"
      :class="{ 'border-red-primary': props.error }"
      type="number"
    />

    <!-- Radio -->
    <div v-else-if="props.question.type === 'radio'" class="space-y-2">
      <label
        v-for="opt in props.question.options"
        :key="opt"
        class="flex gap-2 items-center"
      >
        <input
          type="radio"
          :value="opt"
          :checked="props.modelValue === opt"
          @change="() => updateModel(opt)"
        />
        {{ opt }}
      </label>
    </div>

    <!-- Checkbox -->
    <div v-else-if="props.question.type === 'checkbox'" class="space-y-2">
      <label
        v-for="opt in props.question.options"
        :key="opt"
        class="flex gap-2 items-center"
      >
        <input
          type="checkbox"
          :value="opt"
          :checked="Array.isArray(props.modelValue) && props.modelValue.includes(opt)"
          @change="(e: Event) => {
            const target = e.target as HTMLInputElement
            const val: string[] = Array.isArray(props.modelValue) ? [...props.modelValue] : []
            if (target.checked) {
              val.push(opt)
            } else {
              val.splice(val.indexOf(opt), 1)
            }
            updateModel(val)
          }"
        />
        {{ opt }}
      </label>
    </div>

    <!-- Error -->
    <p v-if="props.error" class="text-red-primary text-sm mt-1">{{ props.error }}</p>
  </div>
</template>

<style scoped>
.input {
  @apply w-full border border-gray-border rounded px-3 py-2;
}
</style>
