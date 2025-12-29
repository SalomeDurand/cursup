<script setup lang="ts">
import { useRoute } from 'vue-router'
import AppSidebar from '@/components/common/AppSidebar.vue'
import ElementSidebar from '@/components/common/ElementSidebar.vue'

import Settings from '~icons/material-symbols/settings-rounded';
import DashboardIcon from '~icons/material-symbols/finance'
import PeopleIcon from '~icons/material-symbols/group'
import Tickets from '~icons/material-symbols/article-person-outline'
import UploadIcon from '~icons/material-symbols/upload-file'
useRoute();
const navItems = [
  { label: 'Tableau de Bord', href: '/admin/dashboard', icon: DashboardIcon },
  { label: 'Paramètres', href: '/admin/parameters', icon: Settings },
  { label: 'Accès', href: '/admin/user-access', icon: PeopleIcon },
  { label: 'Ticket', href: '/admin/tickets', icon: Tickets },
  { label: 'Supervision des liens', href: '/admin/link-monitoring', icon: UploadIcon },
  { label: 'Importation', href: '/admin/import-data', icon: UploadIcon },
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

