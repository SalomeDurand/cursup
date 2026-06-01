<script setup lang="ts">
/**
 * Responsive sidebar navigation displaying role-based sections with collapsible link groups.
 * Supports mobile overlay mode and auto-expands the active section based on the current route.
 */
defineOptions({
  name: 'AppSidebar',
})
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import ElementSidebar from '@/components/common/ElementSidebar.vue'
import Forbidden from '~icons/material-symbols/do-not-disturb-on-rounded'
import Ticket from '~icons/material-symbols/confirmation-number-outline-sharp'
import Storage from '~icons/material-symbols/storage-rounded'
import Link from '~icons/material-symbols/link'
import DashboardIcon from '~icons/material-symbols/finance'
import PeopleIcon from '~icons/material-symbols/group'
import DescriptionIcon from '~icons/material-symbols/description'
import EventBusyIcon from '~icons/material-symbols/event-busy'
import UploadIcon from '~icons/material-symbols/upload-file'
import Alerts from '~icons/material-symbols/warning-rounded'
import GroupStudent from '~icons/material-symbols/groups'
import Subject from '~icons/material-symbols/school'
import Stats from '~icons/material-symbols/monitoring-rounded'
import Survey from '~icons/material-symbols/how-to-vote-sharp'
import Dashboard from '~icons/material-symbols/dashboard-2'
import Experiences from '~icons/material-symbols/route-outline'
import Setting from '~icons/material-symbols/settings'
import ChevronDown from '~icons/material-symbols/keyboard-arrow-down'

const route = useRoute()
const userStore = useUserStore()
const roles = userStore.roles

const props = defineProps({
  /**
   * Controls whether the sidebar is visible.
   * On mobile, triggers the overlay and slide-in animation.
   */
  open: Boolean,
})

const emit = defineEmits([
  /**
   * Emitted when the user closes the sidebar (mobile overlay click or close button).
   */
  'close',
])

const sections = [
  {
    role: 'admin',
    label: 'Administration',
    links: [
      { label: 'Tableau de bord', href: '/admin/dashboard', icon: Dashboard },
      { label: "Paramètres de l'application", href: '/admin/parameters', icon: Setting },
      { label: 'Accès Utilisateurs', href: '/admin/user-access', icon: Forbidden },
      { label: 'Ticket', href: '/admin/tickets', icon: Ticket },
      { label: 'Import Données', href: '/admin/import-data', icon: Storage },
      { label: 'Supervision Liens', href: '/admin/link-monitoring', icon: Link },
      { label: 'Paramètres', href: '/admin/settings', icon: Setting },
    ],
  },
  {
    role: 'secretariat',
    label: 'Secrétariat',
    links: [
      { label: 'Tableau de bord', href: '/secretariat/dashboard', icon: DashboardIcon },
      { label: 'Suivi élèves', href: '/secretariat/student-follow', icon: PeopleIcon },
      { label: 'Dossiers', href: '/secretariat/student-file', icon: DescriptionIcon },
      { label: 'Absences', href: '/secretariat/absence-management', icon: EventBusyIcon },
      { label: 'Importation', href: '/secretariat/import', icon: UploadIcon },
      { label: 'Paramètres', href: '/secretariat/settings', icon: Setting },
    ],
  },
  {
    role: 'teacher',
    label: 'Enseignant',
    links: [
      { label: 'Mes étudiants', href: '/teacher/students', icon: GroupStudent },
      { label: 'Mes matières', href: '/teacher/subjects', icon: Subject },
      { label: 'Paramètres', href: '/teacher/settings', icon: Setting },
    ],
  },
  {
    role: 'headteacher',
    label: 'Responsable pédagogique',
    links: [
      { label: 'Tableau de bord', href: '/headteacher/dashboard', icon: Dashboard },
      { label: 'Mes étudiants', href: '/headteacher/students', icon: GroupStudent },
      { label: 'Mes cohortes', href: '/headteacher/groups', icon: Subject },
      { label: 'Statistiques', href: '/headteacher/stats', icon: Stats },
      { label: 'Campagnes', href: '/headteacher/surveys', icon: Survey },
      { label: 'Alertes', href: '/headteacher/alerts', icon: Alerts },
      { label: 'Paramètres', href: '/headteacher/settings', icon: Setting },
    ],
  },
  {
    role: 'director',
    label: 'Directeur',
    links: [
      { label: 'Tableau de bord', href: '/director/dashboard', icon: Dashboard },
      { label: 'Statistiques Étudiants', href: '/director/students', icon: GroupStudent },
      { label: 'Cohortes', href: '/director/cohorts', icon: Subject },
      { label: 'Campagnes', href: '/director/surveys', icon: Survey },
      { label: 'Paramètres', href: '/director/settings', icon: Setting },
    ],
  },
  {
    role: 'student',
    label: 'Étudiant',
    links: [
      { label: 'Tableau de bord', href: '/student/dashboard', icon: Dashboard },
      { label: 'Résultats', href: '/student/results', icon: Stats },
      { label: 'Mon Parcours', href: '/student/background', icon: Stats },
      { label: 'Questionnaires', href: '/student/surveys', icon: Survey },
      { label: 'Projets', href: '/student/projects', icon: Stats },
      { label: 'Paramètres', href: '/student/settings', icon: Setting },
    ],
  },
  {
    role: 'alumni',
    label: 'Alumni',
    links: [
      { label: 'Tableau de bord', href: '/alumni/dashboard', icon: Dashboard },
      { label: 'Expériences', href: '/alumni/experiences', icon: Experiences },
      { label: 'Paramètres', href: '/alumni/settings', icon: Setting },
    ],
  },
]

