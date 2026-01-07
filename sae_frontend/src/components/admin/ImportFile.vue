<script setup lang="ts">
const props = defineProps({
  file_type: String,
})
</script>

<template>
  <div>
    <div class="rounded-sm">
      <p>{{ props.file_type }}</p>
      <label>
        <input type="file">
        Importation des données à partir d'un fichier ou par glisser-déposer
        <button type="button"> Choisir un dossier</button>
      </label>
    </div>
  </div>
</template>

<style scoped>

</style>
