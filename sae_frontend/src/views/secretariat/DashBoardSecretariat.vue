<script setup lang="ts">

import Person from '~icons/material-symbols/person';
import Hourglass from '~icons/material-symbols/hourglass-empty-rounded';
import Download from '~icons/material-symbols/download';
import Tickets from '~icons/material-symbols/sticky-note-2-rounded';
import QuickInfoCard from "@/components/QuickInfoCard.vue";
</script>

<template>
  <div class="grid grid-cols-4 gap-4 p-4">

    <QuickInfoCard title="Étudiants actifs" data="999" :icon="Person" />
    <QuickInfoCard title="Étudiant en cours d’inscription" data="98" :icon="Hourglass" />
    <QuickInfoCard title="Taux de réussite" info="+1 % par rapport à l’année précédente" data="89%" :icon="Download" />
    <QuickInfoCard title="Insertion pro" info="+1 % par rapport à l’année précédente" data="67%" :icon="Tickets" />

    <div class="col-span-4 p-5 bg-white rounded-lg shadow-md flex flex-col justify-center items-start gap-4 border border-gray-border">
      <h1 class="font-bold">sqddqd</h1>

    </div>
  </div>
</template>
