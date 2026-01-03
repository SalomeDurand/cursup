<script setup lang="ts">
import Alerts from '~icons/material-symbols/warning-rounded'
import Edit from '~icons/material-symbols/edit-document-outline'
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import StudentCard from '@/components/student/StudentCard.vue'
</script>

<template>
  <div class="max-w-6xl mx-auto p-6">
    <div class="flex gap-4 overflow-x-auto">
      <QuickInfoCard class="w-full" title="Étudiants en difficulté pour toutes les cohortes suivies" data="4" :icon="Alerts" info="" color="red" />
      <QuickInfoCard class="w-full" title="Annotations" data="5" :icon="Edit" info="" color="yellow" />
    </div>

    <div
      class="m-2 flex-1 bg-white rounded-lg shadow-md flex flex-col items-start gap-3 border border-gray-border p-5 overflow-auto"
    >
      <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Étudiants en difficulté</h2>
      <div v-for="i in 3" :key="i" class="flex flex-col justify-center items-start w-full pr-7">
        <studentCard variant="banner" :inDifficulty="true"/>
      </div>
    </div>
  </div>
</template>
