<script lang="ts" setup>
import AppHeader from '@/components/common/AppHeader.vue'

</script>
<template>
  <div class="flex h-screen">
    <slot name="sidebar"></slot>

    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- Header -->
      <AppHeader :hasSearch="false">
        <template v-slot:title>Tableau de bord</template>
        <template v-slot:description>Récapitulatif de vos activités et de vos données.</template>
        <template v-slot:user_name>John Doe</template>
      </AppHeader>

      <!-- Main content -->
      <div class="flex-1 overflow-auto bg-gray-100">
        <slot name="quickInfoCard"></slot>
        <slot name="mainElement"></slot>
      </div>
    </div>
  </div>
</template>
