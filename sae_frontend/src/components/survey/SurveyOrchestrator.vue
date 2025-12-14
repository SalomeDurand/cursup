<script setup lang="ts">
import { ref, computed } from 'vue'
import { useSurveyStore, type Survey, type SurveyAnswerValue } from '@/stores/surveyStore'

import SurveyListAdmin from './SurveyListAdmin.vue'
import SurveyEditor from './SurveyEditor.vue'
import SurveyResult from './SurveyResult.vue'
import SurveyListStudent from './SurveyListStudent.vue'
import AnswerForm from './AnswerForm.vue'

const store = useSurveyStore()

// UI state
const role = ref<'admin' | 'student'>('admin')
const view = ref<'list' | 'edit' | 'results' | 'answer'>('list')
const selectedSurvey = ref<Survey | null>(null)

const answersForSelected = computed(() =>
  selectedSurvey.value
    ? store.getAnswersForSurvey(selectedSurvey.value.id!)
    : [],
)

// navigation helpers
function backToList() {
  view.value = 'list'
  selectedSurvey.value = null
}

// admin actions
function createSurvey() {
  selectedSurvey.value = { title: '', description: '', questions: [] }
  view.value = 'edit'
}

function editSurvey(survey: Survey) {
  selectedSurvey.value = survey
  view.value = 'edit'
}

function saveSurvey(survey: Survey) {
  store.saveSurvey(survey)
  backToList()
}

function deleteSurvey(id: number) {
  if (confirm('Supprimer ce questionnaire ?')) {
    store.deleteSurvey(id)
  }
}

function viewResults(survey: Survey) {
  selectedSurvey.value = survey
  view.value = 'results'
}

// student actions
function answerSurvey(survey: Survey) {
  selectedSurvey.value = survey
  view.value = 'answer'
}

function submitAnswers(answers: Record<number, SurveyAnswerValue>) {
  store.submitAnswers({
    surveyId: selectedSurvey.value!.id!,
    studentId: 999,
    answers,
    submittedAt: new Date(),
  })
  backToList()
}
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- ADMIN -->
    <SurveyListAdmin
      v-if="role === 'admin' && view === 'list'"
      :surveys="store.surveys"
      @new="createSurvey"
      @edit="editSurvey"
      @delete="deleteSurvey"
      @results="viewResults"
    />

    <SurveyEditor
      v-if="role === 'admin' && view === 'edit' && selectedSurvey"
      :survey="selectedSurvey"
      @save="saveSurvey"
      @cancel="backToList"
    />

    <SurveyResult
      v-if="role === 'admin' && view === 'results' && selectedSurvey"
      :survey="selectedSurvey"
      :answers="answersForSelected"
      @back="backToList"
    />

    <!-- STUDENT -->
    <SurveyListStudent
      v-if="role === 'student' && view === 'list'"
      :surveys="store.surveys"
      @answer="answerSurvey"
    />

    <AnswerForm
      v-if="role === 'student' && view === 'answer' && selectedSurvey"
      :survey="selectedSurvey"
      @submit="submitAnswers"
      @cancel="backToList"
    />
  </div>
</template>
