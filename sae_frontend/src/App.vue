<script setup lang="ts">

import AppSidebar from './components/common/AppSidebar.vue'
import ElementSidebar from '@/components/common/ElementSidebar.vue'
import Dashboard from '~icons/material-symbols/finance'
import Folder from '~icons/material-symbols/folder'
import Setting from '~icons/material-symbols/settings'
import AppHeader from '@/components/common/AppHeader.vue'

import { ref } from 'vue'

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
  <div class="flex h-screen">
    <AppSidebar>
      <template v-slot:content>
        <ElementSidebar v-for="(item, index) in navItems" :key="index" :href="item.href" :label="item.label"
          :icon="item.icon" :model-value="activeIndex === index" @update:model-value="setActive(index)" />
      </template>
    </AppSidebar>

    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- Header -->
      <AppHeader>
        <template v-slot:title>Tableau de bord</template>
        <template v-slot:user_name>John Doe</template>
      </AppHeader>
    </div>
  </div>
</template>
  
