<script setup lang="ts">
import ResultDropDown from '@/components/resultDropDown.vue'
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import Alerts from '~icons/material-symbols/warning-rounded'
import Stats from '~icons/material-symbols/monitoring-rounded'

type TeachingType = {
  id: number
  label: string
  stats: {
    nbEnDifficulte: number
    tauxReussite: string
  }
}

const teachingData: TeachingType[] = [
  { id: 0, label: 'UE1-1 BC1-N1 Développer des applications informatiques simples', stats: {nbEnDifficulte: 5, tauxReussite: '75%' } },
  { id: 1, label: 'UE1-2 BC2-N1 Appréhender et construire des algorithmes', stats: { nbEnDifficulte: 3, tauxReussite: '80%' } },
  { id: 2, label: 'UE1-3 BC3-N1 Installer et configurer un poste de travail', stats: { nbEnDifficulte: 4, tauxReussite: '85%' } },
  { id: 3, label: 'UE1-4 BC4-N1 Concevoir et mettre en place une base de donnée', stats: { nbEnDifficulte: 2, tauxReussite: '90%' } },
  { id: 4, label: 'UE1-5 BC5-N1 Identifier les besoins métiers des clients/user', stats: { nbEnDifficulte: 2, tauxReussite: '90%' } },
  { id: 5, label: 'UE1-6 BC6-N1 Identifier ses aptitudes pour travailler équipe', stats: { nbEnDifficulte: 2, tauxReussite: '90%' } },
]

</script>

<template>
  <div class="flex-1 bg-white rounded-lg shadow-md flex flex-col items-start gap-3 border border-gray-border p-5 m-4">
    <h2 class="font-bold text-[22px] tracking-tight mb-4">
      Statistiques
    </h2>

    <div class="space-y-4 p-2 w-full">
      <ResultDropDown
        v-for="teaching in teachingData"
        :key="teaching.id"
        :label="teaching.label"
        class="w-full"
      >
      <div class="flex flex-wrap gap-3 p-2 w-full justify-between">
        <QuickInfoCard
          title="Élèves en difficulté"
          :data="teaching.stats.nbEnDifficulte"
          :icon="Alerts"
          color="red"
          class="flex-1"
        />
        <QuickInfoCard
          title="Taux de réussite"
          :data="teaching.stats.tauxReussite"
          :icon="Stats"
          color="green"
          class="flex-1"
        />
      </div>
      </ResultDropDown>
    </div>
  </div>
</template>

