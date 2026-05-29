import { ref, onMounted } from 'vue'

export type Experience = {
  id?: number
  poste: string
  entreprise: string
  dateDebut: string
  description: string
  skills: 'yes' | 'no'
  skillsDetails: string
  improvement: string
  dateFin: string
}

export type ExperienceFromAPI = {
  id: number
  job_title: string
  company_name: string
  start_date: string
  end_date?: string | null
  description?: string | null
  skills_details?: string | null
  improvement?: string | null
}

const experiences = ref<Experience[]>([])

export function useExperiences() {
  const getHeaders = () => {
    const token = localStorage.getItem('token')

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
    return headers
  }

  async function fetchExperiences() {
    const res = await fetch(import.meta.env.VITE_API_URL + '/experiences/get_experiences', {
      headers: getHeaders(),
    })
    if (!res.ok) {
      console.error('Failed to fetch experiences')
      return
    }
    const data = await res.json()

    experiences.value = data.map((exp: ExperienceFromAPI) => ({
      id: exp.id,
      poste: exp.job_title,
      entreprise: exp.company_name,
      dateDebut: exp.start_date,
      dateFin: exp.end_date ?? '',
      description: exp.description ?? '',
      skills: 'yes',
      skillsDetails: exp.skills_details ?? '',
      improvement: exp.improvement ?? '',
    }))
  }

  async function addExperience(exp: Experience) {
    await fetch(import.meta.env.VITE_API_URL + '/experiences/add_experience/', {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({
        company_name: exp.entreprise,
        job_title: exp.poste,
        start_date: exp.dateDebut,
        end_date: exp.dateFin !== '' ? exp.dateFin : null,
        description: exp.description !== '' ? exp.description : null,
        skills_details: exp.skillsDetails !== '' ? exp.skillsDetails : null,
        improvement: exp.improvement !== '' ? exp.improvement : null,
      }),
    })

    await fetchExperiences()
  }

  async function removeExperience(id: number) {
    await fetch(import.meta.env.VITE_API_URL + '/experiences/' + id, {
      method: 'DELETE',
      headers: getHeaders(),
    })

    await fetchExperiences()
  }

  onMounted(fetchExperiences)

  return {
    experiences,
    addExperience,
    removeExperience,
    fetchExperiences,
  }
}
