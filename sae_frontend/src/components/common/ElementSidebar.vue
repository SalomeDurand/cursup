<script setup lang="ts">
import { useRouter } from 'vue-router'

const props = defineProps({
  label: String,
  href: {
    type: String,
    default: '#',
  },
  icon: Object,
})

const isActive = defineModel<boolean>()
const router = useRouter()

const onClick = (e: Event) => {
  e.preventDefault()
  isActive.value = true
  router.push(props.href)
}
</script>
<template>
  <router-link
    :to="props.href"
    class="flex mb-2 gap-3 items-center hover:bg-blue-primary px-6 py-4"
    :class="{ 'bg-blue-primary': isActive }"
    @click="onClick"
  >
    <component :is="props.icon" class="w-6 h-6"/>
    {{ props.label }}
  </router-link>
</template>
