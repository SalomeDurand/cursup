<script setup lang="ts">
import Logout from '~icons/material-symbols/logout'
import { ref } from 'vue'
/**
 * App header with username, avatar and data.
 */
defineOptions({
  name: 'AppHeader',
})
const userMenuOpen = ref(false)
const emit = defineEmits<{
  (e: 'logout'): void
}>()

const toggleUserMenu = () => {
  userMenuOpen.value = !userMenuOpen.value
}

const closeUserMenu = () => {
  userMenuOpen.value = false
}

document.addEventListener('click', () => {
  userMenuOpen.value = false
})
</script>

<template>
  <header
    class="w-full flex items-center justify-between gap-2 p-4 bg-white border-b sticky top-0 left-0 z-10"
  >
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

      <button @click.stop="toggleUserMenu" class="focus:outline-none">
        <img
          class="h-11 w-11 object-contain flex-shrink-0 rounded-full cursor-pointer"
          src="https://images.squarespace-cdn.com/content/v1/54a5505fe4b0d132f64e0e9b/1541518210666-CFZH7CU134I9ALHU7T7P/Influenz-000000-Noir_asset.png"
          alt="Avatar"
        />
      </button>

      <div
        v-if="userMenuOpen"
        class="absolute right-0 top-14 w-40 bg-white border rounded-md shadow-md z-50"
      >
        <button
          class="w-full flex text-left px-2 py-2 text-sm hover:bg-gray-100"
          @click="
            () => {
              closeUserMenu()
              emit('logout')
            }
          "
        >
          <Logout class="h-5 w-5" />
          <p class="px-2">Se déconnecter</p>
        </button>
      </div>
    </div>
  </header>
</template>
