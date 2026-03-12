<script setup lang="ts">

import ElementSidebar from "@/components/common/ElementSidebar.vue";
import AppSidebar from "@/components/common/AppSidebar.vue";
import Dashboard from '~icons/material-symbols/dashboard'
import Setting from '~icons/material-symbols/settings'
import LinkRounded from '~icons/material-symbols/link-rounded';
import Block from '~icons/material-symbols/block'
import TicketsIcon from '~icons/material-symbols/confirmation-number-outline'
import SettingsApplications from '~icons/material-symbols/settings-applications'
import DatabaseOutline from '~icons/material-symbols/database-outline'

import {ref} from "vue";

const navItems = [
  { label: 'Tableau de bord', href: '/dashboard', icon: Dashboard },
  { label: "Paramètres de l'application", href: '/app-settings', icon: SettingsApplications },
  { label: 'Accès', href: '/access', icon: Block },
  { label: 'Tickets', href: "/tickets", icon: TicketsIcon},
  { label: 'Importation', href: "/import", icon: DatabaseOutline},
  { label: 'Supervision des liens', href: "/links", icon: LinkRounded },
  { label: 'Paramètres', href: "/settings", icon: Setting}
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
</script>

<template>
  <div class="flex h-screen">
    <AppSidebar>
      <template v-slot:content>
        <ElementSidebar v-for="(item, index) in safeNavItems" :key="index" :href="item.href" :label="item.label"
                        :icon="item.icon" :model-value="activeIndex === index" @update:model-value="setActive(index)" />
      </template>
    </AppSidebar>
  </div>
</template>
