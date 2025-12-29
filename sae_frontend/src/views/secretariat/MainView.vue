<script setup lang="ts">
import { useRoute } from 'vue-router'
import AppSidebar from '@/components/common/AppSidebar.vue'
import ElementSidebar from '@/components/common/ElementSidebar.vue'

import DashboardIcon from '~icons/material-symbols/finance'
import PeopleIcon from '~icons/material-symbols/group'
import DescriptionIcon from '~icons/material-symbols/description'
import EventBusyIcon from '~icons/material-symbols/event-busy'
import UploadIcon from '~icons/material-symbols/upload-file'

useRoute();
const navItems = [
  { label: 'Tableau de Bord', href: '/secretariat/dashboard', icon: DashboardIcon },
  { label: 'Suivi Élèves', href: '/secretariat/student-follow', icon: PeopleIcon },
  { label: 'Dossiers', href: '/secretariat/student-file', icon: DescriptionIcon },
  { label: 'Absences', href: '/secretariat/absence-management', icon: EventBusyIcon },
  { label: 'Importation', href: '/secretariat/import', icon: UploadIcon },
]
</script>

<template>
  <div class="flex h-screen w-full overflow-hidden">
    <AppSidebar>
      <template v-slot:content>
        <ElementSidebar
          v-for="item in navItems"
          :key="item.href"
          :href="item.href"
          :label="item.label"
          :icon="item.icon"
        />
      </template>
    </AppSidebar>

    <main class="flex-1 flex flex-col h-full overflow-hidden">

      <div class="bg-white p-8 pb-6">
        <h1 class="text-2xl font-bold">
          Temp
        </h1>
      </div>

      <div class="flex-1 bg-gray-background overflow-y-auto p-8 pt-2">
        <div class="max-w-7xl mx-auto"> <RouterView />
        </div>
      </div>

    </main>
  </div>
</template>
