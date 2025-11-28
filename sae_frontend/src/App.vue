<script setup lang="ts">
import AppSidebar from './components/common/AppSidebar.vue'
import ElementSidebar from '@/components/common/ElementSidebar.vue'
import Visited from '~icons/material-symbols/search-activity'
import { ref } from 'vue'

/*
how to initialize a AppSidebar component
const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: Visited },
  { label: 'Recherche', href: '/search', icon: Visited },
  { label: 'Paramètres', href: '/settings', icon: Visited },
]

const activeIndex = ref(0)

const setActive = (index: number) => {
  activeIndex.value = index
}*/
</script>

<template>

  <!-- Example use AppSideBar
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

  -->
</template>

<style scoped></style>
