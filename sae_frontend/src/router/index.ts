import { createRouter, createWebHistory } from 'vue-router'
import SurveyListAdmin from '@/components/survey/SurveyListAdmin.vue'
import SurveyEditor from '@/components/survey/SurveyEditor.vue'
import SurveyResult from '@/components/survey/SurveyResult.vue'
import SurveyListStudent from '@/components/survey/SurveyListStudent.vue'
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
import StudentLayout from '@/components/layouts/StudentLayout.vue'
import StudentDashboardView from '@/views/studentViews/studentDashboardView.vue'
import StudentResultView from '@/views/studentViews/studentResultView.vue'
import StudentBackgroundView from '@/views/studentViews/studentBackgroundView.vue'
import StudentSurveyView from '@/views/studentViews/studentSurveyView.vue'
import StudentProjectView from '@/views/studentViews/studentProjectView.vue'
import SecretariatLayout from '@/components/layouts/SecretariatLayout.vue'
import DashBoardSecretariat from '@/views/secretariat/DashBoardSecretariat.vue'
import ImportDataView from '@/views/secretariat/ImportDataView.vue'
import AbsenceManagement from '@/views/secretariat/AbsenceManagement.vue'
import StudentFile from '@/views/secretariat/StudentFile.vue'
import StudentFollow from '@/views/secretariat/StudentFollow.vue'
import DashBoardAdmin from '@/views/admin/DashBoardAdmin.vue'
import ParametersView from '@/views/admin/ParametersView.vue'
import UserAccessView from '@/views/admin/UserAccessView.vue'
import LinkMonitoring from '@/views/admin/LinkMonitoring.vue'
import ImportDataViewAdmin from '@/views/admin/ImportDataView.vue'
import TicketsView from '@/views/admin/TicketsView.vue'
import AdminLayout from '@/components/layouts/AdminLayout.vue'
import LoginForm from '@/components/auth/LoginForm.vue'
import forbidden from '@/views/forbiddenView.vue'
import notFound from '@/views/notFound.vue'
import teacherStudentsViewV2 from '@/views/teacherViews/teacherStudentsViewV2.vue'
import AnswerForm from '@/components/survey/AnswerForm.vue'
import SurveyStatistics from '@/components/survey/SurveyStatistics.vue'
import { PERMISSIONS } from '@/config/permissions'
import DirectorSurveyView from '@/views/directorViews/DirectorSurveyView.vue'
import ChangePasswordView from '@/views/ChangePasswordView.vue'
import ChangeEmailView from '@/views/ChangeEmailView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: LoginForm,
      name: 'Login',
    },
    {
      path: '/changePassword',
      component: ChangePasswordView,
      name: 'changePassword',
    },
    {
      path: '/changeEmail',
      component: ChangeEmailView,
      name: 'changeEmail',
    },
    {
      path: '/403',
      name: 'Forbidden',
      component: forbidden,
    },
    {
      path: '/404',
      name: 'Not Found',
      component: notFound,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: notFound,
    },

    {
      path: '/secretariat',
      component: SecretariatLayout,
      meta: { requiresRole: ['secretariat', 'admin'] },
      children: [
        { path: '', redirect: '/secretariat/dashboard' },
        {
          path: 'dashboard',
          component: DashBoardSecretariat,
          meta: {
            header: {
              title: 'Tableau de bord',
              description: 'Récapitulatif de vos activités et de vos données.',
              hasSearch: false,
            },
          },
        },
        {
          path: 'student-follow',
          component: StudentFollow,
          name: 'student-follow',
          meta: {
            header: {
              title: 'Suivi des élèves',
              description: 'Retrouvez et consultez les dossiers des élèves.',
              hasSearch: false,
            },
          },
        },
        {
          path: 'student-file',
          component: StudentFile,
          meta: {
            header: {
              hasSearch: true,
            },
          },
        },
        {
          path: 'absence-management',
          component: AbsenceManagement,
          meta: {
            header: {
              title: 'Absences',
              description: "Gérez les feuilles d'absences.",
              hasSearch: false,
            },
          },
        },
        {
          path: 'import',
          component: ImportDataView,
          meta: {
            header: {
              title: 'Importation',
              description: 'Importez les fichiers nécessaires pour la récupération des données.',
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

    //admin routes
    {
      path: '/admin',
      component: AdminLayout,
      meta: { requiresRole: ['admin'] },
      children: [
        { path: '', redirect: '/admin/dashboard' },
        {
          path: 'dashboard',
          component: DashBoardAdmin,
          name: 'DashboardAdmin',
          meta: {
            header: {
              title: 'Tableau de bord',
              description: 'Récapitulatif de vos activités et de vos données.',
              hasSearch: false,
            },
          },
        },
        {
          path: 'parameters',
          component: ParametersView,
          name: 'Parameters',
          meta: {
            header: {
              title: "Paramètres de l'application",
              hasSearch: false,
            },
          },
        },
        {
          path: 'user-access',
          component: UserAccessView,
          name: 'UserAccess',
          meta: {
            header: {
              hasSearch: true,
            },
          },
        },
        {
          path: 'tickets',
          component: TicketsView,
          name: 'Tickets',
          meta: {
            header: {
              hasSearch: true,
            },
          },
        },
        {
          path: 'link-monitoring',
          component: LinkMonitoring,
          name: 'LinkMonitoring',
          meta: {
            header: {
              title: 'Supervision des liens',
              hasSearch: false,
            },
          },
        },
        {
          path: 'import-data',
          component: ImportDataViewAdmin,
          name: 'ImportDataAdmin',
          meta: {
            header: {
              title: 'Import des données',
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

    //teacher routes
    {
      path: '/teacher',
      component: TeacherLayout,
      meta: { requiresRole: ['admin', 'teacher'] },
      children: [
        { path: '', redirect: 'teacher/students' },
        {
          path: 'students',
          component: teacherStudentsViewV2,
          meta: {
            title: 'Mes étudiants',
            header: {
              hasSearch: false,
            },
          },
        },
        {
          path: 'students/:id',
          component: teacherStudentsViewV2,
          props: true,
          meta: {
            title: 'Mes étudiants',
            header: {
              hasSearch: false,
            },
          },
        },
        {
          path: 'subjects',
          component: teacherSubjectView,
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

    //alumni routes
    {
      path: '/alumni',
      component: alumniLayout,
      meta: { requiresRole: ['admin', 'alumni'] },
      children: [
        { path: '', redirect: '/alumni/dashboard' },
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
              hasSearch: false,
            },
          },
        },
      ],
    },

    //HeadTeacher routes
    {
      path: '/headteacher',
      component: HeadTeacherLayout,
      meta: { requiresRole: ['admin', 'headteacher'] },
      children: [
        { path: '', redirect: '/headteacher/dashboard' },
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
          path: 'students/:id',
          component: HeadTeacherStudentsView,
          props: true,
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
                requiresRole: PERMISSIONS.MANAGE_SURVEYS,
                header: {
                  hasSearch: true,
                },
              },
            },
            {
              path: 'new',
              component: SurveyEditor,
              meta: {
                requiresRole: PERMISSIONS.MANAGE_SURVEYS,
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
                requiresRole: PERMISSIONS.MANAGE_SURVEYS,
                header: {
                  hasSearch: true,
                },
              },
            },
            {
              path: 'results',
              component: SurveyResult,
              meta: {
                requiresRole: PERMISSIONS.MANAGE_SURVEYS,
                header: {
                  hasSearch: true,
                },
              },
            },
            {
              path: 'statistics',
              component: SurveyStatistics,
              meta: {
                requiresRole: PERMISSIONS.MANAGE_SURVEYS,
                header: {
                  title: 'Statistiques des questionnaires',
                  hasSearch: false,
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

    // Student routes
    {
      path: '/student',
      component: StudentLayout,
      meta: { requiresRole: ['admin', 'student'] },
      children: [
        { path: '', redirect: '/student/dashboard' },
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
              title: 'Parcours',
              description: 'Retrouvez votre parcours académique et professionnel.',
              hasSearch: false,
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
                requiresRole: PERMISSIONS.ANSWER_SURVEYS,
                header: {
                  hasSearch: true,
                },
              },
            },
            {
              path: ':id/answer',
              component: AnswerForm,
              props: true,
              meta: {
                requiresRole: PERMISSIONS.ANSWER_SURVEYS,
                header: {
                  title: 'Répondre au questionnaire',
                  hasSearch: false,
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

    {
      path: '/director',
      component: DirectorLayout,
      meta: { requiresRole: ['admin', 'director'] },
      children: [
        { path: '', redirect: '/director/dashboard' },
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
              title: 'Mes étudiants',
              description: 'Retrouvez les statistiques concernant vos étudiants.',
              hasSearch: false,
            },
          },
        },
        {
          path: 'cohorts',
          component: DirectorCohortView,
          meta: {
            header: {
              title: 'Cohortes',
              description: 'Retrouvez les statistiques concernant vos cohortes.',
              hasSearch: false,
            },
          },
        },
        {
          path: 'surveys',
          component: DirectorSurveyView,
          children: [
            {
              path: '',
              component: SurveyListAdmin,
              meta: {
                requiresRole: PERMISSIONS.MANAGE_SURVEYS,
                header: {
                  hasSearch: true,
                },
              },
            },
            {
              path: 'new',
              component: SurveyEditor,
              meta: {
                requiresRole: PERMISSIONS.MANAGE_SURVEYS,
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
                requiresRole: PERMISSIONS.MANAGE_SURVEYS,
                header: {
                  hasSearch: true,
                },
              },
            },
            {
              path: 'results',
              component: SurveyResult,
              meta: {
                requiresRole: PERMISSIONS.MANAGE_SURVEYS,
                header: {
                  hasSearch: true,
                },
              },
            },
            {
              path: 'statistics',
              component: SurveyStatistics,
              meta: {
                requiresRole: PERMISSIONS.MANAGE_SURVEYS,
                header: {
                  title: 'Statistiques des questionnaires',
                  hasSearch: false,
                },
              },
            },
          ],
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

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  console.log('Navigation vers:', to.path, 'Rôle actuel:', userStore.role)

  const requiredRoles = to.matched.flatMap((record) => record.meta.requiresRole || [])

  if (requiredRoles.length > 0) {
    if (!userStore.role) {
      return next({ name: 'Login' })
    }
    if (!requiredRoles.includes(userStore.role)) {
      return next({ name: 'Forbidden', replace: true })
    }
  }
  next()
})
