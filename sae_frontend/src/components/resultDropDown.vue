<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps({
  label: {
    type: String,
    required: true
  },
  note: {
    type: Number,
    required: true
  },
  noteColor: {
    type: String,
    default: 'text-gray-primary-text'
  }
})

const isOpen = ref(false)

const toggleAccordion = () => {
  isOpen.value = !isOpen.value
}
</script>

<template>
  <div class="w-full">
    <button
      @click="toggleAccordion"
      class="w-full flex items-center justify-between px-4 py-3 bg-gray-light-bg hover:bg-gray-primary-text text-left rounded-md"
    >
      <span class="text-sm text-gray-secondary-text">{{ props.label }}</span>
      <div class="flex items-center gap-3">
        <span class="text-sm font-medium" :class="props.noteColor">{{ props.note }}/20</span>
        <span class="text-gray-primary-text transition-transform" :class="{ 'rotate-180': isOpen }">▼</span>
      </div>
    </button>

    <div v-if="isOpen" class="mt-2 pl-4 space-y-2">
      <slot></slot>
    </div>
  </div>
</template>