<script setup lang="ts">
import { ref } from 'vue'
import FileIcon from '~icons/material-symbols/file-save-outline-sharp'

const props = defineProps({
  format: String,
});
const fileInput = ref<HTMLInputElement | null>(null)

const triggerFileInput = () => {
  fileInput.value?.click()
}
</script>

<template>
  <div class="flex items-center justify-center p-6">
    <div
      @click="triggerFileInput"
      class="group w-full max-w-xl cursor-pointer border-2 border-dashed border-gray-border rounded-2xl p-12
             flex flex-col items-center bg-white
             hover:border-blue-primary hover:bg-blue-50/50"
    >
      <div class="mb-6 p-4 bg-white rounded-full group-hover:text-blue-primary group-hover:bg-blue-100 transition-colors">
        <FileIcon class="h-12 w-12 stroke-1"/>
      </div>

      <div class="text-center mb-8">
        <p class="text-lg font-semibold mb-1">
          Importez vos données
        </p>
        <p class="text-sm text-gray-500">
          Glissez-déposez votre fichier ici, ou <span class="text-blue-primary font-medium">parcourez vos dossiers</span>
        </p>
      </div>

      <input
        type="file"
        ref="fileInput"
        class="hidden"
      />

      <button
        class="bg-blue-primary hover:bg-blue-700 text-white px-8 py-2.5 rounded-full text-sm font-medium
               shadow-sm transition-all active:scale-95"
      >
        Choisir un fichier
      </button>

      <p class="mt-4 text-xs text-gray-400">
        Formats acceptés : {{ props.format }}
      </p>
    </div>
  </div>
</template>
