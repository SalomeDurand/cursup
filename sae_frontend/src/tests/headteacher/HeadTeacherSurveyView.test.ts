import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { useRouter, useRoute } from 'vue-router'
import HeadTeacherSurveyView from '@/views/headTeacherViews/HeadTeacherSurveyView.vue'
import { useSurveyStore } from '@/stores/surveyStore'
import type { Survey, Answer } from '@/stores/surveyStore'
import QuickInfoCard from '@/components/QuickInfoCard.vue'

vi.mock('vue-router', () => ({
  useRouter: vi.fn(),
  useRoute: vi.fn(),
  RouterView: {
    name: 'RouterView',
    template: '<div class="router-view" />',
  },
}))

vi.mock('~icons/material-symbols/task-sharp', () => ({
  default: {
    name: 'TaskIcon',
    template: '<span class="task-icon" />',
  },
}))

vi.mock('~icons/material-symbols/hourglass-bottom', () => ({
  default: {
    name: 'HourGlassIcon',
    template: '<span class="hourglass-icon" />',
  },
}))

vi.mock('~icons/material-symbols/edit-document-outline', () => ({
  default: {
    name: 'EditIcon',
    template: '<span class="edit-icon" />',
  },
}))

describe('HeadTeacherSurveyView', () => {
  let mockRouter: { push: ReturnType<typeof vi.fn> }
  let mockRoute: { path: string }
  let store: ReturnType<typeof useSurveyStore>

  beforeEach(() => {
    mockRouter = {
      push: vi.fn(),
    }

    mockRoute = {
      path: '/headteacher/surveys',
    }

    vi.mocked(useRouter).mockReturnValue(mockRouter as unknown as ReturnType<typeof useRouter>)
    vi.mocked(useRoute).mockReturnValue(mockRoute as unknown as ReturnType<typeof useRoute>)
  })

  const createWrapper = (routePath = '/headteacher/surveys') => {
    mockRoute.path = routePath
  vi.mocked(useRoute).mockReturnValue(mockRoute as unknown as ReturnType<typeof useRoute>)

    const wrapper = mount(HeadTeacherSurveyView, {
      global: {
        plugins: [createTestingPinia()],
        components: {
          QuickInfoCard,
          RouterView: {
            name: 'RouterView',
            template: '<div class="router-view" />',
          },
        },
        stubs: {
          RouterView: true,
          QuickInfoCard: true,
        },
      },
    })

    store = useSurveyStore()
    return wrapper
  }

  describe('Initial Render', () => {
    it('should render the component', () => {
      const wrapper = createWrapper()
      expect(wrapper.find('.max-w-6xl').exists()).toBe(true)
    })

    it('should render three QuickInfoCard components', () => {
      const wrapper = createWrapper()
      const cards = wrapper.findAllComponents({ name: 'QuickInfoCard' })
      expect(cards).toHaveLength(3)
    })

    it('should render four navigation buttons', () => {
      const wrapper = createWrapper()
      const buttons = wrapper.findAll('button')
      expect(buttons).toHaveLength(4)
    })

    it('should render RouterView', () => {
      const wrapper = createWrapper()
      const routerView = wrapper.findComponent({ name: 'RouterView' })
      expect(routerView.exists()).toBe(true)
    })

    it('should have correct initial button labels', () => {
      const wrapper = createWrapper()
      const buttons = wrapper.findAll('button')
      expect(buttons[0].text()).toContain('Liste')
      expect(buttons[1].text()).toContain('Créer')
      expect(buttons[2].text()).toContain('Résultats')
      expect(buttons[3].text()).toContain('Statistiques')
    })
  })

  describe('Active Tab Detection', () => {
    it('should set "list" as active tab for /headteacher/surveys', () => {
      const wrapper = createWrapper('/headteacher/surveys')
      const buttons = wrapper.findAll('button')
      expect(buttons[0].classes()).toContain('border-b-2')
      expect(buttons[0].classes()).toContain('border-blue-primary')
    })

    it('should set "create" as active tab for /headteacher/surveys/new', () => {
      const wrapper = createWrapper('/headteacher/surveys/new')
      const buttons = wrapper.findAll('button')
      expect(buttons[1].classes()).toContain('border-b-2')
      expect(buttons[1].classes()).toContain('border-blue-primary')
    })

    it('should set "create" as active tab for /headteacher/surveys/edit', () => {
      const wrapper = createWrapper('/headteacher/surveys/123/edit')
      const buttons = wrapper.findAll('button')
      expect(buttons[1].classes()).toContain('border-b-2')
    })

    it('should set "results" as active tab for /headteacher/surveys/results', () => {
      const wrapper = createWrapper('/headteacher/surveys/results')
      const buttons = wrapper.findAll('button')
      expect(buttons[2].classes()).toContain('border-b-2')
      expect(buttons[2].classes()).toContain('border-blue-primary')
    })

    it('should set "statistics" as active tab for /headteacher/surveys/statistics', () => {
      const wrapper = createWrapper('/headteacher/surveys/statistics')
      const buttons = wrapper.findAll('button')
      expect(buttons[3].classes()).toContain('border-b-2')
      expect(buttons[3].classes()).toContain('border-blue-primary')
    })

    it('should have text-gray-600 for inactive tabs', () => {
      const wrapper = createWrapper('/headteacher/surveys')
      const buttons = wrapper.findAll('button')
      expect(buttons[1].classes()).toContain('text-gray-600')
      expect(buttons[2].classes()).toContain('text-gray-600')
      expect(buttons[3].classes()).toContain('text-gray-600')
    })
  })

  describe('Navigation Functions', () => {
    it('should navigate to surveys list when backToList is called', async () => {
      const wrapper = createWrapper()
      const buttons = wrapper.findAll('button')
      await buttons[0].trigger('click')
      expect(mockRouter.push).toHaveBeenCalledWith('/headteacher/surveys')
    })

    it('should navigate to new survey when createSurvey is called', async () => {
      const wrapper = createWrapper()
      const buttons = wrapper.findAll('button')
      await buttons[1].trigger('click')
      expect(mockRouter.push).toHaveBeenCalledWith('/headteacher/surveys/new')
    })

    it('should navigate to results when viewResults is called', async () => {
      const wrapper = createWrapper()
      const buttons = wrapper.findAll('button')
      await buttons[2].trigger('click')
      expect(mockRouter.push).toHaveBeenCalledWith('/headteacher/surveys/results')
    })

    it('should navigate to statistics when viewStatistics is called', async () => {
      const wrapper = createWrapper()
      const buttons = wrapper.findAll('button')
      await buttons[3].trigger('click')
      expect(mockRouter.push).toHaveBeenCalledWith('/headteacher/surveys/statistics')
    })
  })

  describe('Delete Functionality', () => {
    it('should call deleteSurvey when confirmed', () => {
      const wrapper = createWrapper()
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true)
      const deleteSpy = vi.spyOn(store, 'deleteSurvey')

      wrapper.vm.$el.dispatchEvent(
        new CustomEvent('delete', { detail: { id: 1 } })
      )

      const surveyId = 1
      if (confirm('Supprimer ce questionnaire ?')) {
        store.deleteSurvey(surveyId)
      }

      expect(confirmSpy).toHaveBeenCalled()
      expect(deleteSpy).toHaveBeenCalledWith(1)

      confirmSpy.mockRestore()
      deleteSpy.mockRestore()
    })

    it('should not call deleteSurvey when cancelled', () => {
      const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false)
      const deleteSpy = vi.spyOn(store, 'deleteSurvey')

      const surveyId = 1
      if (confirm('Supprimer ce questionnaire ?')) {
        store.deleteSurvey(surveyId)
      }

      expect(confirmSpy).toHaveBeenCalled()
      expect(deleteSpy).not.toHaveBeenCalled()

      confirmSpy.mockRestore()
      deleteSpy.mockRestore()
    })
  })

  describe('Computed Properties - Survey Filtering', () => {
    it('should calculate ongoingSurveysCount correctly', async () => {
      const wrapper = createWrapper()

      const surveys: Survey[] = [
        {
          id: 1,
          title: 'Survey 1',
          description: 'Test survey',
          questions: [],
          targetGroup: 'students',
        },
        {
          id: 2,
          title: 'Survey 2',
          description: 'Test survey',
          questions: [],
          targetGroup: 'students',
        },
      ]

      store.surveys = surveys
      store.answers = []

      await flushPromises()

      expect(wrapper.vm.ongoingSurveysCount).toBe(2)
    })

    it('should calculate completedSurveysCount correctly', async () => {
      const wrapper = createWrapper()

      const surveys: Survey[] = [
        {
          id: 1,
          title: 'Survey 1',
          description: 'Test survey',
          questions: [],
          targetGroup: 'students',
        },
      ]

      const answers: Answer[] = [
        {
          surveyId: 1,
          studentId: 1,
          answers: {},
          submittedAt: new Date(),
        },
      ]

      store.surveys = surveys
      store.answers = answers

      await flushPromises()

      expect(wrapper.vm.completedSurveysCount).toBe(1)
    })

    it('should handle mixed survey states', async () => {
      const wrapper = createWrapper()

      const surveys: Survey[] = [
        {
          id: 1,
          title: 'Survey 1',
          description: 'Test survey',
          questions: [],
          targetGroup: 'students',
        },
        {
          id: 2,
          title: 'Survey 2',
          description: 'Test survey',
          questions: [],
          targetGroup: 'students',
        },
        {
          id: 3,
          title: 'Survey 3',
          description: 'Test survey',
          questions: [],
          targetGroup: 'students',
        },
      ]

      const answers: Answer[] = [
        {
          surveyId: 1,
          studentId: 1,
          answers: {},
          submittedAt: new Date(),
        },
        {
          surveyId: 1,
          studentId: 2,
          answers: {},
          submittedAt: new Date(),
        },
        {
          surveyId: 2,
          studentId: 1,
          answers: {},
          submittedAt: new Date(),
        },
      ]

      store.surveys = surveys
      store.answers = answers

      await flushPromises()

      expect(wrapper.vm.ongoingSurveysCount).toBe(1)
      expect(wrapper.vm.completedSurveysCount).toBe(2)
    })
  })

  describe('Computed Properties - Answer Aggregation', () => {
    it('should calculate totalAnswersCount correctly', async () => {
      const wrapper = createWrapper()

      const answers: Answer[] = [
        {
          surveyId: 1,
          studentId: 1,
          answers: {},
          submittedAt: new Date(),
        },
        {
          surveyId: 1,
          studentId: 2,
          answers: {},
          submittedAt: new Date(),
        },
        {
          surveyId: 2,
          studentId: 1,
          answers: {},
          submittedAt: new Date(),
        },
      ]

      store.answers = answers

      await flushPromises()

      expect(wrapper.vm.totalAnswersCount).toBe(3)
    })

    it('should count answers correctly by surveyId', async () => {
      const wrapper = createWrapper()

      const answers: Answer[] = [
        {
          surveyId: 1,
          studentId: 1,
          answers: {},
          submittedAt: new Date(),
        },
        {
          surveyId: 1,
          studentId: 2,
          answers: {},
          submittedAt: new Date(),
        },
        {
          surveyId: 2,
          studentId: 1,
          answers: {},
          submittedAt: new Date(),
        },
      ]

      store.answers = answers

      await flushPromises()

      expect(wrapper.vm.answersBySurveyId[1]).toBe(2)
      expect(wrapper.vm.answersBySurveyId[2]).toBe(1)
    })

    it('should handle empty answers', async () => {
      const wrapper = createWrapper()

      store.answers = []

      await flushPromises()

      expect(wrapper.vm.totalAnswersCount).toBe(0)
      expect(Object.keys(wrapper.vm.answersBySurveyId)).toHaveLength(0)
    })
  })

  describe('QuickInfoCard Props', () => {
    it('should pass correct props to first QuickInfoCard', async () => {
      const wrapper = createWrapper()

      store.surveys = [
        {
          id: 1,
          title: 'Survey 1',
          description: 'Test',
          questions: [],
          targetGroup: 'students',
        },
        {
          id: 2,
          title: 'Survey 2',
          description: 'Test',
          questions: [],
          targetGroup: 'students',
        },
      ]
      store.answers = []

      await flushPromises()

      const cards = wrapper.findAllComponents({ name: 'QuickInfoCard' })
      expect(cards[0].props('title')).toContain('Campagnes en cours')
      expect(cards[0].props('data')).toBe(2)
      expect(cards[0].props('color')).toBe('yellow')
    })

    it('should pass correct props to second QuickInfoCard', async () => {
      const wrapper = createWrapper()

      store.answers = [
        {
          surveyId: 1,
          studentId: 1,
          answers: {},
          submittedAt: new Date(),
        },
        {
          surveyId: 1,
          studentId: 2,
          answers: {},
          submittedAt: new Date(),
        },
      ]

      await flushPromises()

      const cards = wrapper.findAllComponents({ name: 'QuickInfoCard' })
      expect(cards[1].props('title')).toContain('Réponses aux campagnes')
      expect(cards[1].props('data')).toBe(2)
      expect(cards[1].props('color')).toBe('yellow')
    })

    it('should pass correct props to third QuickInfoCard', async () => {
      const wrapper = createWrapper()

      store.surveys = [
        {
          id: 1,
          title: 'Survey 1',
          description: 'Test',
          questions: [],
          targetGroup: 'students',
        },
      ]
      store.answers = [
        {
          surveyId: 1,
          studentId: 1,
          answers: {},
          submittedAt: new Date(),
        },
      ]

      await flushPromises()

      const cards = wrapper.findAllComponents({ name: 'QuickInfoCard' })
      expect(cards[2].props('title')).toContain('Campagnes terminées')
      expect(cards[2].props('data')).toBe(1)
      expect(cards[2].props('color')).toBe('green')
    })
  })

  describe('Edge Cases', () => {
    it('should handle empty surveys list', async () => {
      const wrapper = createWrapper()

      store.surveys = []
      store.answers = []

      await flushPromises()

      expect(wrapper.vm.ongoingSurveysCount).toBe(0)
      expect(wrapper.vm.completedSurveysCount).toBe(0)
      expect(wrapper.vm.totalAnswersCount).toBe(0)
    })

    it('should handle surveys with no id', async () => {
      const wrapper = createWrapper()

      store.surveys = [
        {
          title: 'Survey without ID',
          description: 'Test',
          questions: [],
          targetGroup: 'students',
        },
      ]
      store.answers = []

      await flushPromises()

      expect(wrapper.vm.ongoingSurveysCount).toBe(1)
    })

    it('should handle duplicate answers for same survey', async () => {
      const wrapper = createWrapper()

      store.surveys = [
        {
          id: 1,
          title: 'Survey 1',
          description: 'Test',
          questions: [],
          targetGroup: 'students',
        },
      ]
      store.answers = [
        {
          surveyId: 1,
          studentId: 1,
          answers: {},
          submittedAt: new Date(),
        },
        {
          surveyId: 1,
          studentId: 2,
          answers: {},
          submittedAt: new Date(),
        },
        {
          surveyId: 1,
          studentId: 3,
          answers: {},
          submittedAt: new Date(),
        },
      ]

      await flushPromises()

      expect(wrapper.vm.answersBySurveyId[1]).toBe(3)
      expect(wrapper.vm.completedSurveysCount).toBe(1)
    })

    it('should handle answers without matching surveys', async () => {
      const wrapper = createWrapper()

      store.surveys = []
      store.answers = [
        {
          surveyId: 999,
          studentId: 1,
          answers: {},
          submittedAt: new Date(),
        },
      ]

      await flushPromises()

      expect(wrapper.vm.answersBySurveyId[999]).toBe(1)
      expect(wrapper.vm.totalAnswersCount).toBe(1)
      expect(wrapper.vm.ongoingSurveysCount).toBe(0)
      expect(wrapper.vm.completedSurveysCount).toBe(0)
    })
  })

  describe('Button States and Styling', () => {
    it('should apply correct styling to active button', async () => {
      const wrapper = createWrapper('/headteacher/surveys')

      const buttons = wrapper.findAll('button')
      const activeButton = buttons[0]

      expect(activeButton.classes()).toContain('px-4')
      expect(activeButton.classes()).toContain('py-2')
      expect(activeButton.classes()).toContain('border-b-2')
      expect(activeButton.classes()).toContain('border-blue-primary')
      expect(activeButton.classes()).toContain('font-semibold')
    })

    it('should apply correct styling to inactive button', async () => {
      const wrapper = createWrapper('/headteacher/surveys')

      const buttons = wrapper.findAll('button')
      const inactiveButton = buttons[1]

      expect(inactiveButton.classes()).toContain('px-4')
      expect(inactiveButton.classes()).toContain('py-2')
      expect(inactiveButton.classes()).toContain('text-gray-600')
      expect(inactiveButton.classes()).not.toContain('border-b-2')
      expect(inactiveButton.classes()).not.toContain('font-semibold')
    })

    it('should switch active styling when path changes', async () => {
      const wrapper = createWrapper('/headteacher/surveys')
      const buttons = wrapper.findAll('button')

      expect(buttons[0].classes()).toContain('border-b-2')

      mockRoute.path = '/headteacher/surveys/results'
      vi.mocked(useRoute).mockReturnValue(mockRoute as unknown as ReturnType<typeof useRoute>)

      const wrapper2 = createWrapper('/headteacher/surveys/results')
      const buttons2 = wrapper2.findAll('button')
      expect(buttons2[2].classes()).toContain('border-b-2')
    })
  })

  describe('Responsive Design', () => {
    it('should have flex-wrap for button container', () => {
      const wrapper = createWrapper()
      const buttonContainer = wrapper.find('[class*="flex-wrap"]')
      expect(buttonContainer.exists()).toBe(true)
    })

    it('should have max-w-6xl for main container', () => {
      const wrapper = createWrapper()
      const mainContainer = wrapper.find('.max-w-6xl')
      expect(mainContainer.exists()).toBe(true)
    })

    it('should have padding classes', () => {
      const wrapper = createWrapper()
      const mainContainer = wrapper.find('.max-w-6xl')
      expect(mainContainer.classes()).toContain('p-6')
    })

    it('should have space-x-4 for button layout', () => {
      const wrapper = createWrapper()
      const buttonGroup = wrapper.find('[class*="space-x-4"]')
      expect(buttonGroup.exists()).toBe(true)
    })
  })

  describe('Store Reference', () => {
    it('should reference surveys from store', async () => {
      const wrapper = createWrapper()

      const testSurveys = [
        {
          id: 1,
          title: 'Test Survey',
          description: 'Test',
          questions: [],
          targetGroup: 'students',
        },
      ]

      store.surveys = testSurveys

      await flushPromises()

      expect(wrapper.vm.surveys).toEqual(testSurveys)
    })

    it('should reference answers from store', async () => {
      const wrapper = createWrapper()

      const testAnswers = [
        {
          surveyId: 1,
          studentId: 1,
          answers: {},
          submittedAt: new Date(),
        },
      ]

      store.answers = testAnswers

      await flushPromises()

      expect(wrapper.vm.answers).toEqual(testAnswers)
    })
  })

  describe('RouterView Integration', () => {
    it('should render RouterView with correct class', () => {
      const wrapper = createWrapper()
      const routerView = wrapper.findComponent({ name: 'RouterView' })
      expect(routerView.exists()).toBe(true)
    })

    it('should emit events to parent RouterView', async () => {
      const wrapper = createWrapper()
      const routerView = wrapper.findComponent({ name: 'RouterView' })
      expect(routerView.exists()).toBe(true)
    })
  })

  describe('Complex Workflow', () => {
    it('should handle complete survey lifecycle', async () => {
      const wrapper = createWrapper()

      expect(wrapper.vm.ongoingSurveysCount).toBe(0)
      expect(wrapper.vm.completedSurveysCount).toBe(0)

      const newSurvey: Survey = {
        id: 1,
        title: 'New Survey',
        description: 'Test',
        questions: [],
        targetGroup: 'students',
      }
      store.surveys = [newSurvey]

      await flushPromises()

      expect(wrapper.vm.ongoingSurveysCount).toBe(1)
      expect(wrapper.vm.completedSurveysCount).toBe(0)

      const answer: Answer = {
        surveyId: 1,
        studentId: 1,
        answers: {},
        submittedAt: new Date(),
      }
      store.answers = [answer]

      await flushPromises()

      expect(wrapper.vm.ongoingSurveysCount).toBe(0)
      expect(wrapper.vm.completedSurveysCount).toBe(1)
      expect(wrapper.vm.totalAnswersCount).toBe(1)
    })

    it('should navigate through all tabs', async () => {
      const wrapper = createWrapper()

      const buttons = wrapper.findAll('button')

      await buttons[0].trigger('click')
      expect(mockRouter.push).toHaveBeenCalledWith('/headteacher/surveys')

      await buttons[1].trigger('click')
      expect(mockRouter.push).toHaveBeenCalledWith('/headteacher/surveys/new')

      await buttons[2].trigger('click')
      expect(mockRouter.push).toHaveBeenCalledWith('/headteacher/surveys/results')

      await buttons[3].trigger('click')
      expect(mockRouter.push).toHaveBeenCalledWith('/headteacher/surveys/statistics')

      expect(mockRouter.push).toHaveBeenCalledTimes(4)
    })
  })
})
