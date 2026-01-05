import { createRouter, createWebHistory } from 'vue-router'
import SurveyListAdmin from '@/components/survey/SurveyListAdmin.vue'
import SurveyEditor from '@/components/survey/SurveyEditor.vue'
import SurveyResult from '@/components/survey/SurveyResult.vue'
import SurveyListStudent from '@/components/survey/SurveyListStudent.vue'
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
import StudentLayout from '@/components/layouts/StudentLayout.vue'
import StudentDashboardView from '@/views/studentViews/studentDashboardView.vue'
import StudentResultView from '@/views/studentViews/studentResultView.vue'
import StudentBackgroundView from '@/views/studentViews/studentBackgroundView.vue'
import StudentSurveyView from '@/views/studentViews/studentSurveyView.vue'
import StudentProjectView from '@/views/studentViews/studentProjectView.vue'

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
              hasSearch: true,
            },
          },
        },
      ],
    },

    // Student routes for survey (temporary)
    {
      path: '/student',
      component: StudentLayout,
      children: [
        {
          path: 'dashboard',
          component: StudentDashboardView,
          meta: {
            header: {
              title: 'Tableau de bord',
              description: 'Récapitulatif de vos activités et de vos données.',
              hasSearch: false,
            },
          },
        },
        {
          path: 'results',
          component: StudentResultView,
          meta: {
            header: {
              hasSearch: true,
            },
          },
        },
        {
          path: 'background',
          component: StudentBackgroundView,
          meta: {
            header: {
              hasSearch: true,
            },
          },
        },
        {
          path: 'surveys',
          component: StudentSurveyView,
          children: [
            {
              path: '',
              component: SurveyListStudent,
              meta: {
                header: {
                  hasSearch: true,
                },
              },
            },
          ],
        },
        {
          path: 'projects',
          component: StudentProjectView,
          meta: {
            header: {
              title: 'Mes Projets',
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