const isAdmin = roles.includes('admin')
const visibleSections = isAdmin ? sections : sections.filter((s) => roles.includes(s.role))

const openSections = ref<Record<string, boolean>>(
  Object.fromEntries(
    visibleSections.map((s) => {
      const isActive = route.path.startsWith(`/${s.role}`)
      return [s.role, isActive]
    }),
  ),
)

watch(
  () => route.path,
  (newPath) => {
    visibleSections.forEach((s) => {
      if (newPath.startsWith(`/${s.role}`)) {
        openSections.value[s.role] = true
      } else if (isAdmin) {
        openSections.value[s.role] = false
      }
    })
  },
)

function toggleSection(role: string) {
  openSections.value[role] = !openSections.value[role]
}
</script>

<template>
  <div v-if="props.open" class="fixed inset-0 bg-black/40 z-20 md:hidden" @click="emit('close')" />

  <nav
    class="fixed z-30 flex flex-col bg-blue-dark text-white transition-transform duration-300 ease-in-out w-full top-0 left-0 right-0 md:inset-y-0 md:left-0 md:w-60 md:right-auto"
    :class="
      props.open
        ? 'translate-y-0 md:translate-x-0'
        : '-translate-y-full md:-translate-x-full md:translate-y-0'
    "
  >
    <div class="flex items-center justify-between px-4 my-4">
      <img src="../../assets/logo_wite.png" alt="Logo" class="w-24 h-24 object-contain mx-auto" />
      <button
        class="md:hidden p-2 rounded-md text-white/70 hover:text-white hover:bg-white/10 transition-colors"
        @click="emit('close')"
        aria-label="Fermer le menu"
      >
        <span class="block w-5 h-0.5 bg-current rotate-45 translate-y-0.5" />
        <span class="block w-5 h-0.5 bg-current -rotate-45" />
      </button>
    </div>

    <div class="space-y-1 overflow-y-auto">
      <template v-for="(section, index) in visibleSections" :key="section.role">
        <div v-if="index > 0" class="mx-4 my-2 border-t border-white/10" />

        <button
          class="w-full flex items-center justify-between px-4 pt-3 pb-1 text-left group"
          @click="toggleSection(section.role)"
        >
          <span
            class="text-[10px] font-bold uppercase tracking-widest group-hover:text-white/60 transition-colors"
          >
            {{ section.label }}
          </span>
          <ChevronDown
            class="w-4 h-4 group-hover:text-white/50 transition-all duration-200"
            :class="openSections[section.role] ? 'rotate-0' : '-rotate-90'"
          />
        </button>

        <div
          v-show="openSections[section.role]"
          class="overflow-hidden transition-all duration-200"
        >
          <ElementSidebar
            v-for="link in section.links"
            :key="link.href"
            :label="link.label"
            :href="link.href"
            :icon="link.icon"
          />
        </div>
      </template>
    </div>
  </nav>
</template>
