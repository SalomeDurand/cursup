<script setup lang="ts">
import ResultDropDown from '@/components/resultDropDown.vue'
import { computed } from 'vue'
import { type Experience, useExperiences } from '@/stores/useExperiencesPro.ts'
import { formatDateFR } from '@/util.ts'
import { useToast } from 'vue-toastification'

const toast = useToast()
const { experiences, removeExperience } = useExperiences()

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
    id: exp.id,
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

const deleteExperience = async (exp: Experience & { id?: number }) => {
  if (!exp.id) return
  if (confirm('Êtes-vous sûr de vouloir supprimer cette expérience ?')) {
    await removeExperience(exp.id)
    toast.warning('Expérience supprimée avec succès')
  }
}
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
            <div
              v-for="(emploi, i) in emploisFromForm"
              :key="i"
              class="border rounded-lg p-3 relative -ml-6 mb-3"
            >
              <button
                class="absolute top-2 right-2 text-red-primary hover:text-red-700 text-xs"
                @click="deleteExperience(emploi)"
              >
                ✕ Supprimer
              </button>
              <p class="text-sm font-medium">
                Expérience {{ i + 1 }} — {{ emploi.poste }} · {{ emploi.entreprise }}
              </p>
              <p class="text-sm">
                Du {{ formatDateFR(emploi.dateDebut) }}
                <span v-if="emploi.dateFin"> au {{ formatDateFR(emploi.dateFin) }} </span>
                <span v-else class="italic"> · En cours</span>
              </p>
              <p class="text-sm" v-if="emploi.description">
                Description : {{ emploi.description }}
              </p>
              <p class="text-sm" v-if="emploi.skillsDetails">
                Compétences : {{ emploi.skillsDetails }}
              </p>
              <p class="text-sm" v-if="emploi.improvement">
                Points à améliorer : {{ emploi.improvement }}
              </p>
            </div>
          </div>
        </div>
      </ResultDropDown>
    </div>
  </div>
</template>
