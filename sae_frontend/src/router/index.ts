import { createRouter, createWebHistory } from 'vue-router'
import DashBoardAdmin from '@/views/admin/DashBoardAdmin.vue'
import Parameters from '@/views/admin/Parameters.vue'
import UserAccessView from '@/views/admin/UserAccessView.vue'
import LinkMonitoring from '@/views/admin/LinkMonitoring.vue'
import ImportDataViewAdmin from '@/views/admin/ImportDataView.vue'
import Tickets from '@/views/admin/Tickets.vue'
import { useUserStore } from '@/stores/userStore.ts'
import AdminLayout from '@/components/layouts/AdminLayout.vue'
import AdminSettingsView from '@/views/admin/AdminSettingsView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/admin',
      component: AdminLayout,
      children: [
        { path: '', redirect: '/admin/dashboard' },
        { path: 'dashboard', component: DashBoardAdmin, name: 'DashboardAdmin' },
        { path: 'parameters', component: Parameters, name: 'Parameters' },
        { path: 'user-access', component: UserAccessView, name: 'UserAccess' },
        { path: 'tickets', component: Tickets, name: 'Tickets' },
        { path: 'link-monitoring', component: LinkMonitoring, name: 'LinkMonitoring' },
        { path: 'import-data', component: ImportDataViewAdmin, name: 'ImportDataAdmin' },
        { path: 'settings', component: AdminSettingsView, name: 'AdminSettings' },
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
