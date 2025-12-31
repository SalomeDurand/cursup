<script setup lang="ts">
  const props = defineProps({
  hasSearch: { Boolean,
    required: true
  }
})
</script>

<template>
  <header class="w-full flex items-center justify-between p-4 bg-white border-b sticky top-0 left-0 z-10">
    <div class="flex flex-col items-start gap-2">
      <h1 class="text-3xl font-bold"><slot name="title">Curs'Up</slot></h1>
      <p class="text-base"><slot name="description"></slot></p>
    </div>

    <div v-if="props.hasSearch" class="flex-1 flex justify-center">
      <div class="relative w-full max-w-md">
        <input class="w-full bg-transparent placeholder:text-gray-primary-text text-gray-primary-text text-sm border border-gray-primary-text rounded-md pl-3 pr-28 py-2 transition duration-300 ease focus:outline-none focus:border-gray-secondary-text hover:border-gray-primary-text shadow-sm focus:shadow" placeholder="Saisissez votre rechercher..."/>
        <button class="absolute top-1 right-1 flex items-center rounded bg-gray-primary-text py-1 px-2.5 text-sm text-white shadow-sm transition-all hover:bg-blue-primary" type="button">Rechercher</button>
      </div>
    </div>

    <div class="flex items-center gap-3">
      <h2 class="text-md font-medium"><slot name="user_name">Utilisateur</slot></h2>
      <img class="h-11 w-11 object-contain" src="https://images.squarespace-cdn.com/content/v1/54a5505fe4b0d132f64e0e9b/1541518210666-CFZH7CU134I9ALHU7T7P/Influenz-000000-Noir_animal.png" alt="Avatar"/>
    </div>
  </header>
</template>
