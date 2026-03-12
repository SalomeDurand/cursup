<script setup lang="ts">
import {type Component, onMounted, ref, watch} from 'vue';
import { useUserStore } from "@/stores/userStore";
import PDF from '~icons/material-symbols/picture-as-pdf'
import Excel from '~icons/material-symbols/Description'
import Check from '~icons/material-symbols/check-circle'
import ImportData from "@/components/admin/ImportData.vue";
import ActivityInfo from "@/components/secretariat/ActivityInfo.vue";
import axios from "axios";
import ExportModal from '@/components/secretariat/ExportModal.vue'
import { usePdfService } from "@/services/exportService";
const { generatePdf } = usePdfService();

const userStore = useUserStore();

const isModalOpenPDF = ref(false)
const isModalOpenExcel = ref(false)

const STORAGE_KEY = 'shared_admin_activity';

const iconMap: Record<string, Component> = {
  'pdf': PDF,
  'excel': Excel,
  'check': Check
};
interface ExportItem {
  title: string;
  desc: string;
  icon: Component;
  iconName: 'pdf' | 'excel' | 'check';
  color: string;
  bg: string;
}
const savedData = localStorage.getItem(STORAGE_KEY);
const RecentExport = ref(savedData ? JSON.parse(savedData).map((item: ExportItem) => ({
  ...item,
  icon: iconMap[item.iconName] || Check
})) : [
  {
    title: "Exportation des données apogée",
    desc: "22 Juin 2024 - Dupont J",
    icon: PDF,
    iconName: 'pdf',
    color: 'text-red-primary',
    bg: "bg-red-secondary"
  },
  {
    title: "Exportation des données entreprise",
    desc: "18 Juin 2024 - Dupont J",
    icon: Check,
    iconName: 'check',
    color: 'text-green-primary',
    bg: "bg-green-light"
  }
]);

watch(RecentExport, (newVal) => {
  const cleanData = newVal.map(({ ...rest }) => rest);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanData));
}, { deep: true });

const TEST_DATA = [
  { nom: "Dupont", prenom: "Jean", classe: "L3-A", groupe: "G1" },
  { nom: "Martin", prenom: "Alice", classe: "L3-A", groupe: "G2" },
  { nom: "Durand", prenom: "Marc", classe: "L3-B", groupe: "G1" },
];

function handleExport(format: 'PDF' | 'xlsx' | 'csv',  type : "apogee" | "company") {
  const currentUser = userStore.email || "Secrétariat";
  const dateStr = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  const timestamp = Date.now();

  if (format === 'PDF') {
    if (type == "apogee"){
      const headers = [["Nom", "Prénom", "Classe", "Groupe"]];
      const rows = TEST_DATA.map(s => [
        s.nom.toUpperCase(),
        s.prenom,
        s.classe,
        s.groupe
      ]);

      generatePdf(
        "Exportation Liste Étudiants L3-A",
        headers,
        rows,
        `Export_Etudiants_${Date.now()}`
      );

      RecentExport.value.unshift({
        title: `Exportation des données PDF`,
        desc: `${dateStr} - ${currentUser}`,
        icon: PDF,
        iconName: 'pdf',
        color: 'text-red-primary',
        bg: 'bg-red-secondary'
      });

    } else {
      const headers = [["Nom", "Prénom", "Classe", "Groupe"]];
      const rows = TEST_DATA.map(s => [
        s.nom.toUpperCase(),
        s.prenom,
        s.classe,
        s.groupe
      ]);

      generatePdf(
        "Exportation Liste Étudiants L3-A",
        headers,
        rows,
        `Export_Etudiants_${Date.now()}`
      );

      RecentExport.value.unshift({
        title: `Exportation des données PDF`,
        desc: `${dateStr} - ${currentUser}`,
        icon: PDF,
        iconName: 'pdf',
        color: 'text-red-primary',
        bg: 'bg-red-secondary'
      });

    }

  } else {
    if (type == "apogee") {
      const fileName = `Export_Data_${timestamp}.${format}`;


      const blob = new Blob(["Simulation de contenu"], {type: 'text/plain'});
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      link.click();
      window.URL.revokeObjectURL(url);

      RecentExport.value.unshift({
        title: `Exportation des données ${format.toUpperCase()}`,
        desc: `${dateStr} - ${currentUser}`,
        icon: Excel,
        iconName: 'excel',
        color: 'text-green-primary',
        bg: 'bg-green-light'
      });
    } else {
      const fileName = `Export_Data_${timestamp}.${format}`;


      const blob = new Blob(["Simulation de contenu"], {type: 'text/plain'});
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      link.click();
      window.URL.revokeObjectURL(url);

      RecentExport.value.unshift({
        title: `Exportation des données ${format.toUpperCase()}`,
        desc: `${dateStr} - ${currentUser}`,
        icon: Excel,
        iconName: 'excel',
        color: 'text-green-primary',
        bg: 'bg-green-light'
      });
    }
  }
}

