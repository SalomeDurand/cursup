<script setup lang="ts">
import DashboardLayout from './components/layouts/DashboardLayout.vue'
import AppSidebar from './components/common/AppSidebar.vue'
import ElementSidebar from '@/components/common/ElementSidebar.vue'
import Dashboard from '~icons/material-symbols/finance'
import Folder from '~icons/material-symbols/folder'
import Setting from '~icons/material-symbols/settings'
import { ref } from 'vue'
import SurveyOrchestrator from '@/components/survey/SurveyOrchestrator.vue'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: Dashboard },
  { label: 'Recherche', href: '/search', icon: Folder },
  { label: 'Paramètres', href: '/settings', icon: Setting },
]

const activeIndex = ref(0)

const setActive = (index: number) => {
  activeIndex.value = index
}
</script>
<template>
  <DashboardLayout>
    <template v-slot:sidebar>
      <AppSidebar>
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
    </template>

    <template v-slot:quickInfoCard> </template>

    <template v-slot:mainElement>
      <SurveyOrchestrator />
    </template>
  </DashboardLayout>
</template>
