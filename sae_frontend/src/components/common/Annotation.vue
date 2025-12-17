<script setup>
const props = defineProps({
  type:  String,
  label: String,
});
</script>

<template>
  <div v-if="props.type === 'positive'" class="border-l-4 p-4 mb-4 flex items-center bg-green-50 border-green-600">
    <p class="text-green-700">
      {{ props.label }}
    </p>
  </div>

  <div v-if="props.type === 'warning'" class="border-l-4 p-4 mb-4 flex items-center bg-amber-50 border-amber-500">
    <p class="text-amber-700">
      {{ props.label }}
    </p>
  </div>
</template>
