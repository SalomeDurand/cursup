import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import SurveyResults from '@/components/survey/SurveyResult.vue'
import { useSurveyStore, type Survey, type Answer } from '@/stores/surveyStore'
import type { ComponentPublicInstance } from 'vue'

vi.mock('@/stores/surveyStore')

interface SurveyResultsInstance extends ComponentPublicInstance {
  getAnswerCount: (surveyId: number | undefined) => number
  viewDetails: (surveyId: number | undefined) => void
  backToList: () => void
  formatDate: (date: Date) => string
  displayAnswer: (val: string | number | boolean | string[] | null) => string
}

describe('SurveyResults.vue', () => {
  let store: {
    surveys: Survey[]
    getAnswersForSurvey: Mock
  }

  const mockSurveys: Survey[] = [
    {
      id: 1,
      title: 'Questionnaire 1',
      description: 'Description 1',
      targetGroup: 'M2',
      questions: [
        { id: 101, type: 'text', label: 'Question 1', required: true },
        { id: 102, type: 'radio', label: 'Question 2', required: false, options: ['Oui', 'Non'] },
      ],
    },
    {
      id: 2,
      title: 'Questionnaire 2',
      description: 'Description 2',
      targetGroup: 'L2',
      questions: [
        { id: 201, type: 'text', label: 'Question A', required: true },
      ],
    },
  ]

  const mockAnswers: Answer[] = [
    {
      surveyId: 1,
      studentId: 100,
      answers: {
        101: 'Réponse texte',
        102: 'Oui',
      },
      submittedAt: new Date('2024-01-15T10:30:00'),
    },
    {
      surveyId: 1,
      studentId: 101,
      answers: {
        101: 'Autre réponse',
        102: 'Non',
      },
      submittedAt: new Date('2024-01-16T14:45:00'),
    },
  ]

  beforeEach(() => {
    vi.resetAllMocks()

    store = {
      surveys: mockSurveys,
      getAnswersForSurvey: vi.fn((id: number) => {
        if (id === 1) return mockAnswers
        return []
      }),
    }
    ;(useSurveyStore as unknown as Mock).mockReturnValue(store)
  })

  describe('List of surveys', () => {
    it('display all surveys', () => {
      const wrapper = mount(SurveyResults)

      expect(wrapper.text()).toContain('Questionnaire 1')
      expect(wrapper.text()).toContain('Questionnaire 2')
    })

    it('display nbr of questions for each surveys', () => {
      const wrapper = mount(SurveyResults)

      expect(wrapper.text()).toContain('2 question(s)')
      expect(wrapper.text()).toContain('1 question(s)')
    })

    it('display nbr of answers for each surveys', () => {
      const wrapper = mount(SurveyResults)

      const cards = wrapper.findAll('.bg-white.border')
      expect(cards[0].text()).toContain('2')
      expect(cards[0].text()).toContain('réponse(s)')
    })

    it('display a message if no survey', () => {
      store.surveys = []
      const wrapper = mount(SurveyResults)

      expect(wrapper.text()).toContain('Aucun questionnaire disponible')
    })
  })

  describe('navigate to details', () => {
    it('display details when click on a survey', async () => {
      const wrapper = mount(SurveyResults)

      const card = wrapper.findAll('.bg-white.border')[0]
      await card.trigger('click')

      expect(wrapper.text()).toContain('Retour à la liste')
      expect(wrapper.text()).toContain('Réponse #1')
    })

    it('return to list when button return clicked', async () => {
      const wrapper = mount(SurveyResults)

      const card = wrapper.findAll('.bg-white.border')[0]
      await card.trigger('click')

      const backButton = wrapper.find('button')
      await backButton.trigger('click')

      expect(wrapper.text()).toContain('Résultats des questionnaires')
      expect(wrapper.text()).not.toContain('Retour à la liste')
    })
  })

  describe('Display details', () => {
    it('display title of the selected survey', async () => {
      const wrapper = mount(SurveyResults)

      const card = wrapper.findAll('.bg-white.border')[0]
      await card.trigger('click')

      expect(wrapper.text()).toContain('Questionnaire 1')
    })

    it('display all the submitted answers', async () => {
      const wrapper = mount(SurveyResults)

      const card = wrapper.findAll('.bg-white.border')[0]
      await card.trigger('click')

      expect(wrapper.text()).toContain('Réponse #1')
      expect(wrapper.text()).toContain('Réponse #2')
    })

    it('display the questions and answers', async () => {
      const wrapper = mount(SurveyResults)

      const card = wrapper.findAll('.bg-white.border')[0]
      await card.trigger('click')

      expect(wrapper.text()).toContain('Question 1')
      expect(wrapper.text()).toContain('Réponse texte')
      expect(wrapper.text()).toContain('Question 2')
      expect(wrapper.text()).toContain('Oui')
    })

    it('display date formated', async () => {
      const wrapper = mount(SurveyResults)

      const card = wrapper.findAll('.bg-white.border')[0]
      await card.trigger('click')

      expect(wrapper.text()).toContain('2024')
    })

    it('display message if no answer', async () => {
      const wrapper = mount(SurveyResults)

      const card = wrapper.findAll('.bg-white.border')[1]
      await card.trigger('click')

      expect(wrapper.text()).toContain('Aucune réponse pour le moment')
    })
  })

  describe('utilitary functions', () => {
    it('getAnswerCount return 0 if surveyId is undefined', () => {
      const wrapper = mount(SurveyResults)
      const vm = wrapper.vm as SurveyResultsInstance

      expect(vm.getAnswerCount(undefined)).toBe(0)
    })

    it('getAnswerCount return the right number of answsers', () => {
      const wrapper = mount(SurveyResults)
      const vm = wrapper.vm as SurveyResultsInstance

      expect(vm.getAnswerCount(1)).toBe(2)
      expect(vm.getAnswerCount(2)).toBe(0)
    })

    it('viewDetails doesn\'t do anything if surveyId is undefined', () => {
      const wrapper = mount(SurveyResults)
      const vm = wrapper.vm as SurveyResultsInstance

      vm.viewDetails(undefined)

      expect(wrapper.text()).toContain('Résultats des questionnaires')
    })

    it('formatDate format correctly a date', () => {
      const wrapper = mount(SurveyResults)
      const vm = wrapper.vm as SurveyResultsInstance

      const date = new Date('2024-01-15T10:30:00')
      const formatted = vm.formatDate(date)

      expect(formatted).toContain('2024')
      expect(formatted).toContain('15')
      expect(formatted).toContain('01')
    })

    it('displayAnswer display a table', () => {
      const wrapper = mount(SurveyResults)
      const vm = wrapper.vm as SurveyResultsInstance

      expect(vm.displayAnswer(['Option 1', 'Option 2'])).toBe('Option 1, Option 2')
    })

    it('displayAnswer display a simple value', () => {
      const wrapper = mount(SurveyResults)
      const vm = wrapper.vm as SurveyResultsInstance

      expect(vm.displayAnswer('Texte')).toBe('Texte')
      expect(vm.displayAnswer(42)).toBe(42)
      expect(vm.displayAnswer(true)).toBe(true)
    })

    it('displayAnswer display "(Non répondu)" for null or undefined', () => {
      const wrapper = mount(SurveyResults)
      const vm = wrapper.vm as SurveyResultsInstance

      expect(vm.displayAnswer(null)).toBe('(Non répondu)')
    })
  })

  describe('Interaction with the store', () => {
    it('calls getAnswersForSurvey with the right ID', () => {
      const wrapper = mount(SurveyResults)
      const vm = wrapper.vm as SurveyResultsInstance

      vm.getAnswerCount(1)

      expect(store.getAnswersForSurvey).toHaveBeenCalledWith(1)
    })

    it('display the data from the store', () => {
      const wrapper = mount(SurveyResults)

      expect(wrapper.text()).toContain('Questionnaire 1')
      expect(wrapper.text()).toContain('Questionnaire 2')
    })
  })

  describe('Styles', () => {
    it('style hover on cards', () => {
      const wrapper = mount(SurveyResults)

      const card = wrapper.findAll('.bg-white.border')[0]
      expect(card.classes()).toContain('hover:shadow-lg')
      expect(card.classes()).toContain('cursor-pointer')
    })

    it('display the nbr of answers in big and blue', () => {
      const wrapper = mount(SurveyResults)

      const card = wrapper.findAll('.bg-white.border')[0]
      const count = card.find('.text-blue-primary')

      expect(count.exists()).toBe(true)
      expect(count.classes()).toContain('text-2xl')
      expect(count.classes()).toContain('font-bold')
    })
  })
})
