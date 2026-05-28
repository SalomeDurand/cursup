import { mount, flushPromises } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref } from 'vue'
import AlumniDashboardView from '@/views/alumniViews/AlumniDashboardView.vue'
import type { Experience } from '@/stores/useExperiencesPro.ts'

vi.mock('@/types/stage.ts', () => ({
  
}))

vi.mock('@/services/apiService.ts', () => ({
  default: {
    get: vi.fn((endpoint: string) => {
      if (endpoint.startsWith('/api/data/company/resources')) {
        return Promise.resolve([
          {
            company_name: 'Capgemini',
            tutors: 'Mme Dupont',
            start_date: '2024-01-01',
            end_date: '2024-06-30',
            note: 18,
            status: 'Validé',
          },
          {
            company_name: 'Thales',
            tutors: 'M. Martin',
            start_date: '2023-09-01',
            end_date: '2024-01-31',
            note: null,
            status: 'Validé',
          },
          {
            company_name: 'Sopra Steria',
            tutors: 'Mme Leroy',
            start_date: 'Septembre 2023',
            end_date: 'Août 2024',
            note: null,
            status: 'En cours',
          },
        ])
      }
      if (endpoint.startsWith('/api/student/education')) {
        return Promise.resolve([
          {
            etablissement: 'Lycée Victor Hugo',
            type: 'lycee',
            adresse: '12 rue de la République, Paris',
            diplome: 'Baccalauréat',
            option_label: "Sciences de l'Ingénieur",
            mention: '',
            annee: 2020,
          },
          {
            etablissement: 'IUT de Lyon',
            type: 'superieur',
            adresse: null,
            diplome: 'BUT Informatique',
            option_label: 'Réalisation d\'applications',
            mention: 'Très bien',
            annee: 2023,
          },
        ])
      }
      return Promise.resolve([])
    }),
  },
}))

vi.mock('@/stores/userStore.ts', () => ({
  useUserStore: () => ({
    email: 'alumni@example.com',
  }),
}))

vi.mock('@/util.ts', () => ({
  formatDateFR: (date: string) => date,
  mentionClass: (mention: string) => {
    const map: Record<string, string> = {
      'Très bien': 'bg-green-100 text-green-700',
      'Bien': 'bg-blue-100 text-blue-700',
      'Assez bien': 'bg-yellow-100 text-yellow-700',
    }
    return map[mention] ?? ''
  },
}))

vi.mock('vue-toastification', () => ({
  useToast: () => ({ warning: vi.fn(), success: vi.fn() }),
}))

vi.mock('@/components/resultDropDown.vue', () => ({
  default: {
    name: 'ResultDropDown',
    props: ['label'],
    template: '<div><div>{{ label }}</div><slot /></div>',
  },
}))

const mockExperiences = ref<Experience[]>([])
const mockRemoveExperience = vi.fn()

vi.mock('@/stores/useExperiencesPro.ts', () => ({
  useExperiences: () => ({
    experiences: mockExperiences,
    removeExperience: mockRemoveExperience,
  }),
}))

const makeExperience = (overrides: Partial<Experience> = {}): Experience => ({
  id: 1,
  poste: 'Developer',
  entreprise: 'Acme',
  dateDebut: '2024-01-01',
  dateFin: '',
  description: 'Fullstack development',
  skills: 'yes',
  skillsDetails: 'Vue, TypeScript',
  improvement: 'Unit testing',
  ...overrides,
})

const mountComponent = async () => {
  const wrapper = mount(AlumniDashboardView)
  await flushPromises()
  return wrapper
}

describe('AlumniDashboardView — Academic path', () => {
  it('renders the "Parcours académique" heading', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Parcours académique')
  })

  it('renders the Lycée and Études supérieures sections', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Lycée')
    expect(wrapper.text()).toContain('Études supérieures')
  })

  it('displays the school name "Lycée Victor Hugo"', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Lycée Victor Hugo')
  })

  it('displays the diploma "Baccalauréat"', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Baccalauréat')
  })

  it('renders the mention badge "Très bien"', async () => {
    const wrapper = await mountComponent()
    const badges = wrapper.findAll('span.rounded')
    expect(badges.some((b) => b.text() === 'Très bien')).toBe(true)
  })

  it('displays "Sans mention" when mention is an empty string', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Sans mention')
  })

  it('does not render the Address field when it is absent', async () => {
    const wrapper = await mountComponent()
    const occurrences = wrapper.text().match(/Adresse/g)
    expect(occurrences?.length).toBe(1)
  })

  it('does not render the Option field when it is absent', async () => {
    const wrapper = await mountComponent()
    const occurrences = wrapper.text().match(/Option/g)
    expect(occurrences?.length).toBe(2)
  })
})

