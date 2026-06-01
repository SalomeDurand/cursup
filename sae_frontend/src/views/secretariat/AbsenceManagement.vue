<script setup lang="ts">
import { ref } from 'vue';
import { usePdfService } from "@/services/pdfService.js";

const { generatePresencePDF } = usePdfService();

const selectedGroup = ref('G1S1');

interface Students {
  lastName: string;
  firstName: string;
  class: string;
  group: string;
}

const studentsData: Students[] = [
  { lastName: "Dupont", firstName: "Jean", class: "G1S1", group: "A" },
  { lastName: "Zimmermann", firstName: "Lucie", class: "G1S1", group: "B" },
  { lastName: "Bernard", firstName: "Marie", class: "G1S1", group: "A" },
  { lastName: "Lefebvre", firstName: "Thomas", class: "G1S1", group: "B" },
  { lastName: "Hervé", firstName: "Didier", class: "G1S1", group: "A" },
  { lastName: "Adam", firstName: "Benoit", class: "G1S1", group: "A" },
  { lastName: "Petit", firstName: "Julie", class: "G1S1", group: "B" },
  { lastName: "Moreau", firstName: "Antoine", class: "G1S1", group: "A" },
  { lastName: "Guerin", firstName: "Sophie", class: "G1S1", group: "B" },
  { lastName: "Évrard", firstName: "Amélie", class: "G1S1", group: "A" },
  { lastName: "Durand", firstName: "Marcel", class: "G2S1", group: "A" },
  { lastName: "Leroy", firstName: "Clara", class: "G2S1", group: "A" },
  { lastName: "Roux", firstName: "Nicolas", class: "G2S1", group: "B" },
  { lastName: "Fournier", firstName: "Chloé", class: "G2S1", group: "B" },
  { lastName: "Girard", firstName: "Lucas", class: "G2S1", group: "A" },
  { lastName: "Bonnet", firstName: "Emma", class: "G2S1", group: "B" },
  { lastName: "Lambert", firstName: "Paul", class: "G3S1", group: "A" },
  { lastName: "Fontaine", firstName: "Enzo", class: "G3S1", group: "A" },
  { lastName: "Rousseau", firstName: "Inès", class: "G3S1", group: "B" },
  { lastName: "Muller", firstName: "Hugo", class: "G3S1", group: "A" },
  { lastName: "Simon", firstName: "Jade", class: "G3S1", group: "B" },
  { lastName: "Martin", firstName: "Alice", class: "G1S1", group: "A" },
  { lastName: "Martin", firstName: "Bob", class: "G1S1", group: "B" },
  { lastName: "Martin", firstName: "Charlie", class: "G1S1", group: "A" },
  { lastName: "De La Mare", firstName: "Xavier", class: "G2S1", group: "B" },
  { lastName: "D'arc", firstName: "Jeanne", class: "G1S2", group: "A" }
];
const handleGenerate = () => {
  generatePresencePDF(selectedGroup.value, studentsData);
};
</script>

<template>
  <div class="mt-3 w-full max-w-3xl mx-auto p-5 bg-white rounded-lg flex flex-col gap-4 border border-gray-border">
    <h1 class="font-bold text-[16px]">Création d’une feuille de présence :</h1>
    <div class="flex flex-col custom-md:flex-row gap-4 w-full">
      <select v-model="selectedGroup" class="border border-gray-border text-[14px] rounded-lg px-3 py-2 bg-white outline-none w-48">
        <option v-for="g in ['G1S1','G2S1','G3S1','G4S1','G5S1','G1S2','G2S2','G3S2','G4S2','G5S2']" :key="g">{{ g }}</option>
      </select>
      <button @click="handleGenerate" class="bg-blue-primary hover:bg-blue-700 text-white text-[14px] px-6 py-2 rounded-lg w-48 transition-colors">
        Générer
      </button>
    </div>
  </div>
</template>
