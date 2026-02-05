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

async function fetchExperiences() {
  const res = await fetch('http://localhost:8000/experiences/')
  experiences.value = await res.json()
}

export function useExperiences() {
  async function addExperience(exp: Experience) {
    const res = await fetch('http://localhost:8000/experiences/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        company_name: exp.entreprise,
        job_title: exp.poste,
        start_date: exp.dateDebut,
        end_date: exp.dateFin,
        description: exp.description,
      }),
    })
    const newExp = await res.json()
    experiences.value.push(newExp)
  }

  async function removeExperience(id: number) {
    await fetch(`http://localhost:8000/experiences/${id}`, {
      method: 'DELETE',
    })

    await fetchExperiences()
  }

  return {
    experiences,
    addExperience,
    removeExperience,
  }
}
