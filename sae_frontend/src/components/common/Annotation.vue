<script setup>
const props = defineProps({
  type:  String,
  label: String,
});
</script>

<template>
  <div v-if="props.type === 'positive'" class="border-l-4 p-4 mb-4 flex items-center bg-green-light border-green-primary">
    <p class="text-green-primary font-medium">
      {{ props.label }}
    </p>
  </div>


  <div v-if="props.type === 'warning'" class="border-l-4 p-4 mb-4 flex items-center bg-orange-light border-orange-primary">
    <p class="text-orange-primary font-medium">
      {{ props.label }}
    </p>
  </div>
</template>
