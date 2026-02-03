<script setup lang="ts">
import ResultDropDown from '@/components/resultDropDown.vue'
import { computed } from 'vue'
import { type Experience, useExperiences } from '@/stores/useExperiencesPro.ts'

const { experiences } = useExperiences()

type ParcoursItem = {
  établissement?: string
  adresse?: string
  diplôme?: string
  option?: string
  mention?: string
  année?: number
}

type Stage = {
  tuteur: string
  entreprise: string
  note: number
  date: string
}

type Alternance = {
  entreprise: string
  tuteur: string
  durée: string
  dateDébut: string
  dateFin: string
}

type ParcoursSection = {
  label: string
  items: ParcoursItem[]
}

type ParcoursProSection = {
  label: string
  stages?: Stage[]
  alternances?: Alternance[]
}

const selectedStudentData = {
  parcours: [
    {
      label: 'Lycée',
      items: [
        {
          établissement: 'Lycée Victor Hugo',
          adresse: '12 rue de la République, Paris',
          diplôme: 'Baccalauréat',
          mention: 'Très bien',
          année: 2020,
        },
      ],
    },
    {
      label: 'Études supérieures',
      items: [
        {
          établissement: 'Université de Lyon',
          option: 'Informatique',
          mention: 'Bien',
          année: 2023,
        },
        {
          établissement: 'École Polytechnique',
          option: 'Data Science',
          mention: 'Très bien',
          année: 2024,
        },
      ],
    },
  ] as ParcoursSection[],
  parcoursPro: [
    {
      label: 'Stages',
      stages: [
        {
          tuteur: 'Mme Dupont',
          entreprise: 'Capgemini',
          note: 18,
          date: 'Juin 2023',
        },
        {
          tuteur: 'M. Martin',
          entreprise: 'Thales',
          note: 16,
          date: 'Août 2022',
        },
      ],
    },
    {
      label: 'Alternances',
      alternances: [
        {
          entreprise: 'Sopra Steria',
          tuteur: 'Mme Leroy',
          durée: '12 mois',
          dateDébut: 'Septembre 2023',
          dateFin: 'Août 2024',
        },
      ],
    },
    {
      label: 'Emplois post-BUT',
      emplois: [],
    },
  ] as ParcoursProSection[],
}

const emploisFromForm = computed<Experience[]>(() =>
  experiences.value.map((exp) => ({
    poste: exp.poste,
    entreprise: exp.entreprise,
    dateDebut: exp.dateDebut,
    description: exp.description,
    skills: exp.skills,
    skillsDetails: exp.skillsDetails,
    improvement: exp.improvement,
    dateFin: exp.dateFin,
  })),
)
</script>

<template>
  <div class="p-4 bg-white rounded-md mx-4 my-4">
    <h2 class="text-lg font-semibold mb-4">Parcours académique</h2>
    <div class="space-y-3">
      <ResultDropDown
        v-for="(section, index) in selectedStudentData.parcours"
        :key="index"
        :label="section.label"
      >
        <div class="pl-2 space-y-2">
          <div v-for="(item, i) in section.items" :key="i">
            <p class="text-sm font-medium">{{ item.établissement }}</p>
            <p class="text-sm" v-if="item.adresse">Adresse : {{ item.adresse }}</p>
            <p class="text-sm" v-if="item.diplôme">Diplôme : {{ item.diplôme }}</p>
            <p class="text-sm" v-if="item.option">Option : {{ item.option }}</p>
            <p class="text-sm" v-if="item.mention">Mention : {{ item.mention }}</p>
            <p class="text-sm">Année : {{ item.année }}</p>
          </div>
        </div>
      </ResultDropDown>
    </div>
  </div>

  <div class="p-4 bg-white rounded-md mx-4 mb-4">
    <h2 class="text-lg font-semibold mb-4">Parcours professionnel</h2>
    <div class="space-y-3">
      <ResultDropDown
        v-for="(section, index) in selectedStudentData.parcoursPro"
        :key="index"
        :label="section.label"
      >
        <div class="pl-2 space-y-2 w-full">
          <div v-if="section.stages">
            <div v-for="(stage, i) in section.stages" :key="i">
              <p class="text-sm font-medium">
                {{ stage.entreprise }} (Tuteur : {{ stage.tuteur }})
              </p>
              <p class="text-sm">Note : {{ stage.note }}/20</p>
              <p class="text-sm">Date : {{ stage.date }}</p>
            </div>
          </div>

          <div v-if="section.alternances">
            <div v-for="(alt, i) in section.alternances" :key="i">
              <p class="text-sm font-medium">{{ alt.entreprise }} (Tuteur : {{ alt.tuteur }})</p>
              <p class="text-sm">Durée : {{ alt.durée }}</p>
              <p class="text-sm">De {{ alt.dateDébut }} à {{ alt.dateFin }}</p>
            </div>
          </div>

          <div v-if="section.label === 'Emplois post-BUT'">
            <p v-if="emploisFromForm.length === 0" class="text-center text-sm text-gray-400 italic">
              Aucune expérience ajoutée pour le moment.
            </p>
            <div v-for="(emploi, i) in emploisFromForm" :key="i">
              <p class="text-sm font-medium">{{ emploi.poste }} - {{ emploi.entreprise }}</p>
              <p class="text-sm">Début : {{ emploi.dateDebut }}</p>
              <p class="text-sm" v-if="emploi.description">Description : {{ emploi.description }}</p>
              <p class="text-sm" v-if="emploi.skillsDetails">Compétences : {{ emploi.skillsDetails }}</p>
              <p class="text-sm" v-if="emploi.improvement">Points à améliorer : {{ emploi.improvement }}</p>
              <p class="text-sm" v-if="emploi.dateFin">Fin : {{ emploi.dateFin }}</p>
            </div>
          </div>
        </div>
      </ResultDropDown>
    </div>
  </div>
</template>
