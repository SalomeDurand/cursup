<script setup lang="ts">
import {ref, onMounted, watch, computed, type Component} from 'vue';
import QuickInfoCard from "@/components/QuickInfoCard.vue";
import Person from '~icons/material-symbols/person';
import Signal from '~icons/material-symbols/signal-cellular-4-bar-rounded';
import Download from '~icons/material-symbols/download';
import Tickets from '~icons/material-symbols/sticky-note-2-rounded';
import Check from '~icons/material-symbols/check-rounded'
import Warning from '~icons/material-symbols/warning'
import ActivityInfo from "@/components/admin/ActivityInfo.vue";

const iconMap: Record<string, Component> = {
  'check': Check,
  'warning': Warning
};

interface Activity {
  title: string;
  desc: string;
  icon: Component;
  iconName: string;
  color: string;
  bg: string;
}
const savedData = localStorage.getItem('recent_activity_multi');

const allActivities = ref(savedData ? JSON.parse(savedData).map((item: Activity) => ({
  ...item,
  icon: iconMap[item.iconName] || Check
})) : [
  {title: "Mise à jour x", desc: "Données synchronisées", icon: Check, iconName: 'check', color: "text-green-primary", bg: "bg-green-light"},
  {title: "Export réussi", desc: "Fichier prêt", icon: Check, iconName: 'check', color: "text-green-primary", bg: "bg-green-light"},
  {title: "Format invalide", desc: "Le PDF est illisible", icon: Warning, iconName: 'warning', color: "text-orange-primary", bg: "bg-orange-light"}
]);

const validActivities = computed(() =>
  allActivities.value.filter((a : Activity) => a.color.includes('green'))
);

const errorActivities = computed(() =>
  allActivities.value.filter((a : Activity) => a.color.includes('orange'))
);

watch(allActivities, (newVal) => {
  const cleanData = newVal.map(({  ...rest }) => rest);
  localStorage.setItem('recent_activity_multi', JSON.stringify(cleanData));
}, { deep: true });

onMounted(() => {
  window.addEventListener('storage', () => {
    const data = localStorage.getItem('recent_activity_multi');
    if (data) {
      allActivities.value = JSON.parse(data).map((item: Activity) => ({
        ...item,
        icon: iconMap[item.iconName] || Check
      }));
    }
  });
});
</script>

<template>
  <div class="grid grid-cols-4 p-2">
    <QuickInfoCard title="Nombre d'utilisateurs" data="4000" :icon="Person" color="blue"/>
    <QuickInfoCard title="Session active" data="98" :icon="Signal" color="green"/>
    <QuickInfoCard title="Nombre d’imports" data="67" :icon="Download" color="yellow"/>
    <QuickInfoCard title="Nombre de tickets" data="4 000" :icon="Tickets" color="red"/>

    <div class="col-span-2 m-2 p-5 bg-white rounded-lg shadow-md flex flex-col justify-start items-start gap-4 border border-gray-border min-h-[300px]">
      <div class="flex justify-between w-full items-center">
        <h1 class="font-bold text-xl text-green-primary">Activités récentes</h1>
      </div>

      <div class="w-full space-y-1">
        <div v-for="(activity, index) in validActivities" :key="'valid-'+index">
          <ActivityInfo
            :title="activity.title"
            :description="activity.desc"
            :icon="activity.icon"
            :icon-class="activity.color"
            :bg-class="activity.bg"
          />
        </div>
        <p v-if="validActivities.length === 0" class="text-sm text-gray-primary-text italic">Aucune activité récente.</p>
      </div>
    </div>

    <div class="col-span-2 m-2 p-5 bg-white rounded-lg shadow-md flex flex-col justify-start items-start gap-4 border border-gray-border min-h-[300px]">
      <h1 class="font-bold text-xl text-orange-primary">Erreurs & Alertes</h1>

      <div class="w-full space-y-1">
        <div v-for="(issue, index) in errorActivities" :key="'error-'+index">
          <ActivityInfo
            :title="issue.title"
            :description="issue.desc"
            :icon="issue.icon"
            :icon-class="issue.color"
            :bg-class="issue.bg"
          />
        </div>
        <p v-if="errorActivities.length === 0" class="text-sm text-gray-400 italic">Aucune erreur détectée.</p>
      </div>
    </div>
  </div>
</template>
