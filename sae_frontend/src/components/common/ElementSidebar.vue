<script setup lang="ts">
const props = defineProps({
  label: String,
  href: {
    type: String,
    default: '#',
  },
  icon: Object,
})

const isActive = defineModel<boolean>()

const onClick = (e: Event) => {
  e.preventDefault()
  isActive.value = true
}
</script>
<template>
  <RouterLink
    :to="props.href"
    class="flex mb-2 gap-3 items-center hover:bg-blue-primary px-6 py-4 transition-colors"
    active-class="bg-blue-primary text-white"
  >
    <component :is="props.icon" class="w-6 h-6"/>
    <span>{{ props.label }}</span>
  </RouterLink>
</template>
