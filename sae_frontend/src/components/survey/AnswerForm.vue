<script setup lang="ts">
import { reactive } from 'vue'
import QuestionRenderer from './QuestionRenderer.vue'
import type { Survey } from '@/stores/surveyStore'
import type { SurveyAnswerValue } from '@/stores/surveyStore'

const props = defineProps<{ survey: Survey }>()
const emit = defineEmits(['submit'])

const answers = reactive<Record<number, SurveyAnswerValue>>({})

function submit() {
  emit('submit', answers)
}
</script>

<template>
  <div class="max-w-3xl mx-auto p-6">
    <h1 class="text-2xl font-bold mb-4">{{ props.survey.title }}</h1>

    <QuestionRenderer
      v-for="(q, i) in props.survey.questions"
      :key="q.id"
      :question="q"
      :index="i"
      v-model="answers[q.id]"
    />

    <button @click="submit" class="btn-success mt-6">Envoyer</button>
  </div>
</template>
