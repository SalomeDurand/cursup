<script setup lang="ts">
import GroupStudent from '~icons/material-symbols/groups'
import Subject from '~icons/material-symbols/school'
import Setting from '~icons/material-symbols/settings'
import Dashboard from '~icons/material-symbols/dashboard-2'
import Stats from '~icons/material-symbols/monitoring-rounded'
import Survey from '~icons/material-symbols/how-to-vote-sharp'
import Alerts from '~icons/material-symbols/warning-rounded'
import { computed, ref } from 'vue'
import AppSidebar from '@/components/common/AppSidebar.vue'
import ElementSidebar from '@/components/common/ElementSidebar.vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/common/AppHeader.vue'

const navItems = [
  { label: 'Tableau de bord', href: '/headteacher/dashboard', icon: Dashboard },
  { label: 'Mes étudiants', href: '/headteacher/students', icon: GroupStudent },
  { label: 'Cohortes', href: '/headteacher/groups', icon: Subject },
  { label: 'Statistiques', href: '/headteacher/stats', icon: Stats },
  { label: 'Campagnes', href: '/headteacher/surveys', icon: Survey },
  { label: 'Alertes', href: '/headteacher/alerts', icon: Alerts },
  { label: 'Paramètres', href: '/headteacher/settings', icon: Setting },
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