function handleImport(type: string, event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  const fileName = file ? file.name : "fichier_inconnu.csv";
  const currentUser = userStore.email || "Secrétariat";
  const dateStr = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });

  RecentExport.value.unshift({
    title: `Importation ${type}`,
    desc: `${dateStr} - ${currentUser} (${fileName})`,
    icon: Check,
    iconName: 'check',
    color: 'text-green-primary',
    bg: 'bg-green-light'
  });
}

onMounted(() => {
  scheduleNextCall();
});

const scheduleNextCall = () => {
  const now = new Date();
  const target = new Date();
  target.setHours(10, 0, 0, 0);
  if (now > target) {
    target.setDate(target.getDate() + 1);
  }
  const delay = target.getTime() - now.getTime();
  console.log(`Prochain appel dans ${Math.round(delay / 1000 / 60)} minutes`);
  setTimeout(() => {
    getStudentCompany();
    scheduleNextCall();
  }, delay);
};

const getStudentCompany = () => {
  const apiClient = axios.create({
    baseURL: '/api-nexus',
    headers: {
      'X-API-Key': 'eak_n4dOKPn4DqRq.15e1x6Teja92fgU1bLUiO4rO_coaeqkw'
    }
  });

  apiClient.get('/export/global')
    .then(response => {
      console.log("Succès !", response.data);
    })
    .catch(error => {
      if (error.response) {
        console.error(`Erreur API (${error.response.status}):`, error.response.data);
      } else {
        console.error("Erreur réseau ou configuration:", error.message);
      }
    });
}

function onSaveExport(format: 'PDF' | 'xlsx' | 'csv', event: { type: 'apogee' | 'company' }) {
  handleExport(format, event.type);
  isModalOpenPDF.value = false;
  isModalOpenExcel.value = false;
}
</script>

<template>
  <div class="p-6 min-h-screen space-y-8">
    <div class="grid grid-cols-2 gap-6">
      <div class="flex flex-col space-y-4">
        <h1 class="font-bold text-xl">Importation des données d'apogée</h1>
        <div class="rounded-sm">
          <ImportData @change="(e: Event) => handleImport('Apogée', e)" format="Fichier CSV ou XLS (Max 100mo)"/>
        </div>
      </div>

      <div class="flex flex-col space-y-4">
        <h1 class="font-bold text-xl">Importation des données entreprise</h1>
        <div class="rounded-sm">
          <ImportData @change="(e: Event) => handleImport('Entreprise', e)" format="Fichier CSV ou XLS (Max 100mo)"/>
        </div>
      </div>
    </div>


        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">

          <div class="flex flex-col">
            <h1 class="font-bold text-xl mb-4">Exportation des données</h1>

            <div class="bg-white p-8 rounded-xl border border-gray-border h-[320px] flex items-center justify-center">
              <div class="flex flex-wrap justify-center gap-20">

                <div class="flex flex-col items-center text-center gap-4">
                  <div class="bg-white p-4 rounded-xl border shadow-sm">
                    <PDF class="text-5xl text-red-primary"/>
                  </div>
                  <p class="text-[14px] font-medium text-gray-primary-text">Données Étudiants<br>Format PDF</p>

                  <button
                    @click="isModalOpenPDF = true"
                    class="bg-red-primary hover:bg-red-800 text-white px-8 py-2 rounded-lg w-full max-w-[140px] text-[14px] transition-colors">
                    Exporter
                  </button>

                  <ExportModal
                    :isOpen="isModalOpenPDF"
                    @close="isModalOpenPDF = false"
                    @save="(data) => onSaveExport('PDF', data)"
                  />
                </div>

                <div class="flex flex-col items-center text-center gap-4">
                  <div class="p-4 rounded-xl">
                    <Excel class="text-5xl text-green-primary"/>
                  </div>
                  <p class="text-[14px] font-medium text-gray-primary-text">Données Étudiants<br>Format Excel</p>

                  <button
                    @click="isModalOpenExcel = true"
                    class="bg-green-primary hover:bg-green-700 text-white px-8 py-2 rounded-lg w-full max-w-[140px] text-[14px] transition-colors">
                    Exporter
                  </button>

                  <ExportModal
                    :isOpen="isModalOpenExcel"
                    @close="isModalOpenExcel = false"
                    @save="(data) => onSaveExport('xlsx', data)"
                  />
                </div>

              </div>
            </div>
          </div>
          <div class="flex flex-col">
            <h2 class="font-bold text-xl mb-4">Historique d'exportation</h2>

            <div class="bg-white p-6 rounded-xl border border-gray-border shadow-sm h-[320px] flex flex-col">
              <div class="flex flex-col overflow-y-auto pr-2 gap-2 custom-scrollbar">
                <ActivityInfo
                  v-for="(item, index) in RecentExport"
                  :key="index"
                  :title="item.title"
                  :description="item.desc"
                  :icon="item.icon"
                  :icon-class="item.color"
                  :bg-class="item.bg"
                />
                <div v-if="RecentExport.length === 0" class="text-center py-10 text-gray-400 italic">
                  Aucun historique disponible.
                </div>
              </div>
            </div>
          </div>

        </div>
  </div>
</template>
