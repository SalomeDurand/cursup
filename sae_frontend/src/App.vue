<script setup>
import Annotation from './components/common/Annotation.vue';
</script>

<template>
  <div class="p-8 bg-gray-light-bg min-h-screen">
    <Annotation
      type="warning"
      label="Attention : trop de bruit"
    />

    <Annotation
      type="positive"
      label="Bravo, amélioration notable en cours"
    />


  </div>
</template>
