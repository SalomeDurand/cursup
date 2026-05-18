<script setup lang="ts">
import Person from '~icons/material-symbols/person';
import Hourglass from '~icons/material-symbols/hourglass-empty-rounded';
import Download from '~icons/material-symbols/download';
import Tickets from '~icons/material-symbols/sticky-note-2-rounded';
import QuickInfoCard from "@/components/QuickInfoCard.vue";
import { ref } from "vue";
import { useRouter } from "vue-router";

interface HistoryItem {
  id: number;
  title: string;
  subtitle: string;
  filename: string;
  type: 'import' | 'export';
}

const historyItems = ref<HistoryItem[]>([
  {
    id: 1,
    title: "Synchronisation des données",
    subtitle: "Dernier import : Aujourd'hui à 09:12",
    filename: "Excel_Scolarite_V2.csv",
    type: "import"
  },
  {
    id: 2,
    title: "Export liste étudiants",
    subtitle: "Hier à 14:45",
    filename: "Liste_passage_2024.pdf",
    type: "export"
  },
  {
    id: 3,
    title: "Mise à jour des notes",
    subtitle: "24 Oct. 2025 à 11:30",
    filename: "Notes_Semestre1.csv",
    type: "import"
  }
]);



const router = useRouter();
const quickSearchQuery = ref("");

const isModalOpen = ref(false);
const selectedItem = ref<HistoryItem | null>(null);

function openDetails(item: HistoryItem) {
  selectedItem.value = item;
  isModalOpen.value = true;
}

function downloadFakeFile(filename: string) {
  const content = "Contenu simulé pour le fichier " + filename;
  const blob = new Blob([content], { type: 'text/plain' });
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

function goToStudentFolder() {
  if (quickSearchQuery.value.trim()) {
    router.push({
      name: 'student-follow',
      query: { q: quickSearchQuery.value }
    });
  }
}

defineExpose({
  isModalOpen,
  selectedItem,
})
</script>

<template>
  <div class="flex flex-col gap-4 p-4">
    <div class="flex flex-wrap gap-4">
      <QuickInfoCard title="Étudiants actifs" data="999" :icon="Person" color="blue"/>
      <QuickInfoCard title="Étudiant en cours d'inscription" data="98" :icon="Hourglass" color="yellow"/>
      <QuickInfoCard title="Taux de réussite" data="89%" :icon="Download" color="green"/>
      <QuickInfoCard title="Insertion pro" data="67%" :icon="Tickets" color="green"/>
    </div>

    <div class="flex flex-col custom-md:flex-row gap-4">
      <div class="flex-1 p-5 bg-white rounded-lg border border-gray-border flex flex-col gap-4 min-w-[343px]">
        <h2 class="font-bold flex items-center gap-2">
          <span class="w-1 h-5 bg-blue-primary rounded-full"></span>
          Actions
        </h2>
        <div class="flex gap-4 min-w-[300px]">
          <div class="p-4 rounded-xl border border-gray-border hover:border-orange-primary">
            <div class="flex justify-between items-start mb-2">
              <span class="text-sm font-medium">Feuilles d'appel</span>
              <span class="text-xs px-2 py-1 bg-orange-light text-orange-primary rounded">Générer 08 fiches</span>
            </div>
            <button class="text-sm text-orange-primary hover:underline">Imprimer les fiches d'absences</button>
          </div>
        </div>
      </div>

      <div class="w-full p-5 bg-white rounded-lg border border-gray-border flex flex-col gap-4">
        <div class="flex gap-2">
          <span class="w-1 h-5 bg-blue-primary rounded-full"></span>
          <h2 class="font-bold">Accès suivi étudiant</h2>
        </div>
        <div class="space-y-3">
          <input v-model="quickSearchQuery" type="text" placeholder="Nom ou identifiant" @keyup.enter="goToStudentFolder" class="w-full pl-3 pr-10 py-2 border border-gray-border text-gray-primary-text rounded-lg text-sm" />
          <button @click="goToStudentFolder" class="w-full py-2 text-white text-xs rounded-lg bg-blue-primary hover:bg-blue-700">Consulter Dossier</button>
        </div>
      </div>
    </div>

    <div class="p-5 bg-white border border-gray-border rounded-lg flex flex-col gap-4">
      <div class="flex items-center gap-2 mb-2">
        <span class="w-1 h-5 bg-blue-primary rounded-full"></span>
        <h2 class="font-bold">Historique import/export</h2>
      </div>
      <div v-for="item in historyItems" :key="item.id" class="flex items-center justify-between py-1 border-b border-gray-50 last:border-0">
        <div class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-full bg-white border border-gray-border flex items-center justify-center">
            <Download class="w-5 h-5 text-blue-primary" :class="{'text-orange-primary': item.type === 'export'}"/>
          </div>
          <div>
            <p class="text-sm font-bold">{{ item.title }}</p>
            <p class="text-xs">{{ item.subtitle }} <span class="text-blue-primary">({{ item.filename }})</span></p>
          </div>
        </div>
        <div class="flex gap-3 flex-wrap">
          <button @click="openDetails(item)" class="px-3 py-1.5 text-xs border border-gray-border rounded-md hover:bg-gray-50">Détails</button>
          <button @click="downloadFakeFile(item.filename)" class="px-3 py-1.5 text-xs bg-blue-primary text-white rounded-md hover:bg-blue-700">Téléchargement</button>
        </div>
      </div>
    </div>

    <div v-if="isModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div class="bg-white p-6 rounded-lg shadow-xl max-w-sm w-full">
        <h3 class="font-bold text-lg mb-4 border-b pb-2">Détails du fichier</h3>
        <div class="space-y-2 text-sm" v-if="selectedItem">
          <p><strong>Nom :</strong> {{ selectedItem.title }}</p>
          <p><strong>Fichier :</strong> {{ selectedItem.filename }}</p>
          <p><strong>Date :</strong> {{ selectedItem.subtitle }}</p>
          <p><strong>Type :</strong> {{ selectedItem.type.toUpperCase() }}</p>
        </div>
        <button @click="isModalOpen = false" class="mt-6 w-full py-2 bg-blue-primary text-white rounded-lg">Fermer</button>
      </div>
    </div>
  </div>
</template>
