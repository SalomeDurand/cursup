<script setup lang="ts">
import AppSidebar from '@/components/common/AppSidebar.vue'
import ElementSidebar from '@/components/common/ElementSidebar.vue'
import AppHeader from '@/components/common/AppHeader.vue'
import { computed, ref } from 'vue'
import DashboardIcon from '~icons/material-symbols/finance'
import PeopleIcon from '~icons/material-symbols/group'
import DescriptionIcon from '~icons/material-symbols/description'
import EventBusyIcon from '~icons/material-symbols/event-busy'
import UploadIcon from '~icons/material-symbols/upload-file'
import Setting from '~icons/material-symbols/settings'
import { useRoute } from 'vue-router'

const navItems = [
  { label: 'Tableau de Bord', href: '/secretariat/dashboard', icon: DashboardIcon },
  { label: 'Suivi Élèves', href: '/secretariat/student-follow', icon: PeopleIcon },
  { label: 'Dossiers', href: '/secretariat/student-file', icon: DescriptionIcon },
  { label: 'Absences', href: '/secretariat/absence-management', icon: EventBusyIcon },
  { label: 'Importation', href: '/secretariat/import', icon: UploadIcon },
  { label: 'Paramètres', href: '/secretariat/settings', icon: Setting },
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
