import { createRouter, createWebHistory } from 'vue-router'
import DashBoardAdmin from "@/views/admin/DashBoardAdmin.vue";
import Parameters from "@/views/admin/Parameters.vue";
import UserAccessView from "@/views/admin/UserAccessView.vue";
import LinkMonitoring from "@/views/admin/LinkMonitoring.vue";
import ImportDataViewAdmin from "@/views/admin/ImportDataView.vue";
import Tickets from "@/views/admin/Tickets.vue";


const routes = [
  {
    path: '/',
    redirect: '/admin/dashboard'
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
