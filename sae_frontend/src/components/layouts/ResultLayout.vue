<script lang="ts" setup>
import AppHeader from '@/components/common/AppHeader.vue'

</script>
<template>
  <div class="flex h-screen">
    <slot name="sidebar"></slot>

    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- Header -->
      <AppHeader :hasSearch="true">
        <template v-slot:title>Résultats</template>
        <template v-slot:description>Récapitulatif de vos résultats et annotations.</template>
        <template v-slot:user_name>John Doe</template>
      </AppHeader>

      <!-- Main content -->
      <div class="flex-1 overflow-auto bg-gray-100">
        <slot name="tabNavComponent"></slot>
        <slot name="listComponent"></slot>
        <slot name="mainElement"></slot>
      </div>
    </div>
  </div>
</template>
