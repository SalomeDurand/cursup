<script setup lang="ts">
import GroupStudent from '~icons/material-symbols/groups'
import Subject from '~icons/material-symbols/school'
import Setting from '~icons/material-symbols/settings'
import Dashboard from '~icons/material-symbols/dashboard-2'
import Stats from '~icons/material-symbols/monitoring-rounded'
import Survey from '~icons/material-symbols/how-to-vote-sharp'
import Alerts from '~icons/material-symbols/warning-rounded'
import { computed, onMounted, ref, watch } from 'vue'
import AppSidebar from '@/components/common/AppSidebar.vue'
import ElementSidebar from '@/components/common/ElementSidebar.vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore'
import AppHeader from '@/components/common/AppHeader.vue'

const sidebarOpen = ref(window.innerWidth >= 1024)

onMounted(() => {
  const mq = window.matchMedia('(min-width: 1024px)')
  mq.addEventListener('change', (e) => {
    if (e.matches) sidebarOpen.value = true
  })
})

const navItems = [
  { label: 'Tableau de bord', href: '/headteacher/dashboard', icon: Dashboard },
  { label: 'Mes étudiants', href: '/headteacher/students', icon: GroupStudent },
  { label: 'Cohortes', href: '/headteacher/groups', icon: Subject },
  { label: 'Statistiques', href: '/headteacher/stats', icon: Stats },
  { label: 'Campagnes', href: '/headteacher/surveys', icon: Survey },
  { label: 'Alertes', href: '/headteacher/alerts', icon: Alerts },
  { label: 'Paramètres', href: '/headteacher/settings', icon: Setting },
]

const activeIndex = ref(0)

const setActive = (index: number) => {
  activeIndex.value = index
}

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const handleLogout = () => {
  userStore.logout()
  localStorage.removeItem('token')
  router.push('/')
}

const header = computed(() => {
  const matched = route.matched
  return matched[matched.length - 1]?.meta?.header
})

watch(
  () => route.path,
  () => {
    if (window.innerWidth < 1024) {
      sidebarOpen.value = false
    }
  },
)

defineExpose({ sidebarOpen, navItems, activeIndex, setActive, header })
</script>

<template>
  <div class="flex h-screen">
    <AppSidebar :open="sidebarOpen" @close="sidebarOpen = false">
      <template v-slot:content>
        <ElementSidebar
          v-for="(item, index) in navItems"
          :key="index"
          :href="item.href"
          :label="item.label"
          :icon="item.icon"
          :model-value="activeIndex === index"
          @update:model-value="setActive(index)"
        />
      </template>
    </AppSidebar>

    <div
      class="hidden md:block flex-shrink-0 transition-all duration-300"
      :class="sidebarOpen ? 'w-60' : 'w-0'"
    />

    <div class="flex-1 flex flex-col overflow-hidden">
      <AppHeader v-if="header" @logout="handleLogout">
        <!-- Mobile -->
        <template #prepend>
          <button
            class="p-2 rounded-md text-gray-500 hover:bg-gray-100 transition-colors"
            @click="sidebarOpen = !sidebarOpen"
            :aria-label="sidebarOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
          >
            <span class="block w-5 h-0.5 bg-current mb-1 transition-all" :class="sidebarOpen ? 'rotate-45 translate-y-1.5' : ''" />
            <span class="block w-5 h-0.5 bg-current mb-1 transition-all" :class="sidebarOpen ? 'opacity-0' : ''" />
            <span class="block w-5 h-0.5 bg-current transition-all" :class="sidebarOpen ? '-rotate-45 -translate-y-1.5' : ''" />
          </button>
        </template>

        <template #title>{{ header.title }}</template>
        <template #description>{{ header.description }}</template>
        <template #user_name>{{ userStore.firstName }} {{ userStore.lastName ?? userStore.email }}</template>
      </AppHeader>
      <div class="flex-1 overflow-auto bg-gray-100">
        <router-view />
      </div>
    </div>
  </div>
</template>
