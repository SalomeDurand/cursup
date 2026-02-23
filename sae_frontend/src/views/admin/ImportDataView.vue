<script setup lang="ts">
import {ref, watch, markRaw, type Component} from 'vue';
import ImportData from "@/components/admin/ImportData.vue";
import ActivityInfo from "@/components/admin/ActivityInfo.vue";
import Check from '~icons/material-symbols/check-rounded'
import Warning from '~icons/material-symbols/warning'


interface Activity {
  title: string;
  desc: string;
  icon: Component;
  iconName: string;
  color: string;
  bg: string;
}
const iconMap: Record<string, Component> = {
  'check': Check,
  'warning': Warning
};

const savedData = localStorage.getItem('recent_activity_multi');
const initialData = savedData ? JSON.parse(savedData).map((item: Activity) => ({
  ...item,
  icon: iconMap[item.iconName] || Check
})) : [
  {title: "Mise à jour x", desc: "Données synchronisées", icon: Check, iconName: 'check', color: "text-green-primary", bg: "bg-green-light"},
  {title: "Export réussi", desc: "Fichier prêt", icon: Check, iconName: 'check', color: "text-green-primary", bg: "bg-green-light"},
  {title: "Export non réussi", desc: "Fichier au format incorrect", icon: Warning, iconName: 'warning', color: "text-orange-primary", bg: "bg-orange-light"},
];

const RecentActivity = ref(initialData);

watch(RecentActivity, (newVal) => {
  const dataToSave = newVal.map((item: Activity)=> {
    const { ...rest } = item;
    return rest;
  });
  localStorage.setItem('recent_activity_multi', JSON.stringify(dataToSave));
}, { deep: true });

function handleImport(sectionTitle: string, event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  const fileName = file ? file.name : "fichier_inconnu.csv";
  const currentUser = "Admin";

  RecentActivity.value.unshift({
    title: `Import : ${sectionTitle}`,
    desc: `Par ${currentUser} (${fileName})`,
    icon: markRaw(Check), // markRaw avoids unnecessary calculations on the component
    iconName: 'check',
    color: "text-green-primary",
    bg: "bg-green-light"
  });
}
</script>
<template>
  <h1 class="font-bold text-xl p-6">Importation des données</h1>
  <ImportData @change="(e:Event) => handleImport('Importation fichier',e)" format="CSV, XLSX (max. 10Mo)"></ImportData>

  <h1 class="font-bold text-xl p-6">Import récents</h1>
  <div
    class="m-2 w-full p-5 bg-white rounded-lg flex flex-col justify-center items-start gap-4 border border-gray-border">
    <div v-for="(activity, index) in RecentActivity" :key="index">
      <ActivityInfo
        :title="activity.title"
        :description="activity.desc"
        :icon="activity.icon"
        :icon-class="activity.color"
        :bg-class="activity.bg"
      />
    </div>
  </div>
</template>
