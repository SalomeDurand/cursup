<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps({
  label: {
    type: String,
    required: true
  },
  note: {
    type: Number,
    required: true
  }
})

const getNoteColor = (note: number): string => {
  if (note < 10) return 'text-red-primary'
  if (note === 10) return 'text-orange-primary'
  return 'text-green-primary'
}

const noteColor = computed(() => getNoteColor(props.note))

</script>

<template>
  <div class="flex-col inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-gray-primary-text bg-white text-sm">
    <span class="text-gray-secondary-text text-xs">{{ props.label }}</span>
    <span class="font-medium text-xl" :class="noteColor">{{ props.note }}/20</span>
  </div>
</template>