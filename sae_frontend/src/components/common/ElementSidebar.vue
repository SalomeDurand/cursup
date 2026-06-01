<script setup lang="ts">
/**
 * Sidebar navigation link with active state highlight based on the current route.
 */
defineOptions({
  name: 'ElementSidebar',
})
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const props = defineProps({
  /**
   * Label displayed next to the icon.
   */
  label: String,
  /**
   * Target route path.
   * @default #
   */
  href: {
    type: String,
    default: '#',
  },
  /**
   * Iconify icon component displayed before the label.
   */
  icon: Object,
})

const route = useRoute()
const router = useRouter()

const isActive = computed(() => route.path === props.href)

const onClick = (e: Event) => {
  e.preventDefault()
  router.push(props.href)
}
</script>

<template>
  <router-link
    :to="props.href"
    class="flex mb-2 gap-3 items-center px-6 py-4 transition-colors duration-150"
    :class="isActive ? 'bg-blue-primary text-white' : 'hover:bg-blue-primary hover:text-white'"
    @click="onClick"
  >
    <component :is="props.icon" class="w-6 h-6 shrink-0" />
    {{ props.label }}
  </router-link>
</template>
