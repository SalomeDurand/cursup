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
  <a
    class="flex mb-2 gap-3 items-center hover:bg-blue-primary px-6 py-4"
    :class="{ 'bg-blue-primary': isActive }"
    :href="props.href"
    @click="onClick"
  >
    <component :is="props.icon" class="w-6 h-6"/>
    {{ props.label }}
  </a>
</template>
