<script setup lang="ts">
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
</script>

<template>
  <div class="flex-col inline-flex items-center gap-2 px-4 py-2 rounded-md border border-gray-primary-text bg-white text-sm">
    <span class="text-gray-secondary-text">{{ props.label }}</span>
    <span class="font-medium text-gray-primary-text">{{ props.note }}/20</span>
  </div>
</template>