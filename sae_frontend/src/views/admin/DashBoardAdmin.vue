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
  {title: "Mise à jour x", desc: "Données synchronisées", icon: Check, color: "text-green-primary", bg: "bg-green-light"},
  {title: "Export réussi", desc: "Fichier prêt", icon: Check, color: "text-green-primary", bg: "bg-green-light"}
];
const RecentIssue = [
  {title: "Erreur d'import", desc: "Ligne 42 corrompue", icon: Warning, color: "text-orange-primary", bg: "bg-orange-light"},
  {title: "Format invalide", desc: "Le PDF est illisible", icon: Warning, color: "text-orange-primary", bg: "bg-orange-light"}
];

</script>

<template>
  <div class="grid grid-cols-4 p-2">

    <QuickInfoCard title="Nombre d'utilisateurs" data="4000" :icon="Person" color="blue"/>
    <QuickInfoCard title="Session active" data="98" :icon="Signal" color="green"/>
    <QuickInfoCard title="Nombre d’imports" data="67" :icon="Download" color="yellow"/>
    <QuickInfoCard title="Nombre de tickets" data="4 000" :icon="Tickets" color="red"/>

    <div
      class="col-span-2 m-2 p-5 bg-white rounded-lg shadow-md flex flex-col justify-center items-start gap-4 border border-gray-border">
      <h1 class="font-bold text-xl ">Activités récentes</h1>
      <div class="w-full" v-for="activity in RecentActivity" :key="activity.title">
        <ActivityInfo
          :title="activity.title"
          :description="activity.desc"
          :icon="activity.icon"
          :icon-class="activity.color"
          :bg-class="activity.bg"
        />
      </div>
    </div>

    <div
      class="col-span-2 m-2 p-5 bg-white rounded-lg shadow-md flex flex-col justify-center items-start gap-4 border border-gray-border">
      <h1 class="font-bold text-xl">Erreurs</h1>
      <div class="w-full" v-for="issue in RecentIssue" :key="issue.title">
        <ActivityInfo
          :title="issue.title"
          :description="issue.desc"
          :icon="issue.icon"
          :icon-class="issue.color"
          :bg-class="issue.bg"
        />
      </div>
    </div>

  </div>
</template>
