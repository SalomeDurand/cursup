<script setup lang="ts">
import ResultDropDown from '@/components/resultDropDown.vue'
import { computed, onMounted, ref } from 'vue'
import { type Experience, useExperiences } from '@/stores/useExperiencesPro.ts'
import { formatDateFR, mentionClass } from '@/util.ts'
import { useToast } from 'vue-toastification'
import type { Stage } from '@/types/stage.ts'
import apiService from '@/services/apiService.ts'
import { useUserStore } from '@/stores/userStore.ts'

const toast = useToast()
const userStore = useUserStore()
const { experiences, removeExperience } = useExperiences()

type CompanyResource = {
  company_name?: string
  tutors?: string
  note?: number | string
  start_date?: string
  end_date?: string
  status?: string
}

type EducationResponse = {
  etablissement?: string
  type?: 'lycee' | 'superieur'
  adresse?: string
  diplome?: string
  option_label?: string
  mention?: string | null
  annee?: number
}

type Education = {
  'établissement': string
  type: 'lycee' | 'superieur'
  adresse?: string
  'diplôme'?: string
  option?: string
  mention?: string | null
  'année': number
}

type Alternance = {
  entreprise: string
  tuteur: string
  durée: string
  dateDébut: string
  dateFin: string
}

const stages = ref<Stage[]>([])
const alternances = ref<Alternance[]>([])
const lycee = ref<Education[]>([])
const superieur = ref<Education[]>([])
const loading = ref(true)

const frenchMonthMap: Record<string, number> = {
  janvier: 1,
  février: 2,
  fevrier: 2,
  mars: 3,
  avril: 4,
  mai: 5,
  juin: 6,
  juillet: 7,
  août: 8,
  aout: 8,
  septembre: 9,
  octobre: 10,
  novembre: 11,
  décembre: 12,
  decembre: 12,
}

const parseMonthYear = (value: string) => {
  const normalized = value.trim().toLowerCase()
  const match = normalized.match(/^([^\d]+)\s+(\d{4})$/u)
  if (!match) return null

  const month = frenchMonthMap[match[1]]
  const year = Number(match[2])
  if (!month || Number.isNaN(year)) return null

  return { month, year }
}

const computeDuration = (start: string, end: string) => {
  const startInfo = parseMonthYear(start)
  const endInfo = parseMonthYear(end)

  if (startInfo && endInfo) {
    const months = (endInfo.year - startInfo.year) * 12 + (endInfo.month - startInfo.month) + 1
    if (months > 0) return `${months} mois`
  }

  const startDate = new Date(start)
  const endDate = new Date(end)
  if (!Number.isNaN(startDate.valueOf()) && !Number.isNaN(endDate.valueOf())) {
    const months =
      endDate.getMonth() - startDate.getMonth() +
      12 * (endDate.getFullYear() - startDate.getFullYear()) +
      1
    if (months > 0) return `${months} mois`
  }

  return ''
}

const selectedStudentData = computed(() => ({
  parcoursPro: [
    { label: 'Stages', stages: stages.value },
    { label: 'Alternances', alternances: alternances.value },
    { label: 'Emplois post-BUT' },
  ],
}))

onMounted(async () => {
  try {
    const companyData = await apiService.get<CompanyResource[]>(`/api/data/company/resources`)
    const userEmail = userStore.email ?? ''
    const educationData = userEmail
      ? await apiService.get<EducationResponse[]>(`/api/student/education?user_email=${userEmail}`)
      : []

    const normalizedEducation = educationData.map((e): Education => ({
      'établissement': e.etablissement ?? '',
      type: e.type as 'lycee' | 'superieur',
      adresse: e.adresse ?? undefined,
      'diplôme': e.diplome ?? undefined,
      option: e.option_label ?? undefined,
      mention: e.mention ?? null,
      'année': e.annee ?? 0,
    }))

    lycee.value = normalizedEducation.filter((item: Education) => item.type === 'lycee')
    superieur.value = normalizedEducation.filter((item: Education) => item.type === 'superieur')

    const parsedCompanyData = companyData.map((c) => ({
      entreprise: c.company_name ?? 'Non renseigné',
      tuteur: c.tutors ?? 'Non renseigné',
      note: typeof c.note === 'string' ? parseFloat(c.note) : c.note,
      date: `${c.start_date ?? ''} - ${c.end_date ?? ''}`,
      durée: computeDuration(c.start_date ?? '', c.end_date ?? ''),
      dateDébut: c.start_date ?? '',
      dateFin: c.end_date ?? '',
      status: (c.status ?? '').toString().toLowerCase(),
    }))

    stages.value = parsedCompanyData
      .filter(
        (item) =>
          item.status.includes('valid') ||
          item.note !== undefined ||
          item.status === ''
      )
      .map((item) => ({
        entreprise: item.entreprise,
        tuteur: item.tuteur,
        note: item.note,
        date: item.date,
      }))

    alternances.value = parsedCompanyData
      .filter((item) => item.status.includes('en cours') || item.status.includes('alternance'))
      .map((item) => ({
        entreprise: item.entreprise,
        tuteur: item.tuteur,
        durée: item.durée,
        dateDébut: item.dateDébut,
        dateFin: item.dateFin,
      }))
  } catch (error) {
    console.error('Erreur chargement données:', error)
  } finally {
    loading.value = false
  }
})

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
      <ResultDropDown :label="'Lycée'">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div v-for="(item, i) in lycee" :key="i"
            class="border border-gray-200 rounded-xl p-3 bg-gray-50 shadow-sm">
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

                <span v-if="item.mention" :class="['px-2 py-0.5 rounded text-xs ml-1', mentionClass(item.mention)]">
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

      <ResultDropDown :label="'Études supérieures'">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div v-for="(item, i) in superieur" :key="i"
            class="border border-gray-200 rounded-xl p-3 bg-gray-50 shadow-sm">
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

                <span v-if="item.mention" :class="['px-2 py-0.5 rounded text-xs ml-1', mentionClass(item.mention)]">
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
      <ResultDropDown v-for="(section, index) in selectedStudentData.parcoursPro" :key="index" :label="section.label">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">

          <template v-if="section.stages">
            <div v-for="(stage, i) in section.stages" :key="i"
              class="border border-gray-200 rounded-xl p-3 bg-gray-50 shadow-sm">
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
            <div v-for="(alt, i) in section.alternances" :key="i"
              class="border border-gray-200 rounded-xl p-3 bg-gray-50 shadow-sm">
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
            <p v-if="emploisFromForm.length === 0" class="text-center text-sm text-gray-400 italic col-span-2">
              Aucune expérience ajoutée pour le moment.
            </p>

            <div v-for="(emploi, i) in emploisFromForm" :key="i"
              class="border border-gray-200 rounded-xl p-3 bg-gray-50 shadow-sm relative">
              <button class="absolute top-2 right-2 text-gray-400 hover:text-red-600 text-xs"
                @click="deleteExperience(emploi)">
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
                <span v-else class="ml-2 px-2 py-0.5 bg-amber-100 text-amber-700 rounded text-xs">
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
