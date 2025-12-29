import { createRouter, createWebHistory } from 'vue-router'
import DashBoardSecretariat from "@/views/secretariat/DashBoardSecretariat.vue";
import StudentFollow from "@/views/secretariat/StudentFollow.vue";
import AbsenceManagement from "@/views/secretariat/AbsenceManagement.vue";
import StudentFile from "@/views/secretariat/StudentFile.vue";
import ImportDataView from "@/views/secretariat/ImportDataView.vue";
import DashBoardAdmin from "@/views/admin/DashBoardAdmin.vue";
import Parameters from "@/views/admin/Parameters.vue";
import UserAccessView from "@/views/admin/UserAccessView.vue";
import LinkMonitoring from "@/views/admin/LinkMonitoring.vue";
import ImportDataViewAdmin from "@/views/admin/ImportDataView.vue";
import Tickets from "@/views/admin/Tickets.vue";


const routes = [
  {
    path: '/',
    redirect: '/secretariat/dashboard'
  },
  {
    path: '/secretariat/dashboard',
    name: 'Dashboard',
    component: DashBoardSecretariat
  },
  {
    path: '/secretariat/student-follow',
    name: 'StudentFollow',
    component: StudentFollow
  },
  {
    path: '/secretariat/student-file',
    name: 'StudentFile',
    component: StudentFile
  },
  {
    path: '/secretariat/absence-management',
    name: 'AbsenceManagement',
    component: AbsenceManagement
  },
  {
    path: '/secretariat/import',
    name: 'ImportData',
    component: ImportDataView
  },
  {
    path: '/admin/dashboard',
    name: 'DashboardAdmin',
    component: DashBoardAdmin
  },
  {
    path: '/admin/parameters',
    name: 'Parameters',
    component: Parameters
  },
  {
    path: '/admin/user-access',
    name: 'UserAccess',
    component: UserAccessView
  },
  {
    path: '/admin/tickets',
    name: 'Tickets',
    component: Tickets
  },
  {
    path: '/admin/link-monitoring',
    name: 'LinkMonitoring',
    component: LinkMonitoring
  },
  {
    path: '/admin/import-data',
    name: 'ImportDataAdmin',
    component: ImportDataViewAdmin
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
