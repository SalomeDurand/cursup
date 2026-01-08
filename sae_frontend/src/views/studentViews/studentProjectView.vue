<script setup lang="ts">
import ResultDropDown from '@/components/resultDropDown.vue'

const projectsByLevel = [
  {
    level: 'BUT 1',
    projets: [
      {
        label: 'SAE 1.01 - Installation poste développeur',
        status: 'Validé',
        dueDate: '15/10/2024',
        note: 18,
        description: 'Installation et configuration d\'un environnement de développement complet.'
      },
      {
        label: 'SAE 1.02 - Comparaison approches algorithmiques',
        status: 'Validé',
        dueDate: '20/11/2024',
        note: 15,
        description: 'Analyse et comparaison de différentes approches algorithmiques pour résoudre un problème donné.'
      }
    ]
  },
  {
    level: 'BUT 2',
    projets: [
      {
        label: 'SAE 2.01 - Développement application',
        status: 'Validé',
        dueDate: '15/03/2025',
        note: undefined,
        description: 'Développement d\'une application complète en équipe avec méthodologie agile.'
      }
    ]
  },
  {
    level: 'BUT 3',
    projets: [
      {
        label: 'SAE 3.01 - Projet de fin d\'études',
        status: 'En cours',
        dueDate: '01/06/2026',
        note: undefined,
        description: 'Projet de synthèse mettant en œuvre l\'ensemble des compétences acquises.'
      }
    ]
  }
]
</script>

<template>
    <div class="bg-white rounded-lg p-6 m-6">
        <div class="space-y-4">
            <div
            v-for="(levelBlock, levelIndex) in projectsByLevel"
            :key="levelIndex"
            class="p-4"
            >
            <h3 class="font-semibold mb-2 text-gray-secondary-text">{{ levelBlock.level }}</h3>

            <div class="space-y-3">
                <ResultDropDown
                v-for="(projet, index) in levelBlock.projets"
                :key="index"
                :label="projet.label"
                :status="projet.status"
                >
                <div class="pl-2 space-y-1 text-sm">
                    <p>
                    <span class="font-medium">Date de rendu :</span> {{ projet.dueDate }}
                    </p>

                    <p v-if="projet.note !== undefined">
                    <span class="font-medium">Note :</span> {{ projet.note }}/20
                    </p>

                    <p>
                    <span class="font-medium">Description :</span> {{ projet.description }}
                    </p>
                </div>
                </ResultDropDown>
            </div>
        </div>
        </div>
    </div>
</template>
