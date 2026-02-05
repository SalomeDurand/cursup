<script setup lang="ts">
/**
 * En-tête principal de l'application.
 *
 * Affiche le titre de la page, une description optionnelle,
 * une barre de recherche et les informations utilisateur.
 *
 * @displayName AppHeader
 * @example
 * <AppHeader :hasSearch="true">
 *   <template #title>Tableau de bord</template>
 *   <template #description>Bienvenue sur votre espace</template>
 *   <template #user_name>Jean Dupont</template>
 * </AppHeader>
 */

const props = defineProps({
  /**
   * Affiche ou masque la barre de recherche
   */
  hasSearch: {
    type: Boolean,
    required: true
  }
})
</script>

<template>
  <header class="w-full flex items-center justify-between p-4 bg-white border-b sticky top-0 left-0 z-10">
    <div class="flex flex-col items-start gap-2">
      <h2 v-if="$slots.title" class="font-bold text-[22px] my-1 tracking-tight">
        <!-- @slot Titre principal de la page -->
        <slot name="title" />
      </h2>

      <p v-if="$slots.description">
        <!-- @slot Description ou sous-titre de la page -->
        <slot name="description" />
      </p>
    </div>

    <div v-if="props.hasSearch" class="flex-1 flex justify-center">
      <div class="relative w-full max-w-md">
        <input class="w-full bg-transparent placeholder:text-gray-primary-text text-gray-primary-text text-sm border border-gray-primary-text rounded-md pl-3 pr-28 py-2 transition duration-300 ease focus:outline-none focus:border-gray-secondary-text hover:border-gray-primary-text shadow-sm focus:shadow" placeholder="Saisissez votre recherche..."/>
        <button class="absolute top-1 right-1 flex items-center rounded bg-gray-primary-text py-1 px-2.5 text-sm text-white shadow-sm transition-all hover:bg-blue-primary" type="button">Rechercher</button>
      </div>
    </div>

    <div class="flex items-center gap-3">
      <!-- @slot Nom de l'utilisateur connecté -->
      <h2 class="text-md font-medium"><slot name="user_name">Utilisateur</slot></h2>
      <img class="h-11 w-11 object-contain" src="https://images.squarespace-cdn.com/content/v1/54a5505fe4b0d132f64e0e9b/1541518210666-CFZH7CU134I9ALHU7T7P/Influenz-000000-Noir_animal.png" alt="Avatar"/>
    </div>
  </header>
</template>