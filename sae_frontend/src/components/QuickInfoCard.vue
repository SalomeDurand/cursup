<script setup lang="ts">
const props = defineProps({
  title: String,
  data: [String, Number],
  icon: Object,
  colorIcon: String,
  colorBG: String,
  info: String
})
</script>
<template>
  <div class="m-2 p-3 bg-white w-64 rounded-lg shadow-md flex flex-col justify-center items-center gap-4 border border-gray-primary-text">
    <p class="font-bold text-xl">{{ props.title }}</p>
    <div class="flex items-center">
    <p class="font-bold text-5xl">{{ props.data }}</p>
    <component :is="props.icon" class="w-9 h-9 rounded-md" :class="`bg-${props.colorIcon} ${props.colorIcon}`"/>
    </div>
    <p>{{ props.info }}</p>
  </div>
</template>
