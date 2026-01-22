<script setup lang="ts">
import Error from '~icons/material-symbols/error-outline-rounded'
import {useRouter} from "vue-router";

const router = useRouter();

const goBack = () => {
  router.back();
};
</script>
<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center p-6">
    <div class="max-w-4xl w-full bg-white rounded-2xl overflow-hidden flex flex-col md:flex-row items-center">

      <div class="w-full md:w-1/2 bg-red-secondary p-12 flex justify-center items-center">
        <div class="relative">
          <div class="bg-red-primary w-48 h-48 md:w-64 md:h-64 rounded-[30%] rotate-45 flex items-center justify-center shadow-inner">
            <Error class="text-white -rotate-45 w-24 h-24 md:w-32 md:h-32"/>
          </div>
        </div>
      </div>

      <div class="w-full md:w-1/2 p-8 md:p-16 text-center">
        <h2 class="text-4xl md:text-5xl font-black tracking-tight uppercase mb-2">
          Ressource introuvable
        </h2>

        <div class="text-7xl md:text-9xl font-extrabold text-red-primary leading-none mb-6">
          404
        </div>

        <p class="text-lg mb-8 font-medium">
          Désolé, mais vous n'avez pas les autorisations nécessaires pour accéder à cette page ou à cette ressource.
        </p>

        <button
          @click="goBack"
          class="inline-block bg-red-secondary hover:bg-red-primary text-white font-bold py-4 px-8 rounded-lg transition-colors duration-200 shadow-lg uppercase tracking-wide text-sm"
        >
          Retour à la page précédente
        </button>
      </div>

    </div>
  </div>
</template>


