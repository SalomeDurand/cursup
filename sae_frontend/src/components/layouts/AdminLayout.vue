<script setup lang="ts">
import AppSidebar from '@/components/common/AppSidebar.vue'
import ElementSidebar from '@/components/common/ElementSidebar.vue'
import AppHeader from '@/components/common/AppHeader.vue'
import Forbidden from '~icons/material-symbols/do-not-disturb-on-rounded'
import Ticket from '~icons/material-symbols/confirmation-number-outline-sharp'
import Setting from '~icons/material-symbols/settings'
import Dashboard from '~icons/material-symbols/dashboard'
import Storage from '~icons/material-symbols/storage-rounded'
import Link from '~icons/material-symbols/link'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

const navItems = [
  { label: 'Tableau de bord', href: '/admin/dashboard', icon: Dashboard },
  { label: 'Paramètres de l’application', href: '/admin/parameters', icon: Setting },
  { label: 'Accès', href: '/admin/user-access', icon: Forbidden },
  { label: 'Tickets', href: '/admin/tickets', icon: Ticket },
  { label: 'Importation', href: '/admin/import-data', icon: Storage },
  { label: 'Supervision des liens', href: '/admin/link-monitoring', icon: Link },
  { label: 'Paramètres', href: '/admin/settings', icon: Setting },
]

const safeNavItems = navItems.map(item => ({
  label: item.label,
  href: item.href, // NOSONAR
  icon: item.icon
}))

const activeIndex = ref(0)

const setActive = (index: number) => {
  activeIndex.value = index
}

const route = useRoute()
const header = computed(() => {
  const matched = route.matched
  return matched[matched.length - 1]?.meta?.header
})
</script>

<template>
  <div class="flex h-screen">
    <AppSidebar>
      <template v-slot:content>
        <ElementSidebar
          v-for="(item, index) in safeNavItems"
          :key="index"
          :href="item.href"
          :label="item.label"
          :icon="item.icon"
          :model-value="activeIndex === index"
          @update:model-value="setActive(index)"
        />
      </template>
    </AppSidebar>

    <div class="flex-1 flex flex-col overflow-hidden">
      <AppHeader v-if="header" :hasSearch="header.hasSearch ?? false">
        <template #title>{{ header.title }}</template>
        <template #description>{{ header.description }}</template>
        <template #user_name>John Doe</template>
      </AppHeader>
      <div class="flex-1 overflow-auto bg-gray-100">
        <router-view />
      </div>
    </div>
  </div>
</template>
