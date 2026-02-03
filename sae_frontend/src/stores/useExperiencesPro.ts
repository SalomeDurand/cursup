import { ref } from 'vue'

export type Experience = {
  poste: string
  entreprise: string
  dateDebut: string
  description: string
  skills: 'yes' | 'no'
  skillsDetails: string
  improvement: string,
  dateFin: string
}

const experiences = ref<Experience[]>([])

export function useExperiences() {
  const addExperience = (exp: Experience) => {
    experiences.value.push({ ...exp })
  }

  return {
    experiences,
    addExperience,
  }
}
