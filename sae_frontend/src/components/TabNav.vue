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
  <a
    class="inline-flex border-b-2 border-transparent px-1 py-3.5 text-sm text-gray-primary-text hover:border-gray-primary-text hover:text-gray-secondary-text"
    :class="{ 'border-gray-primary-text text-gray-primary-text': isActive }"
    :href="props.href"
    @click="onClick"
  >
    {{ props.label }}
  </a>
</template>