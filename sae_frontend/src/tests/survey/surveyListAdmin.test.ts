import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import SurveyListAdmin from '@/components/survey/SurveyListAdmin.vue'
import SurveyCard from '@/components/survey/SurveyCard.vue'
import { useSurveyStore, type Survey } from '@/stores/surveyStore'

vi.mock('@/stores/surveyStore')

describe('SurveyListAdmin.vue', () => {
  let store: {
    surveys: Survey[]
  }

  const mockSurveys: Survey[] = [
    {
      id: 1,
      title: 'Survey 1',
      description: 'Description 1',
      targetGroup: 'L1',
      questions: [
        { id: 101, type: 'text', label: 'Q1', required: true },
      ],
    },
    {
      id: 2,
      title: 'Survey 2',
      description: 'Description 2',
      targetGroup: 'M2',
      questions: [
        { id: 201, type: 'radio', label: 'Q2', required: false, options: ['A', 'B'] },
      ],
    },
    {
      id: 3,
      title: 'Survey 3',
      description: 'Description 3',
      targetGroup: 'M2',
      questions: [
        { id: 301, type: 'checkbox', label: 'Q3', required: true, options: ['X', 'Y'] },
      ],
    },
  ]


  beforeEach(() => {
    vi.resetAllMocks()
  })

  describe('Rendering with surveys', () => {
    beforeEach(() => {
      store = {
        surveys: mockSurveys,
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(store)
    })

    it('renders the title', () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      expect(wrapper.text()).toContain('Mes questionnaires')
    })

    it('renders all survey cards', () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const cards = wrapper.findAllComponents(SurveyCard)
      expect(cards).toHaveLength(3)
    })

    it('passes correct survey data to each card', () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const cards = wrapper.findAllComponents(SurveyCard)
      expect(cards[0].props('survey')).toEqual(mockSurveys[0])
      expect(cards[1].props('survey')).toEqual(mockSurveys[1])
      expect(cards[2].props('survey')).toEqual(mockSurveys[2])
    })

    it('renders Éditer button for each survey', () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const editButtons = wrapper.findAll('button').filter(btn =>
        btn.text() === 'Éditer'
      )
      expect(editButtons).toHaveLength(3)
    })

    it('renders Supprimer button for each survey', () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const deleteButtons = wrapper.findAll('button').filter(btn =>
        btn.text() === 'Supprimer'
      )
      expect(deleteButtons).toHaveLength(3)
    })

    it('does not show empty state message when surveys exist', () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      expect(wrapper.text()).not.toContain('Aucun questionnaire créé')
    })
  })

  describe('Empty state', () => {
    beforeEach(() => {
      store = {
        surveys: [],
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(store)
    })

    it('shows empty state message when no surveys', () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      expect(wrapper.text()).toContain('Aucun questionnaire créé')
    })

    it('does not render any survey cards when empty', () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const cards = wrapper.findAllComponents(SurveyCard)
      expect(cards).toHaveLength(0)
    })

    it('does not render Éditer or Supprimer buttons when empty', () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const buttons = wrapper.findAll('button')
      expect(buttons).toHaveLength(0)
    })
  })

  describe('Edit functionality', () => {
    beforeEach(() => {
      store = {
        surveys: mockSurveys,
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(store)
    })

    it('emits edit event with correct survey when Éditer is clicked', async () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const editButtons = wrapper.findAll('button').filter(btn =>
        btn.text() === 'Éditer'
      )
      await editButtons[0].trigger('click')

      expect(wrapper.emitted('edit')).toBeTruthy()
      expect(wrapper.emitted('edit')?.[0]).toEqual([mockSurveys[0]])
    })

    it('emits edit event for the correct survey when multiple exist', async () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const editButtons = wrapper.findAll('button').filter(btn =>
        btn.text() === 'Éditer'
      )

      // Click on second survey's edit button
      await editButtons[1].trigger('click')

      expect(wrapper.emitted('edit')?.[0]).toEqual([mockSurveys[1]])
    })
  })

  describe('Delete functionality', () => {
    beforeEach(() => {
      store = {
        surveys: mockSurveys,
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(store)
    })

    it('emits delete event with correct id when Supprimer is clicked', async () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const deleteButtons = wrapper.findAll('button').filter(btn =>
        btn.text() === 'Supprimer'
      )
      await deleteButtons[0].trigger('click')

      expect(wrapper.emitted('delete')).toBeTruthy()
      expect(wrapper.emitted('delete')?.[0]).toEqual([1])
    })

    it('emits delete event for the correct survey when multiple exist', async () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const deleteButtons = wrapper.findAll('button').filter(btn =>
        btn.text() === 'Supprimer'
      )

      await deleteButtons[2].trigger('click')

      expect(wrapper.emitted('delete')?.[0]).toEqual([3])
    })

    it('does not emit delete event when survey has no id', async () => {
      const surveyWithoutId: Survey = {
        title: 'No ID Survey',
        description: 'No ID',
        targetGroup: 'M2',
        questions: [],
      }

      store = {
        surveys: [surveyWithoutId],
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(store)

      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const deleteButton = wrapper.find('button')
      await deleteButton.trigger('click')

      expect(wrapper.emitted('delete')).toBeFalsy()
    })
  })

  describe('Reactivity', () => {
    it('re-renders when store returns different surveys', async () => {
      // First render with empty surveys
      store = {
        surveys: [],
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(store)

      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      expect(wrapper.text()).toContain('Aucun questionnaire créé')
      expect(wrapper.findAllComponents(SurveyCard)).toHaveLength(0)

      store.surveys = mockSurveys

      const wrapper2 = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      expect(wrapper2.text()).not.toContain('Aucun questionnaire créé')
      expect(wrapper2.findAllComponents(SurveyCard)).toHaveLength(3)
    })
  })

  describe('List rendering', () => {
    beforeEach(() => {
      store = {
        surveys: mockSurveys,
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(store)
    })

    it('uses survey id as key for v-for', () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const cards = wrapper.findAllComponents(SurveyCard)

      expect(cards[0].props('survey').id).toBe(1)
      expect(cards[1].props('survey').id).toBe(2)
      expect(cards[2].props('survey').id).toBe(3)
    })
  })

  describe('Single survey', () => {
    beforeEach(() => {
      store = {
        surveys: [mockSurveys[0]],
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(store)
    })

    it('renders correctly with only one survey', () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const cards = wrapper.findAllComponents(SurveyCard)
      expect(cards).toHaveLength(1)
      expect(wrapper.text()).not.toContain('Aucun questionnaire créé')
    })

    it('emits correct events for single survey', async () => {
      const wrapper = mount(SurveyListAdmin, {
        global: {
          components: { SurveyCard },
        },
      })

      const editButton = wrapper.findAll('button').find(btn =>
        btn.text() === 'Éditer'
      )
      await editButton?.trigger('click')

      expect(wrapper.emitted('edit')?.[0]).toEqual([mockSurveys[0]])
    })
  })
})
