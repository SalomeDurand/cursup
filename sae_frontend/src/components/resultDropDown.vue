<script setup lang="ts">
import { ref, computed } from 'vue'
import ChevronRight from '~icons/material-symbols/chevron-right'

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

const getNoteColor = (note: number): string => {
  if (note < 10) return 'text-red-primary'
  if (note === 10) return 'text-orange-primary'
  return 'text-green-primary'
}

const noteColor = computed(() => getNoteColor(props.note))

</script>

<template>
  <div class="w-full">
    <button
      @click="toggleAccordion"
      class="w-full flex items-center justify-between px-4 py-3 bg-gray-light-bg hover:bg-blue-secondary text-left rounded-md"
    >
      <span class="text-sm text-gray-secondary-text">{{ props.label }}</span>
      <div class="flex items-center gap-3">
        <span class="text-sm font-medium" :class="noteColor">{{ props.note }}/20</span>
        <ChevronRight class="w-4 h-4 text-gray-primary-text transition-transform" :class="{ 'rotate-90': isOpen }" />
      </div>
    </button>

    <div v-if="isOpen" class="mt-2 pl-4 flex flex-wrap gap-4">
      <slot></slot>
    </div>
  </div>
</template>