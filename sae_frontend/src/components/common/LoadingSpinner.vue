<script setup lang="ts">
import {computed} from 'vue'

const props = defineProps({
  /** size: 'sm' | 'md' | 'lg' */
  size: {type: String as () => 'sm' | 'md' | 'lg', default: 'md'},
  /** color: 'blue' | 'white' | 'gray' */
  color: {type: String, default: 'blue'},
})

const sizeClass = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'w-4 h-4 border-2'
    case 'lg':
      return 'w-8 h-8 border-4'
    default:
      return 'w-6 h-6 border-2'
  }
})

const colorClass = computed(() => {
  switch (props.color) {
    case 'white':
      return 'border-gray-200 border-t-white'
    case 'gray':
      return 'border-gray-200 border-t-gray-500'
    default:
      return 'border-gray-300 border-t-blue-500'
  }
})
</script>

<template>
  <div role="status" class="flex items-center justify-center">
		<span
      :class="['animate-spin inline-block rounded-full', sizeClass, colorClass]"
      aria-hidden="true"></span>
    <span class="sr-only">Chargement...</span>
  </div>
</template>
