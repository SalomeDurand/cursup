<script setup lang="ts">
import DashboardLayout from './components/layouts/DashboardLayout.vue'
import AppSidebar from './components/common/AppSidebar.vue'
import ElementSidebar from '@/components/common/ElementSidebar.vue'
import Dashboard from '~icons/material-symbols/finance'
import Folder from '~icons/material-symbols/folder'
import Setting from '~icons/material-symbols/settings'
import SurveyEditor from '@/components/survey/SurveyEditor.vue'
import AnswerForm from '@/components/survey/AnswerForm.vue'
import SurveyList from '@/components/survey/SurveyList.vue'
import SurveyResult from '@/components/survey/SurveyResult.vue'
import { type Survey, type SurveyAnswerValue, useSurveyStore } from '@/stores/surveyStore'
import { computed, ref } from 'vue'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: Dashboard },
  { label: 'Recherche', href: '/search', icon: Folder },
  { label: 'Paramètres', href: '/settings', icon: Setting },
]

const activeIndex = ref(0)

const setActive = (index: number) => {
  activeIndex.value = index
}

/* ================= STORE ================= */
const store = useSurveyStore()

/* ================= UI STATE ================= */
const role = ref<'professor' | 'student'>('professor')
const view = ref<'list' | 'edit' | 'results' | 'answer'>('list')
const selectedSurvey = ref<Survey | null>(null)

/* ================= COMPUTED ================= */
const answersForSelected = computed(() =>
  selectedSurvey.value ? store.getAnswersForSurvey(selectedSurvey.value.id!) : [],
)

/* ================= NAVIGATION ================= */
function backToList() {
  view.value = 'list'
  selectedSurvey.value = null
}

/* ================= PROFESSOR ================= */
function createSurvey() {
  selectedSurvey.value = {
    title: '',
    description: '',
    questions: [],
  }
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

/* ================= STUDENT ================= */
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

function switchRole(newRole: 'professor' | 'student') {
  role.value = newRole
  backToList()
}
</script>
<template>
  <DashboardLayout>
    <template v-slot:sidebar>
      <AppSidebar>
        <template v-slot:content>
          <ElementSidebar
            v-for="(item, index) in navItems"
            :key="index"
            :href="item.href"
            :label="item.label"
            :icon="item.icon"
            :model-value="activeIndex === index"
            @update:model-value="setActive(index)"
          />
        </template>
      </AppSidebar>
    </template>

    <template v-slot:quickInfoCard> </template>

    <template v-slot:mainElement>
        <div class="min-h-screen bg-gray-50">
          <!-- Header -->
          <div class="bg-white border-b p-4">
            <div class="max-w-6xl mx-auto flex items-center gap-4">
              <span class="font-medium">Mode :</span>

              <button
                @click="switchRole('professor')"
                :class="role === 'professor' ? 'btn-primary' : 'btn'"
              >
                Professeur
              </button>

              <button
                @click="switchRole('student')"
                :class="role === 'student' ? 'btn-success' : 'btn'"
              >
                Étudiant
              </button>
            </div>
          </div>

          <!-- PROFESSOR -->
          <SurveyList
            v-if="role === 'professor' && view === 'list'"
            :surveys="store.surveys"
            @new="createSurvey"
            @edit="editSurvey"
            @delete="deleteSurvey"
            @results="viewResults"
          />

          <SurveyEditor
            v-if="role === 'professor' && view === 'edit' && selectedSurvey"
            :survey="selectedSurvey"
            @save="saveSurvey"
            @cancel="backToList"
          />

          <SurveyResult
            v-if="role === 'professor' && view === 'results' && selectedSurvey"
            :survey="selectedSurvey"
            :answers="answersForSelected"
            @back="backToList"
          />

          <!-- STUDENT -->
          <SurveyList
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
  </DashboardLayout>
</template>
