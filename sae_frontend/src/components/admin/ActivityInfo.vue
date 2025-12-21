<script setup lang="ts">
import Check from '~icons/material-symbols/check-rounded'
import Warning from '~icons/material-symbols/warning'
const props = defineProps({
  title: String,
  description: String,
  icon: Object
})
</script>

<template>
  <div class="flex items-center gap-4 p-4 bg-white rounded-xl transition-colors hover:bg-gray-50">

    <div v-if="props.icon == Check" class="flex-shrink-0 w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
      <component :is="props.icon" class="w-8 h-8" />
    </div>

    <div v-if="props.icon == Warning" class="flex-shrink-0 w-12 h-12 rounded-full bg-yellow-400 flex items-center justify-center text-yellow-600">
      <component :is="props.icon" class="w-8 h-8" />
    </div>

    <div class="flex flex-col">
      <h3 class="text-xl font-bold">
        {{ props.title }}
      </h3>
      <p class="text-base">
        {{ props.description }}
      </p>
    </div>

  </div>
</template>

