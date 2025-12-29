<script setup lang="ts">
import Person from '~icons/material-symbols/person';
import Hourglass from '~icons/material-symbols/hourglass-empty-rounded';
import Download from '~icons/material-symbols/download';
import Tickets from '~icons/material-symbols/sticky-note-2-rounded';
import QuickInfoCard from "@/components/QuickInfoCard.vue";
</script>

<template>
  <div class="grid grid-cols-4 gap-4 p-4">
    <QuickInfoCard title="Étudiants actifs" data="999" :icon="Person" color="blue"/>
    <QuickInfoCard title="Étudiant en cours d’inscription" data="98" :icon="Hourglass" color="yellow"/>
    <QuickInfoCard title="Taux de réussite" info="+1 % par rapport à l’année précédente" data="89%" :icon="Download" color="green"/>
    <QuickInfoCard title="Insertion pro" info="+1 % par rapport à l’année précédente" data="67%" :icon="Tickets" color="green"/>
    <div
      class="col-span-4 p-5 bg-white rounded-lg flex flex-col justify-center items-start gap-4 border border-gray-border">
      <h1 class="font-bold">Suivi étudiant global</h1>
    </div>
  </div>
</template>
