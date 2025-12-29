import { createRouter, createWebHistory } from 'vue-router'
import DashBoardSecretariat from "@/views/secretariat/DashBoardSecretariat.vue";
import StudentFollow from "@/views/secretariat/StudentFollow.vue";
import AbsenceManagement from "@/views/secretariat/AbsenceManagement.vue";
import StudentFile from "@/views/secretariat/StudentFile.vue";
import ImportDataView from "@/views/secretariat/ImportDataView.vue";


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
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
