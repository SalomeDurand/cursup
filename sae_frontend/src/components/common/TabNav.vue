<script setup lang="ts">
/**
 * TabLink Component
 * A styled link component designed for tab or menu navigation,
 * utilizing two-way binding to synchronize its active state.
 */
defineOptions({
  name: 'TabLink',
})

interface Props {
  /** The text displayed inside the tab */
  label: string
  /** The target URL or anchor for accessibility */
  href?: string
}

const props = withDefaults(defineProps<Props>(), {
  href: '#',
})

// Two-way binding for the active state
const isActive = defineModel<boolean>({ default: false })

const onClick = (e: Event) => {
  e.preventDefault()
  isActive.value = true
}
</script>

<template>
  <a
    class="inline-flex border-b-2 px-1 pt-3.5 pb-1 text-base font-medium transition-colors"
    :class="
      isActive
        ? 'border-blue-primary text-blue-primary'
        : 'border-transparent text-gray-secondary-text hover:border-blue-primary hover:text-blue-primary'
    "
    :href="props.href"
    @click="onClick"
  >
    {{ props.label }}
  </a>
</template>
