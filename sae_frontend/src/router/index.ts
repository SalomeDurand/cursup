import { createRouter, createWebHistory } from 'vue-router'

import SurveyListAdmin from '@/components/survey/SurveyListAdmin.vue'
import SurveyEditor from '@/components/survey/SurveyEditor.vue'
import SurveyResult from '@/components/survey/SurveyResult.vue'
import SurveyListStudent from '@/components/survey/SurveyListStudent.vue'
import AnswerForm from '@/components/survey/AnswerForm.vue'
import SurveyOrchestrator from '@/components/survey/SurveyOrchestrator.vue'
import { useUserStore } from '@/stores/userStore.ts'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/admin',
      component: SurveyOrchestrator,
      children: [
        { path: 'surveys', component: SurveyListAdmin },
        { path: 'surveys/new', component: SurveyEditor },
        { path: 'surveys/:id/edit', component: SurveyEditor, props: true },
        { path: 'surveys/:id/results', component: SurveyResult, props: true },
      ],
    },
    {
      path: '/student',
      component: SurveyOrchestrator,
      children: [
        { path: 'surveys', component: SurveyListStudent },
        { path: 'surveys/:id/answer', component: AnswerForm, props: true },
      ],
    },
    { path: '/', redirect: '/admin/surveys' },
  ],
})

router.beforeEach((to) => {
  const userStore = useUserStore()

  if (to.path.startsWith('/admin') && userStore.role !== 'admin') {
    return '/student/surveys'
  }

  if (to.path.startsWith('/student') && userStore.role !== 'student') {
    return '/admin/surveys'
  }
})
