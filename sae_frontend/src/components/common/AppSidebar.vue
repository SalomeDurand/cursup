<script setup lang="ts">
import { useUserStore } from '@/stores/userStore'
import ElementSidebar from '@/components/common/ElementSidebar.vue'
import Tickets from '~icons/material-symbols/sticky-note-2-rounded'

const userStore = useUserStore()
const roles = userStore.roles

const sections = [
  {
    role: 'admin',
    label: 'Administration',
    links: [
      { label: 'Tableau de bord',      href: '/admin/dashboard',      icon: Tickets },
      { label: 'Accès Utilisateurs',   href: '/admin/user-access',    icon: Tickets },
      { label: 'Tickets',              href: '/admin/tickets',         icon: Tickets },
      { label: 'Supervision Liens',    href: '/admin/link-monitoring', icon: Tickets },
      { label: 'Import Données',       href: '/admin/import-data',     icon: Tickets },
      { label: 'Paramètres',           href: '/admin/parameters',      icon: Tickets },
    ],
  },
  {
    role: 'secretariat',
    label: 'Secrétariat',
    links: [
      { label: 'Tableau de bord', href: '/secretariat/dashboard',          icon: Tickets },
      { label: 'Suivi élèves',    href: '/secretariat/student-follow',     icon: Tickets },
      { label: 'Dossiers',        href: '/secretariat/student-file',       icon: Tickets },
      { label: 'Absences',        href: '/secretariat/absence-management', icon: Tickets },
      { label: 'Importation',     href: '/secretariat/import',             icon: Tickets },
      { label: 'Paramètres',      href: '/secretariat/settings',           icon: Tickets },
    ],
  },
  {
    role: 'teacher',
    label: 'Enseignant',
    links: [
      { label: 'Mes étudiants', href: '/teacher/students', icon: Tickets },
      { label: 'Mes matières',  href: '/teacher/subjects', icon: Tickets },
      { label: 'Paramètres',    href: '/teacher/settings', icon: Tickets },
    ],
  },
  {
    role: 'headteacher',
    label: 'Responsable pédagogique',
    links: [
      { label: 'Tableau de bord',      href: '/headteacher/dashboard', icon: Tickets },
      { label: 'Mes étudiants',        href: '/headteacher/students',  icon: Tickets },
      { label: 'Mes cohortes',         href: '/headteacher/groups',    icon: Tickets },
      { label: 'Statistiques',         href: '/headteacher/stats',     icon: Tickets },
      { label: 'Campagnes',            href: '/headteacher/surveys',   icon: Tickets },
      { label: 'Alertes',              href: '/headteacher/alerts',    icon: Tickets },
      { label: 'Paramètres',           href: '/headteacher/settings',  icon: Tickets },
    ],
  },
  {
    role: 'director',
    label: 'Directeur',
    links: [
      { label: 'Tableau de bord',        href: '/director/dashboard', icon: Tickets },
      { label: 'Statistiques Étudiants', href: '/director/students',  icon: Tickets },
      { label: 'Cohortes',               href: '/director/cohorts',   icon: Tickets },
      { label: 'Campagnes',              href: '/director/surveys',   icon: Tickets },
      { label: 'Paramètres',             href: '/director/settings',  icon: Tickets },
    ],
  },
  {
    role: 'student',
    label: 'Étudiant',
    links: [
      { label: 'Tableau de bord', href: '/student/dashboard',   icon: Tickets },
      { label: 'Résultats',       href: '/student/results',     icon: Tickets },
      { label: 'Mon Parcours',    href: '/student/background',  icon: Tickets },
      { label: 'Questionnaires',  href: '/student/surveys',     icon: Tickets },
      { label: 'Projets',         href: '/student/projects',    icon: Tickets },
      { label: 'Paramètres',      href: '/student/settings',    icon: Tickets },
    ],
  },
  {
    role: 'alumni',
    label: 'Alumni',
    links: [
      { label: 'Tableau de bord', href: '/alumni/dashboard',   icon: Tickets },
      { label: 'Expériences',     href: '/alumni/experiences', icon: Tickets },
      { label: 'Paramètres',      href: '/alumni/settings',    icon: Tickets },
    ],
  },
]

const visibleSections = sections.filter(s => roles.includes(s.role))
</script>

<template>
  <nav class="space-y-1">
    <template v-for="section in visibleSections" :key="section.role">

      <!-- Séparateur de section uniquement si multi-rôles -->
      <div
        v-if="visibleSections.length > 1"
        class="px-6 pt-5 pb-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest"
      >
        {{ section.label }}
      </div>

      <ElementSidebar
        v-for="link in section.links"
        :key="link.href"
        :label="link.label"
        :href="link.href"
        :icon="link.icon"
      />

    </template>
  </nav>
</template>
