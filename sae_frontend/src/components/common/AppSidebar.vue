<script setup lang="ts">
import ElementSidebar from '@/components/common/ElementSidebar.vue'

const props = defineProps({
  navItems: Array<string>,
})
</script>

<template>
 <div class="flex h-screen">
    <nav class="flex flex-col bg-blue-dark text-white w-80">
      <img src="../../assets/logo_wite.png" alt="Logo" class="w-20 h-20 mx-auto my-4"/>
      <div v-for="el in props.navItems" :key="el" class="mb-2 hover:bg-blue-primary px-6 py-4">
      <a href="#">{{ el }}</a>
        <ElementSidebar />
      </div>
    </nav>
  </div></template>
