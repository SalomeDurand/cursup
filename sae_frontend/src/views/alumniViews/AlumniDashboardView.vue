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
        {
          établissement: 'Université X',
          année: 2024,
          mention: 'Assez bien',
        },
        {
          établissement: 'Université X',
          année: 2024,
          mention: ''
        }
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

const mentionClass = (mention: string) => {
  switch (mention.toLowerCase()) {
    case 'très bien':
      return 'bg-green-secondary text-green-primary'
    case 'bien':
      return 'bg-blue-secondary text-blue-primary'
    case 'assez bien':
      return 'bg-yellow-secondary text-yellow-primary'
    default:
      return 'bg-gray-100 text-gray-600'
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
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div
            v-for="(item, i) in section.items"
            :key="i"
            class="border border-gray-200 rounded-xl p-3 bg-gray-50 shadow-sm"
          >
            <p class="text-sm font-semibold text-gray-secondary-text">
              {{ item.établissement }}
            </p>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 mt-2 text-sm">
              <p v-if="item.adresse">
                <span class="text-gray-primary-text">Adresse : </span>
                <span class="text-gray-secondary-text">{{ item.adresse }}</span>
              </p>

              <p v-if="item.diplôme">
                <span class="text-gray-primary-text">Diplôme : </span>
                <span class="text-gray-secondary-text">{{ item.diplôme }}</span>
              </p>

              <p v-if="item.option">
                <span class="text-gray-primary-text">Option : </span>
                <span class="text-gray-secondary-text">{{ item.option }}</span>
              </p>

              <p v-if="item.mention !== undefined">
                <span class="text-gray-primary-text">Mention :</span>

                <span
                  v-if="item.mention"
                  :class="['px-2 py-0.5 rounded text-xs ml-1', mentionClass(item.mention)]"
                >
                  {{ item.mention }}
                </span>

                <span v-else class="ml-1 text-gray-400 italic">
                  Sans mention
                </span>
              </p>

              <p>
                <span class="text-gray-primary-text">Année : </span>
                <span class="text-gray-secondary-text">{{ item.année }}</span>
              </p>
            </div>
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
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">

          <template v-if="section.stages">
            <div
              v-for="(stage, i) in section.stages"
              :key="i"
              class="border border-gray-200 rounded-xl p-3 bg-gray-50 shadow-sm"
            >
              <p class="text-sm font-semibold text-gray-secondary-text">
                {{ stage.entreprise }}
              </p>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 mt-2 text-sm">
                <p>
                  <span class="text-gray-primary-text">Tuteur : </span>
                  <span class="text-gray-secondary-text">{{ stage.tuteur }}</span>
                </p>

                <p>
                  <span class="text-gray-primary-text">Date : </span>
                  <span class="text-gray-secondary-text">{{ stage.date }}</span>
                </p>

                <p>
                  <span class="text-gray-primary-text">Note :</span>
                  <span class="px-2 py-0.5 rounded text-xs ml-1 bg-blue-secondary text-blue-primary">
                    {{ stage.note }}/20
                  </span>
                </p>
              </div>
            </div>
          </template>

          <template v-if="section.alternances">
            <div
              v-for="(alt, i) in section.alternances"
              :key="i"
              class="border border-gray-200 rounded-xl p-3 bg-gray-50 shadow-sm"
            >
              <p class="text-sm font-semibold text-gray-secondary-text">
                {{ alt.entreprise }}
              </p>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 mt-2 text-sm">
                <p>
                  <span class="text-gray-primary-text">Tuteur : </span>
                  <span class="text-gray-secondary-text">{{ alt.tuteur }}</span>
                </p>

                <p>
                  <span class="text-gray-primary-text">Durée : </span>
                  <span class="text-gray-secondary-text">{{ alt.durée }}</span>
                </p>

                <p class="md:col-span-2">
                  <span class="text-gray-primary-text">Période : </span>
                  <span class="text-gray-secondary-text">
                    De {{ alt.dateDébut }} à {{ alt.dateFin }}
                  </span>
                </p>
              </div>
            </div>
          </template>

          <template v-if="section.label === 'Emplois post-BUT'">
            <p
              v-if="emploisFromForm.length === 0"
              class="text-center text-sm text-gray-400 italic col-span-2"
            >
              Aucune expérience ajoutée pour le moment.
            </p>

            <div
              v-for="(emploi, i) in emploisFromForm"
              :key="i"
              class="border border-gray-200 rounded-xl p-3 bg-gray-50 shadow-sm relative"
            >
              <button
                class="absolute top-2 right-2 text-gray-400 hover:text-red-600 text-xs"
                @click="deleteExperience(emploi)"
              >
                ✕
              </button>

              <p class="text-sm font-semibold text-gray-secondary-text">
                {{ emploi.poste }}
                <span class="text-gray-secondary-text font-normal">
                  · {{ emploi.entreprise }}
                </span>
              </p>

              <p class="text-sm text-gray-secondary-text mt-1">
                Du {{ formatDateFR(emploi.dateDebut) }}
                <span v-if="emploi.dateFin">
                  au {{ formatDateFR(emploi.dateFin) }}
                </span>
                <span
                  v-else
                  class="ml-2 px-2 py-0.5 bg-amber-100 text-amber-700 rounded text-xs"
                >
                  En cours
                </span>
              </p>

              <div class="mt-2 space-y-1 text-sm">
                <p v-if="emploi.description">
                  <span class="text-gray-primary-text">Description : </span>
                  <span class="text-gray-secondary-text font-normal">
                    {{ emploi.description }}</span>
                </p>

                <p v-if="emploi.skillsDetails">
                  <span class="text-gray-primary-text">Compétences : </span>
                  <span class="text-gray-secondary-text font-normal">
                    {{ emploi.skillsDetails }}</span>
                </p>

                <p v-if="emploi.improvement">
                  <span class="text-gray-primary-text">À améliorer : </span>
                  <span class="text-gray-secondary-text font-normal">
                    {{ emploi.improvement }}</span>
                </p>
              </div>
            </div>
          </template>

        </div>
      </ResultDropDown>
    </div>
  </div>
</template>
