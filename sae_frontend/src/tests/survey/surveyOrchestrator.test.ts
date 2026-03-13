import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import SurveyOrchestrator from '@/components/survey/SurveyOrchestrator.vue'
import { useSurveyStore, type Survey } from '@/stores/surveyStore'
import { useRouter, useRoute } from 'vue-router'
import type { ComponentPublicInstance } from 'vue'

const mockRouterPush = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: vi.fn(),
  useRoute: vi.fn(),
}))

vi.mock('@/stores/surveyStore')

global.confirm = vi.fn()

interface SurveyOrchestratorInstance extends ComponentPublicInstance {
  editSurvey: (survey: Survey) => void
  createSurvey: () => void
  viewResults: () => void
  deleteSurvey: (id: number) => void
  backToList: () => void
  answerSurvey: (survey: Survey) => void
  submitAnswers: (answers: Record<number, string | number | boolean>) => void
}

describe('SurveyOrchestrator.vue', () => {
  let store: {
    deleteSurvey: Mock
    submitAnswers: Mock
  }

  const mockSurvey: Survey = {
    id: 1,
    title: 'Test Survey',
    description: 'Description',
    targetGroup: 'M2',
    questions: [
      { id: 101, type: 'text', label: 'Q1', required: true },
    ],
  }

  beforeEach(() => {
    vi.resetAllMocks()

    store = {
      deleteSurvey: vi.fn(),
      submitAnswers: vi.fn(),
    }
    ;(useSurveyStore as unknown as Mock).mockReturnValue(store)
    ;(useRouter as unknown as Mock).mockReturnValue({ push: mockRouterPush })
  })

  describe('Admin mode detection', () => {
    it('detects admin mode when path starts with /headteacher', () => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/headteacher/surveys',
        params: {},
      })

      const wrapper = mount(SurveyOrchestrator, {
        global: {
          stubs: {
            RouterView: true,
          },
        },
      })

      expect(wrapper.find('button').exists()).toBe(true)
      expect(wrapper.text()).toContain('Liste')
      expect(wrapper.text()).toContain('Créer')
      expect(wrapper.text()).toContain('Résultats')
    })

    it('does not show admin tabs in student mode', () => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/student/surveys',
        params: {},
      })

      const wrapper = mount(SurveyOrchestrator, {
        global: {
          stubs: {
            RouterView: true,
          },
        },
      })

      expect(wrapper.text()).not.toContain('Liste')
      expect(wrapper.text()).not.toContain('Créer')
      expect(wrapper.text()).not.toContain('Résultats')
    })
  })

  describe('Active tab detection', () => {
    it('sets list tab as active by default', () => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/headteacher/surveys',
        params: {},
      })

      const wrapper = mount(SurveyOrchestrator, {
        global: {
          stubs: {
            RouterView: true,
          },
        },
      })

      const listeButton = wrapper.findAll('button').find(btn => btn.text() === 'Liste')
      expect(listeButton?.classes()).toContain('border-blue-primary')
      expect(listeButton?.classes()).toContain('font-semibold')
    })

    it('sets create tab as active when on /new path', () => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/headteacher/surveys/new',
        params: {},
      })

      const wrapper = mount(SurveyOrchestrator, {
        global: {
          stubs: {
            RouterView: true,
          },
        },
      })

      const creerButton = wrapper.findAll('button').find(btn => btn.text() === 'Créer')
      expect(creerButton?.classes()).toContain('border-blue-primary')
      expect(creerButton?.classes()).toContain('font-semibold')
    })

    it('sets create tab as active when on /edit path', () => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/headteacher/surveys/1/edit',
        params: { id: '1' },
      })

      const wrapper = mount(SurveyOrchestrator, {
        global: {
          stubs: {
            RouterView: true,
          },
        },
      })

      const creerButton = wrapper.findAll('button').find(btn => btn.text() === 'Créer')
      expect(creerButton?.classes()).toContain('border-blue-primary')
    })

    it('sets results tab as active when on /results path', () => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/headteacher/surveys/results',
        params: {},
      })

      const wrapper = mount(SurveyOrchestrator, {
        global: {
          stubs: {
            RouterView: true,
          },
        },
      })

      const resultatsButton = wrapper.findAll('button').find(btn => btn.text() === 'Résultats')
      expect(resultatsButton?.classes()).toContain('border-blue-primary')
    })

    it('applies inactive styling to non-active tabs', () => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/headteacher/surveys',
        params: {},
      })

      const wrapper = mount(SurveyOrchestrator, {
        global: {
          stubs: {
            RouterView: true,
          },
        },
      })

      const creerButton = wrapper.findAll('button').find(btn => btn.text() === 'Créer')
      expect(creerButton?.classes()).toContain('text-gray-600')
      expect(creerButton?.classes()).not.toContain('border-blue-primary')
    })
  })

  describe('Admin navigation', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/headteacher/surveys',
        params: {},
      })
    })

    it('navigates to list when clicking Liste tab', async () => {
      const wrapper = mount(SurveyOrchestrator, {
        global: {
          stubs: {
            RouterView: true,
          },
        },
      })

      const listeButton = wrapper.findAll('button').find(btn => btn.text() === 'Liste')
      await listeButton?.trigger('click')

      expect(mockRouterPush).toHaveBeenCalledWith('/headteacher/surveys')
    })

    it('navigates to create when clicking Créer tab', async () => {
      const wrapper = mount(SurveyOrchestrator, {
        global: {
          stubs: {
            RouterView: true,
          },
        },
      })

      const creerButton = wrapper.findAll('button').find(btn => btn.text() === 'Créer')
      await creerButton?.trigger('click')

      expect(mockRouterPush).toHaveBeenCalledWith('/headteacher/surveys/new')
    })

    it('navigates to results when clicking Résultats tab', async () => {
      const wrapper = mount(SurveyOrchestrator, {
        global: {
          stubs: {
            RouterView: true,
          },
        },
      })

      const resultatsButton = wrapper.findAll('button').find(btn => btn.text() === 'Résultats')
      await resultatsButton?.trigger('click')

      expect(mockRouterPush).toHaveBeenCalledWith('/headteacher/surveys/results')
    })
  })

  describe('Admin event handlers - direct function calls', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/headteacher/surveys',
        params: {},
      })
    })

    it('navigates to edit page via editSurvey function', () => {
      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.editSurvey(mockSurvey)

      expect(mockRouterPush).toHaveBeenCalledWith('/headteacher/surveys/1/edit')
    })

    it('navigates to new page via createSurvey function', () => {
      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.createSurvey()

      expect(mockRouterPush).toHaveBeenCalledWith('/headteacher/surveys/new')
    })

    it('navigates to results via viewResults function', () => {
      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.viewResults()

      expect(mockRouterPush).toHaveBeenCalledWith('/headteacher/surveys/results')
    })

    it('deletes survey when confirmed', () => {
      ;(global.confirm as Mock).mockReturnValue(true)

      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.deleteSurvey(1)

      expect(global.confirm).toHaveBeenCalledWith('Supprimer ce questionnaire ?')
      expect(store.deleteSurvey).toHaveBeenCalledWith(1)
    })

    it('does not delete survey when user cancels confirmation', () => {
      ;(global.confirm as Mock).mockReturnValue(false)

      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.deleteSurvey(1)

      expect(global.confirm).toHaveBeenCalled()
      expect(store.deleteSurvey).not.toHaveBeenCalled()
    })

    it('navigates back to list via backToList function', () => {
      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.backToList()

      expect(mockRouterPush).toHaveBeenCalledWith('/headteacher/surveys')
    })
  })

  describe('Student event handlers - direct function calls', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/student/surveys',
        params: {},
      })
    })

    it('navigates to answer page via answerSurvey function', () => {
      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.answerSurvey(mockSurvey)

      expect(mockRouterPush).toHaveBeenCalledWith('/student/surveys/1/answer')
    })

    it('submits answers and navigates back via submitAnswers function', () => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/student/surveys/1/answer',
        params: { id: '1' },
      })

      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const mockAnswers = {
        101: 'My answer',
      }

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.submitAnswers(mockAnswers)

      expect(store.submitAnswers).toHaveBeenCalledWith(
        expect.objectContaining({
          surveyId: 1,
          studentId: 999,
          answers: mockAnswers,
        })
      )
      expect(mockRouterPush).toHaveBeenCalledWith('/student/surveys')
    })

    it('navigates back to student list via backToList function', () => {
      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.backToList()

      expect(mockRouterPush).toHaveBeenCalledWith('/student/surveys')
    })
  })

  describe('Back to list functionality', () => {
    it('navigates to admin list when in admin mode', () => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/headteacher/surveys/new',
        params: {},
      })

      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.backToList()

      expect(mockRouterPush).toHaveBeenCalledWith('/headteacher/surveys')
    })

    it('navigates to student list when in student mode', () => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/student/surveys/1/answer',
        params: { id: '1' },
      })

      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.backToList()

      expect(mockRouterPush).toHaveBeenCalledWith('/student/surveys')
    })
  })

  describe('Submit answers data structure', () => {
    beforeEach(() => {
      ;(useRoute as unknown as Mock).mockReturnValue({
        path: '/student/surveys/5/answer',
        params: { id: '5' },
      })
    })

    it('includes surveyId from route params', () => {
      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.submitAnswers({ 101: 'answer' })

      expect(store.submitAnswers).toHaveBeenCalledWith(
        expect.objectContaining({
          surveyId: 5,
        })
      )
    })

    it('includes submittedAt as Date object', () => {
      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.submitAnswers({ 101: 'answer' })

      expect(store.submitAnswers).toHaveBeenCalledWith(
        expect.objectContaining({
          submittedAt: expect.any(Date),
        })
      )
    })

    it('includes studentId 999', () => {
      const wrapper = mount(SurveyOrchestrator, {
        global: { stubs: { RouterView: true } },
      })

      const vm = wrapper.vm as SurveyOrchestratorInstance
      vm.submitAnswers({ 101: 'answer' })

      expect(store.submitAnswers).toHaveBeenCalledWith(
        expect.objectContaining({
          studentId: 999,
        })
      )
    })
  })
})
