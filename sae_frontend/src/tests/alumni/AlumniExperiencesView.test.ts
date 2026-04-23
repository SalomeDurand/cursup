import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import AlumniExperiencesView from '@/views/alumniViews/AlumniExperiencesView.vue'

const mockAddExperience = vi.fn()
const mockToastSuccess = vi.fn()
const mockToastError = vi.fn()

vi.mock('@/stores/useExperiencesPro.ts', () => ({
  useExperiences: () => ({
    addExperience: mockAddExperience,
  }),
}))

vi.mock('vue-toastification', () => ({
  useToast: () => ({
    success: mockToastSuccess,
    error: mockToastError,
  }),
}))

describe('AlumniExperiencesView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAddExperience.mockResolvedValue(undefined)
    mockToastError.mockResolvedValue(undefined)
  })

  const createWrapper = () => mount(AlumniExperiencesView)

  describe('Initial Render', () => {
    it('should render the component', () => {
      expect(createWrapper().exists()).toBe(true)
    })

    it('should render the form title', () => {
      expect(createWrapper().text()).toContain('Ajouter une expérience professionnelle')
    })

    it('should render the poste input', () => {
      expect(createWrapper().find('#poste').exists()).toBe(true)
    })

    it('should render the entreprise input', () => {
      expect(createWrapper().find('#entreprise').exists()).toBe(true)
    })

    it('should render the dateDebut input', () => {
      expect(createWrapper().find('#dateDebut').exists()).toBe(true)
    })

    it('should render the dateFin input', () => {
      expect(createWrapper().find('#dateFin').exists()).toBe(true)
    })

    it('should render the description textarea', () => {
      expect(createWrapper().find('#description').exists()).toBe(true)
    })

    it('should render the improvement textarea', () => {
      expect(createWrapper().find('#improvement').exists()).toBe(true)
    })

    it('should render the submit button', () => {
      const btn = createWrapper().find('button[type="submit"]')
      expect(btn.exists()).toBe(true)
      expect(btn.text()).toContain("Ajouter l'expérience")
    })

    it('should render the skills radio buttons', () => {
      const radios = createWrapper().findAll('input[type="radio"]')
      expect(radios).toHaveLength(2)
    })
  })

  describe('Default Values', () => {
    it('should initialize poste as empty string', () => {
      const input = createWrapper().find('#poste')
      expect((input.element as HTMLInputElement).value).toBe('')
    })

    it('should initialize entreprise as empty string', () => {
      const input = createWrapper().find('#entreprise')
      expect((input.element as HTMLInputElement).value).toBe('')
    })

    it('should initialize skills as "yes" by default', () => {
      const radios = createWrapper().findAll('input[type="radio"]')
      const yesRadio = radios.find((r) => (r.element as HTMLInputElement).value === 'yes')
      expect((yesRadio!.element as HTMLInputElement).checked).toBe(true)
    })

    it('should show skillsDetails textarea when skills is "yes"', () => {
      expect(createWrapper().find('#skillsDetails').exists()).toBe(true)
    })
  })

  describe('Form Inputs', () => {
    it('should update poste value on input', async () => {
      const wrapper = createWrapper()
      await wrapper.find('#poste').setValue('Développeur Frontend')
      expect((wrapper.find('#poste').element as HTMLInputElement).value).toBe('Développeur Frontend')
    })

    it('should update entreprise value on input', async () => {
      const wrapper = createWrapper()
      await wrapper.find('#entreprise').setValue('Microsoft')
      expect((wrapper.find('#entreprise').element as HTMLInputElement).value).toBe('Microsoft')
    })

    it('should update dateDebut value on input', async () => {
      const wrapper = createWrapper()
      await wrapper.find('#dateDebut').setValue('2024-01-01')
      expect((wrapper.find('#dateDebut').element as HTMLInputElement).value).toBe('2024-01-01')
    })

    it('should update dateFin value on input', async () => {
      const wrapper = createWrapper()
      await wrapper.find('#dateFin').setValue('2024-06-30')
      expect((wrapper.find('#dateFin').element as HTMLInputElement).value).toBe('2024-06-30')
    })

    it('should update description value on input', async () => {
      const wrapper = createWrapper()
      await wrapper.find('#description').setValue('À ce poste, je développais...')
      expect((wrapper.find('#description').element as HTMLTextAreaElement).value).toBe('À ce poste, je développais...')
    })

    it('should update improvement value on input', async () => {
      const wrapper = createWrapper()
      await wrapper.find('#improvement').setValue('Je souhaiterais plus de projets.')
      expect((wrapper.find('#improvement').element as HTMLTextAreaElement).value).toBe('Je souhaiterais plus de projets.')
    })
  })

  describe('Skills Radio Buttons', () => {
    it('should show skillsDetails textarea when skills is "yes"', () => {
      expect(createWrapper().find('#skillsDetails').exists()).toBe(true)
    })

    it('should hide skillsDetails textarea when skills is "no"', async () => {
      const wrapper = createWrapper()
      const noRadio = wrapper.findAll('input[type="radio"]').find(
        (r) => (r.element as HTMLInputElement).value === 'no'
      )
      await noRadio!.setValue('no')
      await flushPromises()
      expect(wrapper.find('#skillsDetails').exists()).toBe(false)
    })

    it('should show skillsDetails textarea again when switching back to "yes"', async () => {
      const wrapper = createWrapper()
      const radios = wrapper.findAll('input[type="radio"]')
      const noRadio = radios.find((r) => (r.element as HTMLInputElement).value === 'no')
      const yesRadio = radios.find((r) => (r.element as HTMLInputElement).value === 'yes')

      await noRadio!.setValue('no')
      await flushPromises()
      expect(wrapper.find('#skillsDetails').exists()).toBe(false)

      await yesRadio!.setValue('yes')
      await flushPromises()
      expect(wrapper.find('#skillsDetails').exists()).toBe(true)
    })

    it('should update skillsDetails value on input', async () => {
      const wrapper = createWrapper()
      await wrapper.find('#skillsDetails').setValue('La compétence en Vue.js')
      expect((wrapper.find('#skillsDetails').element as HTMLTextAreaElement).value).toBe('La compétence en Vue.js')
    })
  })

  describe('Form Submission', () => {
    const fillForm = async (wrapper: ReturnType<typeof createWrapper>) => {
      await wrapper.find('#poste').setValue('Développeur')
      await wrapper.find('#entreprise').setValue('Google')
      await wrapper.find('#dateDebut').setValue('2024-01-01')
      await wrapper.find('#description').setValue('Description du poste')
    }

    it('should call addExperience on form submit', async () => {
      const wrapper = createWrapper()
      await fillForm(wrapper)
      await wrapper.find('form').trigger('submit')
      await flushPromises()
      expect(mockAddExperience).toHaveBeenCalledOnce()
    })

    it('should call addExperience with correct data', async () => {
      const wrapper = createWrapper()
      await wrapper.find('#poste').setValue('Développeur')
      await wrapper.find('#entreprise').setValue('Google')
      await wrapper.find('#dateDebut').setValue('2024-01-01')
      await wrapper.find('#description').setValue('Description')
      await wrapper.find('form').trigger('submit')
      await flushPromises()

      expect(mockAddExperience).toHaveBeenCalledWith(
        expect.objectContaining({
          poste: 'Développeur',
          entreprise: 'Google',
          dateDebut: '2024-01-01',
          description: 'Description',
        })
      )
    })

    it('should show toast success after submission', async () => {
      const wrapper = createWrapper()
      await fillForm(wrapper)
      await wrapper.find('form').trigger('submit')
      await flushPromises()
      expect(mockToastSuccess).toHaveBeenCalledOnce()
    })

    it('should include poste and entreprise in toast message', async () => {
      const wrapper = createWrapper()
      await wrapper.find('#poste').setValue('Développeur')
      await wrapper.find('#entreprise').setValue('Google')
      await wrapper.find('#dateDebut').setValue('2024-01-01')
      await wrapper.find('form').trigger('submit')
      await flushPromises()

      const toastArg = mockToastSuccess.mock.calls[0][0] as string
      expect(toastArg).toContain('Développeur')
      expect(toastArg).toContain('Google')
    })

    it('should reset form after submission', async () => {
      const wrapper = createWrapper()
      await wrapper.find('#poste').setValue('Développeur')
      await wrapper.find('#entreprise').setValue('Google')
      await wrapper.find('#dateDebut').setValue('2024-01-01')
      await wrapper.find('form').trigger('submit')
      await flushPromises()

      expect((wrapper.find('#poste').element as HTMLInputElement).value).toBe('')
      expect((wrapper.find('#entreprise').element as HTMLInputElement).value).toBe('')
      expect((wrapper.find('#dateDebut').element as HTMLInputElement).value).toBe('')
    })

    it('should reset skills to "yes" after submission', async () => {
      const wrapper = createWrapper()
      const noRadio = wrapper.findAll('input[type="radio"]').find(
        (r) => (r.element as HTMLInputElement).value === 'no'
      )
      await noRadio!.setValue('no')
      await wrapper.find('#poste').setValue('Dev')
      await wrapper.find('#entreprise').setValue('Corp')
      await wrapper.find('#dateDebut').setValue('2024-01-01')
      await wrapper.find('form').trigger('submit')
      await flushPromises()

      const radios = wrapper.findAll('input[type="radio"]')
      const yesRadio = radios.find((r) => (r.element as HTMLInputElement).value === 'yes')
      expect((yesRadio!.element as HTMLInputElement).checked).toBe(true)
    })
  })

  describe('Layout Structure', () => {
    it('should have main container with correct classes', () => {
      const container = createWrapper().find('div.flex-1.bg-white')
      expect(container.exists()).toBe(true)
    })

    it('should have a form element', () => {
      expect(createWrapper().find('form').exists()).toBe(true)
    })

    it('should have a horizontal separator', () => {
      expect(createWrapper().find('hr').exists()).toBe(true)
    })

    it('should have labels for all inputs', () => {
      const labels = createWrapper().findAll('label')
      expect(labels.length).toBeGreaterThan(0)
    })
  })

  describe('Accessibility', () => {
    it('poste input should have correct type', () => {
      const input = createWrapper().find('#poste')
      expect((input.element as HTMLInputElement).type).toBe('text')
    })

    it('entreprise input should have correct type', () => {
      const input = createWrapper().find('#entreprise')
      expect((input.element as HTMLInputElement).type).toBe('text')
    })

    it('dateDebut input should have correct type', () => {
      const input = createWrapper().find('#dateDebut')
      expect((input.element as HTMLInputElement).type).toBe('date')
    })

    it('dateFin input should have correct type', () => {
      const input = createWrapper().find('#dateFin')
      expect((input.element as HTMLInputElement).type).toBe('date')
    })

    it('submit button should have type submit', () => {
      const btn = createWrapper().find('button[type="submit"]')
      expect((btn.element as HTMLButtonElement).type).toBe('submit')
    })
  })

  describe('Edge Cases', () => {
    it('should handle addExperience rejection gracefully', async () => {
      mockAddExperience.mockRejectedValueOnce(new Error('API error'))
      const wrapper = createWrapper()
      await wrapper.find('#poste').setValue('Dev')
      await wrapper.find('#entreprise').setValue('Corp')
      await wrapper.find('#dateDebut').setValue('2024-01-01')
      await wrapper.find('form').trigger('submit')
      await flushPromises()

      expect(mockToastError).toHaveBeenCalledOnce()
      expect(mockToastSuccess).not.toHaveBeenCalled()
    })

    it('should handle empty dateFin (optional field)', async () => {
      const wrapper = createWrapper()
      await wrapper.find('#poste').setValue('Dev')
      await wrapper.find('#entreprise').setValue('Corp')
      await wrapper.find('#dateDebut').setValue('2024-01-01')
      await wrapper.find('form').trigger('submit')
      await flushPromises()

      expect(mockAddExperience).toHaveBeenCalledWith(
        expect.objectContaining({ dateFin: '' })
      )
    })

    it('should handle multiple successive submissions', async () => {
      const wrapper = createWrapper()

      for (let i = 0; i < 3; i++) {
        await wrapper.find('#poste').setValue(`Poste ${i}`)
        await wrapper.find('#entreprise').setValue(`Entreprise ${i}`)
        await wrapper.find('#dateDebut').setValue('2024-01-01')
        await wrapper.find('form').trigger('submit')
        await flushPromises()
      }

      expect(mockAddExperience).toHaveBeenCalledTimes(3)
      expect(mockToastSuccess).toHaveBeenCalledTimes(3)
    })
  })
})
