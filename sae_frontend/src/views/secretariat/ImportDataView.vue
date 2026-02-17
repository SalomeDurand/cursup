<script setup lang="ts">
import { ref } from 'vue';
import { useUserStore } from "@/stores/userStore";
import PDF from '~icons/material-symbols/picture-as-pdf'
import Excel from '~icons/material-symbols/Description'
import Settings from '~icons/material-symbols/settings'
import Check from '~icons/material-symbols/check-circle'
import ImportData from "@/components/admin/ImportData.vue";
import ActivityInfo from "@/components/secretariat/ActivityInfo.vue";

const userStore = useUserStore();

const RecentExport = ref([
  {
    title: "Exportation des données apogée",
    desc: "22 Juin 2024 - Dupont J",
    icon: PDF,
    color: 'text-red-primary',
    bg: "bg-red-secondary"
  },
  {
    title: "Exportation des données entreprise",
    desc: "18 Juin 2024 - Dupont J",
    icon: Check,
    color: 'text-green-primary',
    bg: "bg-green-light"
  }
]);


function handleExport(format: 'PDF' | 'Excel') {
  const currentUser = userStore.user?.name || userStore.user?.username || "Admin";
  const dateStr = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  const fileName = `Export_${format}_${Date.now()}.${format === 'PDF' ? 'pdf' : 'xlsx'}`;

  const blob = new Blob(["Simulation de contenu"], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  link.click();
  window.URL.revokeObjectURL(url);

  RecentExport.value.unshift({
    title: `Exportation des données ${format.toLowerCase()}`,
    desc: `${dateStr} - ${currentUser}`,
    icon: format === 'PDF' ? PDF : Excel,
    color: format === 'PDF' ? 'text-red-primary' : 'text-green-primary',
    bg: format === 'PDF' ? 'bg-red-secondary' : 'bg-green-light'
  });
}


function handleImport(type: string, event) {
  const file = event.target.files[0];
  const fileName = file ? file.name : "fichier_inconnu.csv";
  const currentUser = userStore.user?.name || userStore.user?.username || "Admin";
  const dateStr = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

  RecentExport.value.unshift({
    title: `Importation ${type}`,
    desc: `${dateStr} - ${currentUser} (${fileName})`,
    icon: Check,
    color: 'text-green-primary',
    bg: 'bg-green-light'
  });
}
</script>

<template>
  <div class="p-6 min-h-screen space-y-8">
    <div class="grid grid-cols-2 gap-6">
      <div class="flex flex-col space-y-4">
        <h1 class="font-bold text-xl">Importation des données d'apogée</h1>
        <div class=" rounded-sm">
          <ImportData @change="(e) => handleImport('Apogée', e)" format="Fichier CSV ou XLS (Max 100mo)"/>
        </div>
      </div>

      <div class="flex flex-col space-y-4">
        <h1 class="font-bold text-xl">Importation des données entreprise</h1>
        <div class="rounded-sm">
          <ImportData @change="(e) => handleImport('Entreprise', e)" format="Fichier CSV ou XLS (Max 100mo)"/>
        </div>
      </div>
    </div>
    <h1 class="font-bold text-xl">Exportation des données</h1>

    <div class="bg-white p-8 rounded-xl border border-gray-border">

      <div class="grid grid-cols-3 gap-8 pb-10 border-gray-border">
        <div class="flex flex-col items-center text-center gap-4">
          <div class="bg-white p-4 rounded-xl">
            <PDF class="text-5xl text-red-primary"/>
          </div>
          <p class="text-sm font-medium text-gray-primary-text text-[14px]">Exportation des données<br>sous format PDF
          </p>
          <button
            @click="handleExport('PDF')"
            class="bg-red-primary hover:bg-red-900 text-white px-8 py-2 rounded-lg w-full max-w-[160px] text-[14px]">
            Exporter
          </button>
        </div>

        <div class="flex flex-col items-center text-center gap-4">
          <div class=" p-4 rounded-xl">
            <Excel class="text-5xl text-green-primary"/>
          </div>
          <p class="text-sm font-medium text-[14px]">Exportation des données<br>sous format Excel
          </p>
          <button
            @click="handleExport('Excel')"
            class="bg-green-light hover:bg-green-primary text-white px-8 py-2 rounded-lg w-full max-w-[160px] text-[14px]">
            Exporter
          </button>
        </div>

        <div class="flex flex-col items-center text-center gap-4">
          <div class="p-4 rounded-xl">
            <Settings class="text-5xl"/>
          </div>
          <p class="text-sm font-medium">Exportation des données<br>sous format Excel
          </p>
          <button
            class="bg-gray-primary-text hover:bg-gray-primary-text text-white px-8 py-2 rounded-lg w-full max-w-[160px] text-[14px]">
            Configurer
          </button>
        </div>
      </div>
    </div>
    <h2 class="font-bold text-xl mb-4">Historique d'exportation</h2>
    <div class="bg-white p-8 rounded-xl border border-gray-border">
      <div>

        <div class="flex flex-col">
          <ActivityInfo
            v-for="(item, index) in RecentExport"
            :key="index"
            :title="item.title"
            :description="item.desc"
            :icon="item.icon"
            :icon-class="item.color"
            :bg-class="item.bg"
          />
        </div>
      </div>
    </div>

  </div>
</template>
