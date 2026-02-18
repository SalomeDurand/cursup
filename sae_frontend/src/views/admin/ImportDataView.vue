<script setup lang="ts">
import { ref } from 'vue';
import { useUserStore } from "@/stores/userStore";
import ImportData from "@/components/admin/ImportData.vue";
import ActivityInfo from "@/components/admin/ActivityInfo.vue";
import Check from '~icons/material-symbols/check-rounded'
import Warning from '~icons/material-symbols/warning'

const userStore = useUserStore();

const RecentActivity = ref([
  {title: "Mise à jour x", desc: "Données synchronisées", icon: Check, color: "text-green-primary", bg: "bg-green-light"},
  {title: "Export réussi", desc: "Fichier prêt", icon: Check, color: "text-green-primary", bg: "bg-green-light"},
  {title: "Export non réussi", desc: "Fichier au format incorrect", icon: Warning, color: "text-orange-primary", bg: "bg-orange-light"},
]);


function handleImport(event) {
  const file = event.target.files[0];
  const fileName = file ? file.name : "donnees_import.csv";
  const currentUser = userStore.user?.name || userStore.user?.username || "Admin";
  RecentActivity.value.unshift({
    title: "Importation des données",
    desc: `Fichier : ${fileName} par ${currentUser}`,
    icon: Check,
    color: "text-green-primary",
    bg: "bg-green-light"
  });
}
</script>

<template>
  <h1 class="font-bold text-xl p-6">Importation des données</h1>
  <ImportData @change="handleImport" format="CSV, XLSX (max. 10Mo)"></ImportData>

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
