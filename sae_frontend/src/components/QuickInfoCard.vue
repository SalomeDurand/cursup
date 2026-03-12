<script setup lang="ts">
const props = defineProps({
  title: String,
  data: [String, Number],
  icon: Object,
  info: String,
  color: String,
  link: String,
  linkText: String,
})


const colorMap: Record<string, { bg: string; text: string }> = {
  'blue': { bg: 'bg-blue-secondary', text: 'text-blue-primary' },
  'red': { bg: 'bg-red-secondary', text: 'text-red-primary' },
  'green': { bg: 'bg-green-secondary', text: 'text-green-primary' },
  'yellow': { bg: 'bg-yellow-secondary', text: 'text-yellow-primary' },
}

const getIconColors = (color: string | undefined ) => {
  if (!color) return ''
  const colors = colorMap[color]
  return `${colors.bg} ${colors.text}`
}
</script>
<template>
  <div class="m-2 p-5 bg-white w-64 rounded-lg shadow-md flex flex-col justify-center items-start gap-4 border border-gray-border">
    <p class="font-bold text-xl">{{ props.title }}</p>
    <div class="flex items-center justify-between w-full">
    <p class="font-bold text-5xl">{{ props.data }}</p>
    <div class="w-14 h-14 rounded-md flex items-center justify-center" :class="getIconColors(props.color)">
    <component :is="props.icon" class="w-9 h-9 rounded-md"/>
    </div>
    </div>
    <p class="text-base">{{ props.info }}</p>
    <!-- NOSONAR -->
    <a :href="props.link" class="inline-block text-sm text-blue-primary hover:underline">
      {{ props.linkText }}
    </a>
  </div>
</template>
