import { createRouter, createWebHistory } from 'vue-router'
import SurveyListAdmin from '@/components/survey/SurveyListAdmin.vue'
import SurveyEditor from '@/components/survey/SurveyEditor.vue'
import SurveyResult from '@/components/survey/SurveyResult.vue'
import SurveyListStudent from '@/components/survey/SurveyListStudent.vue'
import AnswerForm from '@/components/survey/AnswerForm.vue'
import SurveyOrchestrator from '@/components/survey/SurveyOrchestrator.vue'
import { useUserStore } from '@/stores/userStore.ts'
import teacherStudentsView from '@/views/teacherViews/teacherStudentsView.vue'
import teacherSubjectView from '@/views/teacherViews/teacherSubjectView.vue'
import TeacherLayout from '@/components/layouts/TeacherLayout.vue'
import HeadTeacherStudentsView from '@/views/headTeacherViews/HeadTeacherStudentsView.vue'
import HeadTeacherDashboardView from '@/views/headTeacherViews/HeadTeacherDashboardView.vue'
import HeadTeacherGroupsView from '@/views/headTeacherViews/HeadTeacherGroupsView.vue'
import HeadTeacherStatsView from '@/views/headTeacherViews/HeadTeacherStatsView.vue'
import HeadTeacherAlertsView from '@/views/headTeacherViews/HeadTeacherAlertsView.vue'
import HeadTeacherSurveyView from '@/views/headTeacherViews/HeadTeacherSurveyView.vue'
import HeadTeacherLayout from '@/components/layouts/HeadTeacherLayout.vue'
import settingsView from '@/components/settingsView.vue'
import alumniDashboardView from '@/views/alumniViews/AlumniDashboardView.vue'
import alumniExperiencesView from '@/views/alumniViews/AlumniExperiencesView.vue'
import alumniLayout from '@/components/layouts/AlumniLayout.vue'
import DirectorLayout from '@/components/layouts/DirectorLayout.vue'
import DirectorDashboardView from '@/views/directorViews/DirectorDashboardView.vue'
import DirectorStudentView from '@/views/directorViews/DirectorStudentView.vue'
import DirectorCohortView from '@/views/directorViews/DirectorCohortView.vue'
import DirectorSurveyView from '@/views/directorViews/DirectorSurveyView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    // Admin routes for surveys (temporary)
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

    //teacher routes
    {
      path: '/teacher',
      component: TeacherLayout,
      children: [
        { path: '', redirect: 'students' },
        { path: 'students', component: teacherStudentsView },
        { path: 'subjects', component: teacherSubjectView },
        {
          path: 'settings',
          component: settingsView,
          meta: {
            header: {
              hasSearch: false,
            },
          },
        },
      ],
    },

    //alumni routes
    {
      path: '/alumni',
      component: alumniLayout,
      children: [
        { path: '', redirect: 'dashboard' },
        {
          path: 'dashboard',
          component: alumniDashboardView,
          meta: {
            header: {
              title: 'Tableau de bord',
              description: 'Récapitulatif de vos activités et de vos données.',
              hasSearch: false,
            },
          },
        },
        {
          path: 'experiences',
          component: alumniExperiencesView,
          meta: {
            header: {
              title: 'Expériences professionnelles',
              hasSearch: false,
            },
          },
        },
        {
          path: 'settings',
          component: settingsView,
          meta: {
            header: {
              title: 'Paramètres',
              hasSearch: true,
            },
          },
        },
      ],
    },

    //HeadTeacher routes
    {
      path: '/headteacher',
      component: HeadTeacherLayout,
      children: [
        { path: '', redirect: 'dashboard' },
        {
          path: 'dashboard',
          component: HeadTeacherDashboardView,
          meta: {
            header: {
              title: 'Tableau de bord',
              description: 'Récapitulatif de vos activités et de vos données.',
              hasSearch: false,
            },
          },
        },
        {
          path: 'students',
          component: HeadTeacherStudentsView,
          meta: {
            header: {
              hasSearch: true,
            },
          },
        },
        {
          path: 'groups',
          component: HeadTeacherGroupsView,
          meta: {
            header: {
              hasSearch: true,
            },
          },
        },
        {
          path: 'stats',
          component: HeadTeacherStatsView,
          meta: {
            header: {
              hasSearch: true,
            },
          },
        },
        {
          path: 'surveys',
          component: HeadTeacherSurveyView,
          children: [
            {
              path: '',
              component: SurveyListAdmin,
              meta: {
                header: {
                  hasSearch: true,
                },
              },
            },
            {
              path: 'new',
              component: SurveyEditor,
              meta: {
                header: {
                  hasSearch: true,
                },
              },
            },
            {
              path: ':id/edit',
              component: SurveyEditor,
              props: true,
              meta: {
                header: {
                  hasSearch: true,
                },
              },
            },
            {
              path: 'results',
              component: SurveyResult,
              meta: {
                header: {
                  hasSearch: true,
                },
              },
            },
          ],
        },
        {
          path: 'alerts',
          component: HeadTeacherAlertsView,
          meta: {
            header: {
              hasSearch: true,
            },
          },
        },
        {
          path: 'settings',
          component: settingsView,
          meta: {
            header: {
              title: 'Paramètres',
              hasSearch: false,
            },
          },
        },
      ],
    },

    // Student routes for survey (temporary)
    {
      path: '/student',
      component: SurveyOrchestrator,
      children: [
        { path: '', redirect: '/student/surveys' },
        { path: 'surveys', component: SurveyListStudent, name: 'StudentSurveyList' },
        { path: 'surveys/:id/answer', component: AnswerForm, props: true, name: 'StudentAnswer' },
      ],
    },

    {
      path: '/director',
      component: DirectorLayout,
      children: [
        { path: '', redirect: 'dashboard' },
        {
          path: 'dashboard',
          component: DirectorDashboardView,
          meta: {
            header: {
              title: 'Tableau de bord',
              description: 'Récapitulatif de vos activités et de vos données.',
              hasSearch: false,
            },
          },
        },
        {
          path: 'students',
          component: DirectorStudentView,
          meta: {
            header: {
              hasSearch: false,
            },
          },
        },
        {
          path: 'cohorts',
          component: DirectorCohortView,
          meta: {
            header: {
              hasSearch: false,
            },
          },
        },
        {
          path: 'surveys',
          component: DirectorSurveyView,
          meta: {
            header: {
              hasSearch: false,
            },
          },
        },
        {
          path: 'settings',
          component: settingsView,
          meta: {
            header: {
              title: 'Paramètres',
              hasSearch: false,
            },
          },
        },
      ],
    },
  ],
})

router.beforeEach((to) => {
  const userStore = useUserStore()

  if (to.path.startsWith('/headteacher') && userStore.role !== 'headteacher') {
    return '/student/surveys'
  }

  if (to.path.startsWith('/student') && userStore.role !== 'student') {
    return '/headteacher/surveys'
  }
})
