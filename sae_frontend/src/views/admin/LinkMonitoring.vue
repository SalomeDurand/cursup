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


function handleImport(sectionTitle: string, event: any) {
  const file = event.target.files[0];
  const fileName = file ? file.name : "fichier_inconnu.csv";

  const currentUser = userStore.user?.name || userStore.user?.username || "Admin";

  RecentActivity.value.unshift({
    title: `Import : ${sectionTitle}`,
    desc: `Par ${currentUser} (${fileName})`,
    icon: Check,
    color: "text-green-primary",
    bg: "bg-green-light"
  });
}
</script>

<template>
  <div>
    <h1 class="font-bold text-xl p-6">Importation du temps de suivi des temps de travail</h1>
    <ImportData @change="(e) => handleImport('Suivi temps de travail', e)" format="CSV, XLSX (max. 10Mo)"></ImportData>
  </div>
  <div>
    <h1 class="font-bold text-xl p-6">Intégration des stages et alternances avec suivi par tuteur</h1>
    <ImportData @change="(e) => handleImport('Stages & Alternances', e)" format="CSV, XLSX (max. 10Mo)"></ImportData>
  </div>
  <div>
    <h1 class="font-bold text-xl p-6">Importation des projets réalisés</h1>
    <ImportData @change="(e) => handleImport('Projets réalisés', e)" format="CSV, XLSX (max. 10Mo)"></ImportData>
  </div>

  <h1 class="font-bold text-xl p-6">Import récents</h1>

  <div
    class="m-2 w-full p-5 bg-white rounded-lg shadow-md flex flex-col justify-center items-start gap-4 border border-gray-border">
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

<style scoped>
</style>
