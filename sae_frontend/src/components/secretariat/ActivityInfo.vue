<script setup lang="ts">
const props = defineProps<{
  title: string
  description: string
  icon: unknown
  iconClass?: string
  bgClass?: string
}>()
</script>

<template>
  <div class="flex items-center gap-4 p-4 bg-white rounded-[24px]">
    <div
      :class="[
        'flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center',
        props.bgClass ? props.bgClass : 'bg-gray-100'
      ]"
    >
      <component :is="props.icon" :class="['w-7 h-7', props.iconClass]"/>
    </div>

    <div class="flex flex-col">
      <h3 class="text-[14px] font-bold leading-tight">{{ props.title }}</h3>
      <p class="text-[13px] text-gray-primary-text mt-0.5">{{ props.description }}</p>
    </div>
  </div>
</template>
