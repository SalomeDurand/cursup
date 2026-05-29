import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useExperiences, type ExperienceFromAPI } from '@/stores/useExperiencesPro.ts'

function mockFetch(data: unknown) {
  return vi.fn().mockResolvedValue({
    ok: true, 
    json: () => Promise.resolve(data)
  } as Response)
}

describe('useExperiences', () => {

  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('fetches and formats experiences correctly', async () => {

    const mockData: ExperienceFromAPI[] = [
      {
        id: 1,
        job_title: 'Développeur',
        company_name: 'ACME',
        start_date: '2024-01-01',
        end_date: null,
        description: 'Dev job',
        skills_details: 'Vue',
        improvement: 'Teamwork'
      }
    ]

    global.fetch = mockFetch(mockData)

    const { experiences, fetchExperiences } = useExperiences()

    await fetchExperiences()

    expect(experiences.value.length).toBe(1)
    expect(experiences.value[0].poste).toBe('Développeur')
    expect(experiences.value[0].entreprise).toBe('ACME')
  })

  it('adds an experience', async () => {

    global.fetch = mockFetch([])

    const { addExperience } = useExperiences()

    await addExperience({
      poste: 'Dev',
      entreprise: 'Test',
      dateDebut: '2024-01-01',
      dateFin: '',
      description: '',
      skills: 'yes',
      skillsDetails: '',
      improvement: ''
    })

    expect(fetch).toHaveBeenCalled()
  })

  it('removes an experience', async () => {

    global.fetch = mockFetch([])

    const { removeExperience } = useExperiences()

    await removeExperience(1)

    expect(fetch).toHaveBeenCalledWith(
      `${import.meta.env.VITE_API_URL}/experiences/1`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )
  })
})
