<script setup lang="ts">
const props = defineProps({
  label: String,
  href: {
    type: String,
    default: '#',
  }
})

const isActive = defineModel<boolean>()

const onClick = (e: Event) => {
  e.preventDefault()
  isActive.value = true
}
</script>
<template>
  <!-- NOSONAR -->
  <a
    class="inline-flex border-b-2 px-1 pt-3.5 pb-1 text-base font-medium transition-colors"
    :class="isActive
      ? 'border-blue-primary text-blue-primary'
      : 'border-transparent text-gray-secondary-text hover:border-blue-primary hover:text-blue-primary'"
    :href="props.href"
    @click="onClick"
  >
    {{ props.label }}
  </a>
</template>