describe('AlumniDashboardView — Internships (Stages)', () => {
  it('renders the Stages section', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Stages')
  })

  it('displays the company name "Capgemini"', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Capgemini')
  })

  it('displays the grade badge "18/20"', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('/20')
  })

  it('displays the internship supervisor', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Mme Dupont')
  })

  it('displays both internship entries', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Thales')
    expect(wrapper.text()).toContain('M. Martin')
  })
})

describe('AlumniDashboardView — Work-study (Alternances)', () => {
  it('displays the company "Sopra Steria"', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Sopra Steria')
  })

  it('displays the duration of the work-study contract', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('12 mois')
  })

  it('displays the start and end dates', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Septembre 2023')
    expect(wrapper.text()).toContain('Août 2024')
  })

  it('displays the work-study supervisor', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Mme Leroy')
  })
})

describe('AlumniDashboardView — Post-BUT jobs (empty)', () => {
  beforeEach(() => {
    mockExperiences.value = []
  })

  it('shows the empty state message', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Aucune expérience ajoutée pour le moment.')
  })

  it('does not render any job card', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.find('.relative button').exists()).toBe(false)
  })
})

describe('AlumniDashboardView — Post-BUT jobs (with data)', () => {
  beforeEach(() => {
    mockExperiences.value = [makeExperience()]
  })

  it('displays the job title and company', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Developer')
    expect(wrapper.text()).toContain('Acme')
  })

  it('shows the "En cours" badge when dateFin is empty', async () => {
    mockExperiences.value = [makeExperience({ dateFin: '' })]
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('En cours')
  })

  it('does not show "En cours" when dateFin is set', async () => {
    mockExperiences.value = [makeExperience({ dateFin: '2024-12-31' })]
    const wrapper = await mountComponent()
    expect(wrapper.text()).not.toContain('En cours')
  })

  it('displays the job description', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Fullstack development')
  })

  it('displays the skills details', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Vue, TypeScript')
  })

  it('displays the improvement field', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.text()).toContain('Unit testing')
  })

  it('does not render the Description label when description is empty', async () => {
    mockExperiences.value = [makeExperience({ description: '' })]
    const wrapper = await mountComponent()
    expect(wrapper.text()).not.toContain('Description')
  })

  it('does not render the Skills label when skillsDetails is empty', async () => {
    mockExperiences.value = [makeExperience({ skillsDetails: '' })]
    const wrapper = await mountComponent()
    expect(wrapper.text()).not.toContain('Compétences')
  })

  it('does not render the Improvement label when improvement is empty', async () => {
    mockExperiences.value = [makeExperience({ improvement: '' })]
    const wrapper = await mountComponent()
    expect(wrapper.text()).not.toContain('À améliorer')
  })
})

describe('AlumniDashboardView — Delete experience', () => {
  beforeEach(() => {
    mockExperiences.value = [makeExperience({ id: 42 })]
    mockRemoveExperience.mockReset()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  it('renders the delete button ✕', async () => {
    const wrapper = await mountComponent()
    expect(wrapper.find('button').text()).toContain('✕')
  })

  it('calls removeExperience with the correct id after confirmation', async () => {
    const wrapper = await mountComponent()
    await wrapper.find('button').trigger('click')
    await flushPromises()
    expect(mockRemoveExperience).toHaveBeenCalledWith(42)
  })

  it('does not call removeExperience when the user cancels', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    const wrapper = await mountComponent()
    await wrapper.find('button').trigger('click')
    await flushPromises()
    expect(mockRemoveExperience).not.toHaveBeenCalled()
  })

  it('does not call removeExperience when experience has no id', async () => {
    mockExperiences.value = [makeExperience({ id: undefined })]
    const wrapper = await mountComponent()
    await wrapper.find('button').trigger('click')
    await flushPromises()
    expect(mockRemoveExperience).not.toHaveBeenCalled()
  })
})
