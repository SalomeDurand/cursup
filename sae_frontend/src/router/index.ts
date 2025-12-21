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
      path: '/',
      redirect: '/admin/surveys'
    },

    // Admin routes
    {
      path: '/admin',
      component: SurveyOrchestrator,
      children: [
        { path: '', redirect: '/admin/surveys' },
        { path: 'surveys', component: SurveyListAdmin, name: 'AdminSurveyList' },
        { path: 'surveys/new', component: SurveyEditor, name: 'AdminSurveyNew' },
        { path: 'surveys/:id/edit', component: SurveyEditor, props: true, name: 'AdminSurveyEdit' },
        { path: 'surveys/results', component: SurveyResult, name: 'AdminSurveyResults' },
      ],
    },

    // Student routes
    {
      path: '/student',
      component: SurveyOrchestrator,
      children: [
        { path: '', redirect: '/student/surveys' },
        { path: 'surveys', component: SurveyListStudent, name: 'StudentSurveyList' },
        { path: 'surveys/:id/answer', component: AnswerForm, props: true, name: 'StudentAnswer' },
      ],
    },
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
