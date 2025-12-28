<script setup lang="ts">
const props = defineProps({
  type: String,
  label: String,
});
</script>

<template>
  <div
    class="border-l-4 p-4 mb-4 flex items-center"
    :class="props.type === 'positive' ? 'bg-green-light border-green-primary' : 'bg-orange-light border-orange-primary'"
  >
    <p
      class="font-medium"
      :class="props.type === 'positive' ? 'text-green-primary' : 'text-orange-primary'"
    >
      {{ props.label }}
    </p>
  </div>
</template>
