import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import { nextTick } from 'vue'
import SurveyEditor from '@/components/survey/SurveyEditor.vue'
import { useSurveyStore, type Survey } from '@/stores/surveyStore'
import { useRoute } from 'vue-router'
import * as surveyValidator from '@/components/survey/surveyValidator'

vi.mock('vue-router', () => ({
  useRoute: vi.fn(),
}))

vi.mock('@/stores/surveyStore')

// Mock global alert - sera remplacé par la validation
global.alert = vi.fn()

describe('SurveyEditor.vue', () => {
  let store: {
    surveys: Survey[]
    saveSurvey: Mock
  }

  const mockSurvey: Survey = {
    id: 1,
    title: 'Existing Survey',
    description: 'Description here',
    targetGroup: 'all', // AJOUTÉ
    questions: [
      { id: 101, type: 'text', label: 'Question 1', required: true },
      { id: 102, type: 'radio', label: 'Question 2', required: false, options: ['A', 'B'] },
    ],
  }

  beforeEach(() => {
    vi.resetAllMocks()
    vi.clearAllMocks()

    store = {
      surveys: [mockSurvey],
      saveSurvey: vi.fn(),
    }
    ;(useSurveyStore as unknown as Mock).mockReturnValue(store)
  })

  describe('Create mode (no ID)', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({ params: {} })
    })

    it('renders in create mode with correct title', () => {
      const wrapper = mount(SurveyEditor)
      expect(wrapper.text()).toContain('Créer un questionnaire')
    })

    it('initializes with empty survey', () => {
      const wrapper = mount(SurveyEditor)

      const titleInput = wrapper.find('input[placeholder*="Évaluation"]')
      expect((titleInput.element as HTMLInputElement).value).toBe('')
    })

    it('displays "Créer" button in create mode', () => {
      const wrapper = mount(SurveyEditor)

      const saveButton = wrapper.find('.btn-primary')
      expect(saveButton.text()).toBe('Créer')
    })
  })

  describe('Edit mode (with ID)', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({ params: { id: '1' } })
    })

    it('renders in edit mode with correct title', () => {
      const wrapper = mount(SurveyEditor)
      expect(wrapper.text()).toContain('Éditer le questionnaire')
    })

    it('loads existing survey data', async () => {
      const wrapper = mount(SurveyEditor)
      await nextTick()

      const titleInput = wrapper.find('input[placeholder*="Évaluation"]')
      expect((titleInput.element as HTMLInputElement).value).toBe('Existing Survey')

      const descriptionTextarea = wrapper.find('textarea')
      expect((descriptionTextarea.element as HTMLTextAreaElement).value).toBe('Description here')
    })

    it('displays correct number of questions', async () => {
      const wrapper = mount(SurveyEditor)
      await nextTick()

      expect(wrapper.text()).toContain('Question n° 1')
      expect(wrapper.text()).toContain('Question n° 2')
    })

    it('displays "Mettre à jour" button in edit mode', () => {
      const wrapper = mount(SurveyEditor)

      const saveButton = wrapper.find('.btn-primary')
      expect(saveButton.text()).toBe('Mettre à jour')
    })
  })

  describe('Title and description', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({ params: {} })
    })

    it('updates title when typing', async () => {
      const wrapper = mount(SurveyEditor)

      const titleInput = wrapper.find('input[placeholder*="Évaluation"]')
      await titleInput.setValue('New Survey Title')

      expect((titleInput.element as HTMLInputElement).value).toBe('New Survey Title')
    })

    it('updates description when typing', async () => {
      const wrapper = mount(SurveyEditor)

      const descriptionTextarea = wrapper.find('textarea')
      await descriptionTextarea.setValue('New description')

      expect((descriptionTextarea.element as HTMLTextAreaElement).value).toBe('New description')
    })
  })

  describe('Adding questions', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({ params: {} })
    })

    it('adds text question when clicking + Texte', async () => {
      const wrapper = mount(SurveyEditor)

      const addTextButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('+ Texte') && !btn.text().includes('long')
      )
      await addTextButton?.trigger('click')
      await nextTick()

      expect(wrapper.text()).toContain('Question n° 1')
    })

    it('adds textarea question when clicking + Texte long', async () => {
      const wrapper = mount(SurveyEditor)

      const addTextareaButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('+ Texte long')
      )
      await addTextareaButton?.trigger('click')
      await nextTick()

      expect(wrapper.text()).toContain('Question n° 1')

      // MODIFIÉ: Le premier select est maintenant celui du groupe ciblé
      // Il faut trouver le select du type de question
      const selects = wrapper.findAll('select')
      const questionTypeSelect = selects.find(s => {
        const options = Array.from(s.element.options).map(o => o.value)
        return options.includes('textarea')
      })
      expect(questionTypeSelect).toBeDefined()
      expect((questionTypeSelect!.element as HTMLSelectElement).value).toBe('textarea')
    })

    it('adds radio question with default options', async () => {
      const wrapper = mount(SurveyEditor)

      const addRadioButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('+ Choix unique')
      )
      await addRadioButton?.trigger('click')
      await nextTick()

      // Chercher "Options" dans la zone de la question, pas dans tout le composant
      const questionDivs = wrapper.findAll('[class*="border-gray-border rounded-lg"]')
      const hasOptions = questionDivs.some(div => div.text().includes('Options'))
      expect(hasOptions).toBe(true)
    })

    it('adds checkbox question with default options', async () => {
      const wrapper = mount(SurveyEditor)

      const addCheckboxButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('+ Choix multiple')
      )
      await addCheckboxButton?.trigger('click')
      await nextTick()

      const questionDivs = wrapper.findAll('[class*="border-gray-border rounded-lg"]')
      const hasOptions = questionDivs.some(div => div.text().includes('Options'))
      expect(hasOptions).toBe(true)
    })

    it('adds multiple questions sequentially', async () => {
      const wrapper = mount(SurveyEditor)

      const addTextButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('+ Texte') && !btn.text().includes('long')
      )
      await addTextButton?.trigger('click')
      await addTextButton?.trigger('click')
      await nextTick()

      expect(wrapper.text()).toContain('Question n° 1')
      expect(wrapper.text()).toContain('Question n° 2')
    })
  })

  describe('Removing questions', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({ params: { id: '1' } })
    })

    it('removes question when clicking Supprimer', async () => {
      const wrapper = mount(SurveyEditor)
      await nextTick()

      const deleteButtons = wrapper.findAll('button').filter(btn =>
        btn.text().includes('Supprimer')
      )

      expect(deleteButtons.length).toBe(2)
      await deleteButtons[0].trigger('click')
      await nextTick()

      const remainingDeleteButtons = wrapper.findAll('button').filter(btn =>
        btn.text().includes('Supprimer')
      )
      expect(remainingDeleteButtons.length).toBe(1)
    })
  })

  describe('Changing question types', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({ params: {} })
    })

    it('shows options when changing to radio', async () => {
      const wrapper = mount(SurveyEditor)

      const addTextButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('+ Texte') && !btn.text().includes('long')
      )
      await addTextButton?.trigger('click')
      await nextTick()

      // Trouver le select du type de question
      const selects = wrapper.findAll('select')
      const questionTypeSelect = selects.find(s => {
        const options = Array.from(s.element.options).map(o => o.value)
        return options.includes('text') && options.includes('radio')
      })

      await questionTypeSelect?.setValue('radio')
      await nextTick()

      const questionDivs = wrapper.findAll('[class*="border-gray-border rounded-lg"]')
      const hasOptions = questionDivs.some(div => div.text().includes('Options'))
      expect(hasOptions).toBe(true)
      expect(wrapper.text()).toContain('+ Ajouter une option')
    })

    it('hides options when changing from radio to text', async () => {
      const wrapper = mount(SurveyEditor)

      const addRadioButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('+ Choix unique')
      )
      await addRadioButton?.trigger('click')
      await nextTick()

      // Vérifier que Options est présent
      let questionDivs = wrapper.findAll('[class*="border-gray-border rounded-lg"]')
      let hasOptions = questionDivs.some(div => div.text().includes('Options'))
      expect(hasOptions).toBe(true)

      // Changer pour text
      const selects = wrapper.findAll('select')
      const questionTypeSelect = selects.find(s => {
        const options = Array.from(s.element.options).map(o => o.value)
        return options.includes('text') && options.includes('radio')
      })
      await questionTypeSelect?.setValue('text')
      await nextTick()

      // Vérifier que Options n'est plus dans la zone de question
      questionDivs = wrapper.findAll('[class*="border-gray-border rounded-lg"]')
      hasOptions = questionDivs.some(div => div.text().includes('Options'))
      // Options devrait toujours apparaître pour le select du groupe, mais pas pour la question
      const optionsInQuestionArea = wrapper.findAll('label').filter(label =>
        label.text() === 'Options' &&
        label.element.closest('[class*="mb-4"]')?.textContent?.includes('Question n°')
      )
      expect(optionsInQuestionArea.length).toBe(0)
    })
  })

  describe('Managing options', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({ params: {} })
    })

    it('adds option when clicking + Ajouter une option', async () => {
      const wrapper = mount(SurveyEditor)

      const addRadioButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('+ Choix unique')
      )
      await addRadioButton?.trigger('click')
      await nextTick()

      const initialOptionInputs = wrapper.findAll('input[placeholder^="Option"]')
      const initialCount = initialOptionInputs.length

      const addOptionButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('+ Ajouter une option')
      )
      await addOptionButton?.trigger('click')
      await nextTick()

      const newOptionInputs = wrapper.findAll('input[placeholder^="Option"]')
      expect(newOptionInputs.length).toBe(initialCount + 1)
    })
  })

  describe('Required checkbox', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({ params: {} })
    })

    it('toggles required checkbox', async () => {
      const wrapper = mount(SurveyEditor)

      const addTextButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('+ Texte') && !btn.text().includes('long')
      )
      await addTextButton?.trigger('click')
      await nextTick()

      // Trouver la checkbox "Obligatoire" (pas celle du groupe ciblé)
      const checkboxes = wrapper.findAll('input[type="checkbox"]')
      const requiredCheckbox = checkboxes.find(cb => {
        const label = cb.element.closest('label')
        return label?.textContent?.includes('Obligatoire')
      })

      expect(requiredCheckbox).toBeDefined()
      expect((requiredCheckbox!.element as HTMLInputElement).checked).toBe(false)

      await requiredCheckbox!.setValue(true)
      expect((requiredCheckbox!.element as HTMLInputElement).checked).toBe(true)
    })
  })

  describe('Saving survey', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({ params: {} })
    })

    // MODIFIÉ: On utilise maintenant validateSurveyCreation au lieu d'alert
    it('shows validation errors when trying to save without title', async () => {
      const wrapper = mount(SurveyEditor)

      // Mock la validation pour qu'elle échoue
      const validateSpy = vi.spyOn(surveyValidator, 'validateSurveyCreation')
      validateSpy.mockReturnValue({
        valid: false,
        errors: ['Le titre du questionnaire est obligatoire']
      })

      const saveButton = wrapper.find('.btn-primary')
      await saveButton.trigger('click')
      await nextTick()

      // Vérifier que l'erreur s'affiche dans le template
      expect(wrapper.text()).toContain('Le titre du questionnaire est obligatoire')
      expect(store.saveSurvey).not.toHaveBeenCalled()

      validateSpy.mockRestore()
    })

    // MODIFIÉ: Besoin de mocker la validation pour qu'elle réussisse
    it('calls saveSurvey and emits cancel when title is provided', async () => {
      const wrapper = mount(SurveyEditor)

      // Mock la validation pour qu'elle réussisse
      const validateSpy = vi.spyOn(surveyValidator, 'validateSurveyCreation')
      validateSpy.mockReturnValue({
        valid: true,
        errors: []
      })

      const titleInput = wrapper.find('input[placeholder*="Évaluation"]')
      await titleInput.setValue('My Survey')
      await nextTick()

      const saveButton = wrapper.find('.btn-primary')
      await saveButton.trigger('click')
      await nextTick()

      expect(store.saveSurvey).toHaveBeenCalled()
      expect(wrapper.emitted('cancel')).toBeTruthy()

      validateSpy.mockRestore()
    })

    // MODIFIÉ: Vérifier que targetGroup est inclus dans le survey sauvegardé
    it('saves survey with all question data', async () => {
      const wrapper = mount(SurveyEditor)

      // Mock la validation pour qu'elle réussisse
      const validateSpy = vi.spyOn(surveyValidator, 'validateSurveyCreation')
      validateSpy.mockReturnValue({
        valid: true,
        errors: []
      })

      const titleInput = wrapper.find('input[placeholder*="Évaluation"]')
      await titleInput.setValue('Complete Survey')

      const descriptionTextarea = wrapper.find('textarea')
      await descriptionTextarea.setValue('Test description')

      const addTextButton = wrapper.findAll('button').find(btn =>
        btn.text().includes('+ Texte') && !btn.text().includes('long')
      )
      await addTextButton?.trigger('click')
      await nextTick()

      const saveButton = wrapper.find('.btn-primary')
      await saveButton.trigger('click')
      await nextTick()

      expect(store.saveSurvey).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Complete Survey',
          description: 'Test description',
          targetGroup: 'all', // AJOUTÉ
          questions: expect.arrayContaining([
            expect.objectContaining({
              type: 'text',
            })
          ])
        })
      )

      validateSpy.mockRestore()
    })
  })

  describe('Cancel functionality', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({ params: {} })
    })

    it('emits cancel event when clicking Annuler', async () => {
      const wrapper = mount(SurveyEditor)

      const cancelButton = wrapper.find('.btn-secondary')
      await cancelButton.trigger('click')

      expect(wrapper.emitted('cancel')).toBeTruthy()
    })

    it('does not save when canceling', async () => {
      const wrapper = mount(SurveyEditor)

      const titleInput = wrapper.find('input[placeholder*="Évaluation"]')
      await titleInput.setValue('Should not be saved')

      const cancelButton = wrapper.find('.btn-secondary')
      await cancelButton.trigger('click')

      expect(store.saveSurvey).not.toHaveBeenCalled()
    })
  })

  describe('Data isolation', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({ params: { id: '1' } })
    })

    it('does not modify store data directly', async () => {
      const wrapper = mount(SurveyEditor)
      await nextTick()

      const originalTitle = mockSurvey.title

      const titleInput = wrapper.find('input[placeholder*="Évaluation"]')
      await titleInput.setValue('Modified Title')
      await nextTick()

      expect(mockSurvey.title).toBe(originalTitle)
    })
  })
})
