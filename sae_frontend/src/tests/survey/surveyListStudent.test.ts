import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import SurveyListStudent from '@/components/survey/SurveyListStudent.vue'
import SurveyCard from '@/components/survey/SurveyCard.vue'
import { useSurveyStore, type Survey, type Answer } from '@/stores/surveyStore'
import { useUserStore } from '@/stores/userStore'
import { useRouter } from 'vue-router'

// Mock du router
const mockRouterPush = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: vi.fn(),
}))

vi.mock('@/stores/surveyStore')
vi.mock('@/stores/userStore')

describe('SurveyListStudent.vue', () => {
  let surveyStore: {
    surveys: Survey[]
    answers: Answer[]
  }

  let userStore: {
    id: number
  }

  const mockSurveys: Survey[] = [
    {
      id: 1,
      title: 'Survey 1',
      description: 'Description 1',
      targetGroup: 'all', // AJOUTÉ
      questions: [
        { id: 101, type: 'text', label: 'Q1', required: true },
      ],
    },
    {
      id: 2,
      title: 'Survey 2',
      description: 'Description 2',
      targetGroup: 'all', // AJOUTÉ
      questions: [
        { id: 201, type: 'radio', label: 'Q2', required: false, options: ['A', 'B'] },
      ],
    },
    {
      id: 3,
      title: 'Survey 3',
      description: 'Description 3',
      targetGroup: 'L1', // AJOUTÉ
      questions: [
        { id: 301, type: 'checkbox', label: 'Q3', required: true, options: ['X', 'Y'] },
      ],
    },
  ]

  const mockAnswers: Answer[] = [
    {
      surveyId: 1,
      studentId: 42,
      answers: { 101: 'My answer' },
      submittedAt: new Date('2024-01-15'),
    },
  ]

  beforeEach(() => {
    vi.resetAllMocks()

    // Mock du router
    ;(useRouter as unknown as Mock).mockReturnValue({
      push: mockRouterPush,
    })

    userStore = {
      id: 42,
    }
    ;(useUserStore as unknown as Mock).mockReturnValue(userStore)
  })

  describe('Rendering with surveys', () => {
    beforeEach(() => {
      surveyStore = {
        surveys: mockSurveys,
        answers: [],
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)
    })

    it('renders the title', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      expect(wrapper.text()).toContain('Questionnaires disponibles')
    })

    it('renders all survey cards', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const cards = wrapper.findAllComponents(SurveyCard)
      expect(cards).toHaveLength(3)
    })

    it('passes correct survey data to each card', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const cards = wrapper.findAllComponents(SurveyCard)
      expect(cards[0].props('survey')).toEqual(mockSurveys[0])
      expect(cards[1].props('survey')).toEqual(mockSurveys[1])
      expect(cards[2].props('survey')).toEqual(mockSurveys[2])
    })

    it('renders Répondre button for each survey', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const answerButtons = wrapper.findAll('button').filter(btn =>
        btn.text() === 'Répondre'
      )
      expect(answerButtons).toHaveLength(3)
    })

    it('does not show empty state message when surveys exist', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      expect(wrapper.text()).not.toContain('Pas de campagnes en cours')
    })
  })

  describe('Empty state', () => {
    beforeEach(() => {
      surveyStore = {
        surveys: [],
        answers: [],
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)
    })

    it('shows empty state message when no surveys', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      expect(wrapper.text()).toContain('Pas de campagnes en cours')
    })

    it('does not render any survey cards when empty', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const cards = wrapper.findAllComponents(SurveyCard)
      expect(cards).toHaveLength(0)
    })
  })

  describe('Unanswered surveys', () => {
    beforeEach(() => {
      surveyStore = {
        surveys: mockSurveys,
        answers: [],
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)
    })

    it('all buttons are enabled when no answers exist', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const buttons = wrapper.findAll('button')
      buttons.forEach(button => {
        expect(button.attributes('disabled')).toBeUndefined()
      })
    })

    it('buttons have active styling when enabled', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const buttons = wrapper.findAll('button')
      buttons.forEach(button => {
        expect(button.classes()).toContain('bg-blue-primary')
        expect(button.classes()).toContain('text-white')
      })
    })

    it('does not show "Répondu le" message for unanswered surveys', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      expect(wrapper.text()).not.toContain('Répondu le')
    })

    // MODIFIÉ: Le composant utilise maintenant router.push au lieu d'émettre un événement
    it('calls router.push with correct path when clicking Répondre', async () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const buttons = wrapper.findAll('button')
      await buttons[0].trigger('click')

      // CHANGÉ: Vérifie que router.push a été appelé au lieu de l'événement 'answer'
      expect(mockRouterPush).toHaveBeenCalledWith(`/student/surveys/${mockSurveys[0].id}/answer`)
    })
  })

  describe('Answered surveys', () => {
    beforeEach(() => {
      surveyStore = {
        surveys: mockSurveys,
        answers: mockAnswers,
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)
    })

    it('disables button for answered survey', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const buttons = wrapper.findAll('button')
      expect(buttons[0].attributes('disabled')).toBe('')
      expect(buttons[1].attributes('disabled')).toBeUndefined()
      expect(buttons[2].attributes('disabled')).toBeUndefined()
    })

    it('applies disabled styling to answered survey button', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const buttons = wrapper.findAll('button')
      expect(buttons[0].classes()).toContain('bg-gray-300')
      expect(buttons[0].classes()).toContain('text-gray-500')
      expect(buttons[0].classes()).toContain('cursor-not-allowed')
    })

    it('shows "Répondu le" message with formatted date', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      expect(wrapper.text()).toContain('Répondu le')
      expect(wrapper.text()).toContain('15 janvier 2024')
    })

    it('keeps active styling for unanswered surveys', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const buttons = wrapper.findAll('button')
      expect(buttons[1].classes()).toContain('bg-blue-primary')
      expect(buttons[1].classes()).toContain('text-white')
    })

    // MODIFIÉ: Le composant utilise maintenant router.push au lieu d'émettre un événement
    it('allows clicking on unanswered survey buttons', async () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const buttons = wrapper.findAll('button')
      await buttons[1].trigger('click')

      // CHANGÉ: Vérifie que router.push a été appelé au lieu de l'événement 'answer'
      expect(mockRouterPush).toHaveBeenCalledWith(`/student/surveys/${mockSurveys[1].id}/answer`)
    })
  })

  describe('Multiple students scenario', () => {
    it('only checks answers for current student', () => {
      const answersFromDifferentStudent: Answer[] = [
        {
          surveyId: 1,
          studentId: 999,
          answers: { 101: 'Someone else answer' },
          submittedAt: new Date('2024-01-15'),
        },
      ]

      surveyStore = {
        surveys: mockSurveys,
        answers: answersFromDifferentStudent,
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)

      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const buttons = wrapper.findAll('button')
      buttons.forEach(button => {
        expect(button.attributes('disabled')).toBeUndefined()
      })
    })

    it('disables button only when current student has answered', () => {
      const multipleAnswers: Answer[] = [
        {
          surveyId: 1,
          studentId: 999,
          answers: { 101: 'Someone else' },
          submittedAt: new Date('2024-01-10'),
        },
        {
          surveyId: 1,
          studentId: 42,
          answers: { 101: 'My answer' },
          submittedAt: new Date('2024-01-15'),
        },
      ]

      surveyStore = {
        surveys: mockSurveys,
        answers: multipleAnswers,
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)

      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const buttons = wrapper.findAll('button')
      expect(buttons[0].attributes('disabled')).toBe('')
    })
  })

  describe('Mixed answered/unanswered surveys', () => {
    beforeEach(() => {
      const mixedAnswers: Answer[] = [
        {
          surveyId: 1,
          studentId: 42,
          answers: { 101: 'Answer 1' },
          submittedAt: new Date('2024-01-15'),
        },
        {
          surveyId: 3,
          studentId: 42,
          answers: { 301: ['X'] },
          submittedAt: new Date('2024-01-20'),
        },
      ]

      surveyStore = {
        surveys: mockSurveys,
        answers: mixedAnswers,
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)
    })

    it('correctly identifies which surveys are answered', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const buttons = wrapper.findAll('button')
      expect(buttons[0].attributes('disabled')).toBe('')
      expect(buttons[1].attributes('disabled')).toBeUndefined()
      expect(buttons[2].attributes('disabled')).toBe('')
    })

    it('shows multiple "Répondu le" messages', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const reponduTexts = wrapper.text().match(/Répondu le/g)
      expect(reponduTexts).toHaveLength(2)
    })
  })

  describe('Date formatting', () => {
    it('formats date in French locale', () => {
      const answerWithSpecificDate: Answer[] = [
        {
          surveyId: 1,
          studentId: 42,
          answers: { 101: 'Test' },
          submittedAt: new Date('2024-12-25'),
        },
      ]

      surveyStore = {
        surveys: mockSurveys,
        answers: answerWithSpecificDate,
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)

      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      expect(wrapper.text()).toContain('25 décembre 2024')
    })
  })

  describe('Single survey', () => {
    beforeEach(() => {
      surveyStore = {
        surveys: [mockSurveys[0]],
        answers: [],
      }
      ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)
    })

    it('renders correctly with only one survey', () => {
      const wrapper = mount(SurveyListStudent, {
        global: {
          components: { SurveyCard },
        },
      })

      const cards = wrapper.findAllComponents(SurveyCard)
      expect(cards).toHaveLength(1)
      expect(wrapper.text()).not.toContain('Pas de campagnes en cours')
    })
  })
})
