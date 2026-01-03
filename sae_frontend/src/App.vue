<script setup lang="ts">
import DashboardLayout from './components/layouts/DashboardLayout.vue'
import AppSidebar from './components/common/AppSidebar.vue'
import ElementSidebar from '@/components/common/ElementSidebar.vue'
import Dashboard from '~icons/material-symbols/finance'
import Folder from '~icons/material-symbols/folder'
import Setting from '~icons/material-symbols/settings'
import StudentCard from './components/student/StudentCard.vue'

import { computed, ref } from 'vue'
import SutdentPanelComponent from '@/components/student/sutdentPanelComponent.vue'
import LoginForm from '@/components/auth/LoginForm.vue'

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: Dashboard },
  { label: 'Recherche', href: '/search', icon: Folder },
  { label: 'Paramètres', href: '/settings', icon: Setting },
]

const activeIndex = ref(0)
const activeCard = ref(0)

const setActive = (index: number) => {
  activeIndex.value = index
}

const setActiveCard = (index: number) => {
  activeCard.value = index
}

const selectedCard = computed(() => activeCard.value)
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

    <template v-slot:quickInfoCard></template>

    <template v-slot:mainElement>
      <div class="flex">
      <SutdentPanelComponent>
        <template v-slot:title>
          <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Mes étudiants</h2>
        </template>
        <template v-slot:content>
          <StudentCard
            v-for="(card, index) in 5"
            :key="index"
            :model-value="activeCard === index"
            @update:model-value="setActiveCard(index)"
            type="student"
          />
        </template>
      </SutdentPanelComponent>
      <StudentCard variant="banner" :selectedCard="selectedCard" type="student" />
      </div>
    </template>
  </DashboardLayout>
</template>
