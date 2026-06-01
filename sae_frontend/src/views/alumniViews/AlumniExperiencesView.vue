<script setup lang="ts">
import { ref } from 'vue'
import { useExperiences } from '@/stores/useExperiencesPro.ts'
import { useToast } from 'vue-toastification'
import type { Experience } from '@/stores/useExperiencesPro.ts'

const { addExperience } = useExperiences()
const toast = useToast()

const experience = ref<Experience>({
  poste: '',
  entreprise: '',
  dateDebut: '',
  description: '',
  skills: 'yes',
  skillsDetails: '',
  improvement: '',
  dateFin: ''
})

const submitForm = async () => {
  try {
    await addExperience(experience.value)
    toast.success(
      `Expérience ajoutée : ${experience.value.poste} (${experience.value.entreprise}).
Retrouvez-la dans votre Tableau de bord.`
    )
    experience.value = {
      poste: '',
      entreprise: '',
      dateDebut: '',
      description: '',
      skills: 'yes',
      skillsDetails: '',
      improvement: '',
      dateFin: ''
    }
  } catch {
    toast.error('Une erreur est survenue lors de l\'ajout de l\'expérience.')
  }
}
</script>

<template>
  <div
    class="m-2 flex-1 bg-white rounded-lg shadow-md flex flex-col items-start gap-2 border border-gray-border p-4 overflow-auto"
  >
    <h2 class="font-bold text-[18px] p-1 tracking-tight">
      Ajouter une expérience professionnelle
    </h2>

    <form
      @submit.prevent="submitForm"
      class="space-y-6 rounded-lg p-4 w-full"
    >

      <div class="flex flex-col custom-md:flex-row gap-4">
        <div class="flex flex-col gap-1 w-full">
          <label for="poste" class="text-sm font-medium text-gray-secondary-text">
            Intitulé du poste
          </label>
          <input
            id="poste"
            v-model="experience.poste"
            type="text"
            placeholder="Développeur"
            class="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div class="flex flex-col gap-1 w-full">
          <label for="entreprise" class="text-sm font-semibold text-gray-secondary-text">
            Entreprise
          </label>
          <input
            id="entreprise"
            v-model="experience.entreprise"
            type="text"
            placeholder="Microsoft"
            class="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
      </div>

      <div class="flex flex-col custom-md:flex-row gap-4 w-full">
        <label for="dateDebut" class="text-sm font-medium text-gray-secondary-text w-full">
          Date de début
        <input
          id="dateDebut"
          v-model="experience.dateDebut"
          type="date"
          class="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />
        </label>
        <label for="dateFin" class="text-sm font-medium text-gray-secondary-text w-full">
          Date de fin

        <input
          id="dateFin"
          v-model="experience.dateFin"
          type="date"
          class="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        </label>
      </div>

      <div class="flex flex-col gap-1">
        <label for="description" class="text-sm font-medium text-gray-secondary-text">
          Description du poste
        </label>
        <textarea
          id="description"
          v-model="experience.description"
          placeholder="À ce poste, je ..."
          rows="3"
          class="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <hr class="border-gray-200" />

      <div class="flex flex-col custom-md:flex-row gap-4">
        <div class="flex flex-col gap-4">
        <fieldset class="flex gap-4 pt-2 w-full items-start">
          <legend class="text-sm font-medium text-gray-secondary-text">
            Les compétences acquises lors de votre formation ont-elles été bénéfiques
            pour obtenir ce poste ?
          </legend>

          <label class="flex items-center gap-1 text-sm text-gray-secondary-text">
            <input
              type="radio"
              name="skills"
              value="yes"
              v-model="experience.skills"
              class="accent-blue-primary"
            />
            Oui
          </label>

          <label class="flex items-center gap-1 text-sm text-gray-secondary-text">
            <input
              type="radio"
              name="skills"
              value="no"
              v-model="experience.skills"
              class="accent-blue-primary"
            />
            Non
          </label>
        </fieldset>
          <div v-if="experience.skills === 'yes'" class="flex flex-col gap-1 w-full">
          <label for="skillsDetails" class="flex items-center gap-2 text-sm text-gray-secondary-text">
          Si oui, lesquelles ?</label>
            <textarea
            id="skillsDetails"
            v-model="experience.skillsDetails"
            placeholder="La compétence..."
            rows="1"
            class="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"/>
          </div>
        </div>

        <div class="flex flex-col gap-1 w-full">
          <label for="improvement" class="text-sm font-semibold text-gray-secondary-text">
            Que souhaiteriez-vous indiquer à l’IUT pour lui permettre d’améliorer sa formation ou l’insertion professionnelle ?
          </label>
          <textarea
            id="improvement"
            v-model="experience.improvement"
            placeholder="Je souhaiterais..."
            rows="4"
            class="w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <button
        type="submit"
        class="w-full rounded-md bg-blue-primary py-2 text-sm font-medium text-white hover:bg-blue-dark transition"
      >
        Ajouter l'expérience
      </button>
    </form>
  </div>
</template>
