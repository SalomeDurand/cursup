<script setup lang="ts"></script>

<template>
  <header class="w-full flex items-center justify-between p-4 bg-white border-b sticky top-0 left-0">
    <div class="flex items-center">
      <h1 class="text-3xl font-bold"><slot name="title">Curs'Up</slot></h1>
    </div>

    <div class="flex-1 flex justify-center">
      <div class="relative w-full max-w-md">
        <input class="w-full bg-transparent placeholder:text-[rgb(var(--color-gray-primary-text))] text-[rgb(var(--color-gray-primary-text)] text-sm border border-[rgb(var(--color-gray-primary-text))] rounded-md pl-3 pr-28 py-2 transition duration-300 ease focus:outline-none focus:border-[rgb(var(--color-gray-secondary-text))] hover:border-[rgb(var(--color-gray-primary-text))] shadow-sm focus:shadow" placeholder="Saisissez votre rechercher..."/>
        <button class="absolute top-1 right-1 flex items-center rounded bg-[rgb(var(--color-gray-primary-text))] py-1 px-2.5 text-sm text-white shadow-sm transition-all hover:bg-[rgb(var(--color-blue-primary))]" type="button">Rechercher</button>
      </div>
    </div>

    <div class="flex items-center gap-3">
      <h2 class="text-md font-medium"><slot name="user_name">Utilisateur</slot></h2>
      <img class="h-11 w-11 object-contain" src="https://images.squarespace-cdn.com/content/v1/54a5505fe4b0d132f64e0e9b/1541518210666-CFZH7CU134I9ALHU7T7P/Influenz-000000-Noir_animal.png"/>
    </div>
  </header>
</template>