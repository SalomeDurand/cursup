<script setup lang="ts">

import QuickInfoCard from "@/components/QuickInfoCard.vue";
import Person from '~icons/material-symbols/person';
import Signal from '~icons/material-symbols/signal-cellular-4-bar-rounded';
import Download from '~icons/material-symbols/download';
import Tickets from '~icons/material-symbols/sticky-note-2-rounded';
import Check from '~icons/material-symbols/check-rounded'
import Warning from '~icons/material-symbols/warning'
import ActivityInfo from "@/components/admin/ActivityInfo.vue";
const RecentActivity = [
    { title: "Mise à jour x", desc: "Données synchronisées", icon: Check },
    { title: "Export réussi", desc: "Fichier prêt", icon: Check }
];
const RecentIssue = [
    { title: "Erreur d'import", desc: "Ligne 42 corrompue", icon: Warning },
    { title: "Format invalide", desc: "Le PDF est illisible", icon: Warning }
];

</script>

<template>
  <div class="grid grid-cols-4 gap-4 p-4">

    <QuickInfoCard title="Nombre d'utilisateur" info="4000" :icon="Person" />
    <QuickInfoCard title="Session active" info="98" :icon="Signal" />
    <QuickInfoCard title="Nombre d’imports" info="67" :icon="Download" />
    <QuickInfoCard title="Nombre de tickets" info="4000" :icon="Tickets" />

    <div class="col-span-2 p-5 bg-white rounded-lg shadow-md flex flex-col justify-center items-start gap-4 border border-gray-border">
      <h1 class="font-bold">Activités récentes</h1>
      <div class="w-full" v-for="activity in RecentActivity" :key="activity.title">
        <ActivityInfo :title="activity.title" :description="activity.desc" :icon="activity.icon" />
      </div>
    </div>

    <div class="col-span-2 p-5 bg-white rounded-lg shadow-md flex flex-col justify-center items-start gap-4 border border-gray-border">
      <h1 class="font-bold">Erreurs</h1>
      <div class="w-full" v-for="issue in RecentIssue" :key="issue.title">
        <ActivityInfo :title="issue.title" :description="issue.desc" :icon="issue.icon" />
      </div>
    </div>

  </div>
</template>

<style scoped>

</style>
