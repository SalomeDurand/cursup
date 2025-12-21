<script setup lang="ts">

</script>
<template>
  <div class="flex items-center justify-center p-4">
    <div class="w-full max-w-xl border-2 border-dashed border-gray-300 rounded-xl p-10 flex flex-col items-center bg-white">

      <div class="mb-5 text-black">
        <svg width="60" height="50" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M10 4H4C2.89543 4 2 4.89543 2 6V18C2 19.1046 2.89543 20 4 20H20C21.1046 20 22 19.1046 22 18V8C22 6.89543 21.1046 6 20 6H12L10 4Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="18" cy="16" r="4" fill="white" />
          <path d="M18 14V18M16 16L18 18L20 16" stroke="black" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>

      <p class="text-gray-600 text-sm md:text-base font-medium text-center mb-6">
        Importation des données à partir d'un fichier ou par glisser-déposer
      </p>

      <input
        type="file"
        ref="fileInput"
        class="hidden"
      />

      <button
        class="divide-blue-800 text-white px-8 py-2.5 rounded-lg text-sm font-medium transition-colors"
      >
        Choisir un fichier
      </button>

    </div>
  </div>
</template>
