<script setup lang="ts">
const props = defineProps({
  open: Boolean,
})

const emit = defineEmits(['close'])
</script>

<template>
  <div v-if="props.open" class="fixed inset-0 bg-black/40 z-20 md:hidden" @click="emit('close')" />

  <nav
    class="fixed z-30 flex flex-col bg-blue-dark text-white
         transition-transform duration-300 ease-in-out

         w-full top-0 left-0 right-0
         md:inset-y-0 md:left-0 md:w-80 md:right-auto"
    :class="props.open
    ? 'translate-y-0 md:translate-x-0'
    : '-translate-y-full md:-translate-x-full md:translate-y-0'"
  >
    <div class="flex items-center justify-between px-4 my-4">
      <img
        src="../../assets/logo_wite.png"
        alt="Logo"
        class="w-24 h-24 object-contain mx-auto"
      />
      <button
        class="md:hidden p-2 rounded-md text-white/70 hover:text-white hover:bg-white/10 transition-colors"
        @click="emit('close')"
        aria-label="Fermer le menu"
      >
        <span class="block w-5 h-0.5 bg-current rotate-45 translate-y-0.5" />
        <span class="block w-5 h-0.5 bg-current -rotate-45" />
      </button>
    </div>
    <div>
      <slot name="content" />
    </div>
  </nav>
</template>
