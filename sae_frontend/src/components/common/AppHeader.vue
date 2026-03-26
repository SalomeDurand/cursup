<script setup lang="ts">
</script>

<template>
  <header class="w-full flex items-center justify-between gap-2 p-4 bg-white border-b sticky top-0 left-0 z-10">
    <slot name="prepend" />

    <div class="flex flex-col items-start gap-1 min-w-0 flex-1">
      <h2 v-if="$slots.title" class="font-bold text-[22px] my-1 tracking-tight truncate w-full">
        <!-- @slot Main title of the page -->
        <slot name="title" />
      </h2>
      <p v-if="$slots.description" class="truncate w-full text-sm">
        <!-- @slot Page description or subtitle -->
        <slot name="description" />
      </p>
    </div>

    <div class="flex items-center gap-3 flex-shrink-0">
      <h2 class="text-md font-medium hidden sm:block">
        <!-- @slot Logged-in user name -->
        <slot name="user_name">Utilisateur</slot>
      </h2>
      <img class="h-11 w-11 object-contain flex-shrink-0" src="https://images.squarespace-cdn.com/content/v1/54a5505fe4b0d132f64e0e9b/1541518210666-CFZH7CU134I9ALHU7T7P/Influenz-000000-Noir_asset.png" alt="Avatar"/>
    </div>
  </header>
</template>
