<script setup lang="ts">
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import GroupStudent from '~icons/material-symbols/groups'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'
import Edit from '~icons/material-symbols/edit-document-outline'
import StudentCard from '@/components/student/StudentCard.vue'
</script>

<template>
  <div class="flex flex-col h-full bg-gray-100 p-4 gap-4">
    <div class="flex gap-4 overflow-x-auto">
      <QuickInfoCard title="Étudiants suivis" data="65" :icon="GroupStudent" info="" color="blue" />
      <QuickInfoCard title="Étudiants en difficulté" data="5" :icon="Alerts" info="" color="red" />
      <QuickInfoCard title="Taux de réussite" data="89 %" :icon="Stats" info="" color="green" />
      <QuickInfoCard title="Annotations" data="4" :icon="Edit" info="" color="yellow" />
    </div>

    <div
      class="flex-1 bg-white rounded-lg shadow-md flex flex-col items-start gap-3 border border-gray-border p-5 overflow-auto"
    >
      <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Mes étudiants</h2>
      <div v-for="i in 3" :key="i" class="flex flex-col justify-center items-start w-full pr-7">
        <studentCard variant="banner"/>
      </div>
    </div>
  </div>
</template>
