import { mount, VueWrapper } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import { nextTick } from 'vue'
import AnswerForm from '@/components/survey/AnswerForm.vue'
import QuestionRenderer from '@/components/survey/QuestionRenderer.vue'
import * as surveyValidator from '@/components/survey/surveyValidator.ts'
import {
  type Answer,
  type Survey,
  type SurveyAnswerValue,
  useSurveyStore,
} from '@/stores/surveyStore'
import { useUserStore } from '@/stores/userStore'
import { useRoute } from 'vue-router'

const mockRouterPush = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mockRouterPush }),
  useRoute: vi.fn(),
}))

vi.mock('@/stores/surveyStore')
vi.mock('@/stores/userStore')

type MockedSurveyStore = {
  surveys: Survey[]
  answers: Answer[]
  submitAnswers: Mock
  saveSurvey: Mock
  deleteSurvey: Mock
  getAnswersForSurvey: Mock
}

type MockedUserStore = {
  id: number
}

type AnswerFormInstance = {
  answers: Record<number, SurveyAnswerValue>
  errors: Record<number, string>
}

describe('AnswerForm.vue', () => {
  let surveyStore: MockedSurveyStore
  let userStore: MockedUserStore

  const mockSurvey: Survey = {
    id: 1,
    title: 'Test Survey',
    description: 'Description',
    questions: [
      { id: 101, type: 'text', label: 'Q1', required: true },
      { id: 102, type: 'checkbox', label: 'Q2', required: false, options: ['A', 'B'] },
    ],
  }

  beforeEach(() => {
    vi.resetAllMocks()

    userStore = { id: 42 }
    ;(useUserStore as unknown as Mock).mockReturnValue(userStore)

    vi.spyOn(surveyValidator, 'validateSurveyAnswers').mockReturnValue({
      success: true,
      output: {},
      issues: undefined,
      typed: true,
    })
    vi.spyOn(surveyValidator, 'formatValidationErrors').mockReturnValue({})
  })

  it('renders loading message when survey not found', async () => {
    ;(useRoute as unknown as Mock).mockReturnValue({ params: { id: '999' } })

    surveyStore = {
      surveys: [],
      answers: [],
      submitAnswers: vi.fn(),
      saveSurvey: vi.fn(),
      deleteSurvey: vi.fn(),
      getAnswersForSurvey: vi.fn(),
    }
    ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)

    const wrapper = mount(AnswerForm, {
      global: {
        components: { QuestionRenderer },
        stubs: {
          teleport: true,
        }
      },
    })
    await nextTick()
    await nextTick()

    expect(wrapper.text()).toContain('Chargement du questionnaire...')
  })

  it('renders form and questions when survey exists', async () => {
    ;(useRoute as unknown as Mock).mockReturnValue({ params: { id: '1' } })

    surveyStore = {
      surveys: [mockSurvey],
      answers: [],
      submitAnswers: vi.fn(),
      saveSurvey: vi.fn(),
      deleteSurvey: vi.fn(),
      getAnswersForSurvey: vi.fn(),
    }
    ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)

    const wrapper = mount(AnswerForm, {
      global: {
        components: { QuestionRenderer },
        stubs: {
          teleport: true,
        }
      },
    })
    await nextTick()
    await nextTick()

    expect(wrapper.find('form').exists()).toBe(true)
    const questions = wrapper.findAllComponents(QuestionRenderer)
    expect(questions.length).toBe(mockSurvey.questions.length)
  })

  it('initializes answers correctly', async () => {
    ;(useRoute as unknown as Mock).mockReturnValue({ params: { id: '1' } })

    surveyStore = {
      surveys: [mockSurvey],
      answers: [],
      submitAnswers: vi.fn(),
      saveSurvey: vi.fn(),
      deleteSurvey: vi.fn(),
      getAnswersForSurvey: vi.fn(),
    }
    ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)

    const wrapper = mount(AnswerForm, {
      global: {
        components: { QuestionRenderer },
        stubs: {
          teleport: true,
        }
      },
    }) as VueWrapper<AnswerFormInstance>
    await nextTick()
    await nextTick()

    const answers = wrapper.vm.answers
    expect(answers).toBeDefined()
    expect(answers[101]).toBeNull()
    expect(answers[102]).toEqual([])
  })

  it('calls router.push("/student/surveys") when cancel is clicked', async () => {
    ;(useRoute as unknown as Mock).mockReturnValue({ params: { id: '1' } })

    surveyStore = {
      surveys: [mockSurvey],
      answers: [],
      submitAnswers: vi.fn(),
      saveSurvey: vi.fn(),
      deleteSurvey: vi.fn(),
      getAnswersForSurvey: vi.fn(),
    }
    ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)

    const wrapper = mount(AnswerForm, {
      global: {
        components: { QuestionRenderer },
        stubs: {
          teleport: true,
        }
      },
    })
    await nextTick()
    await nextTick()

    const buttons = wrapper.findAll('button[type="button"]')
    const cancelButton = buttons.find(btn => btn.text().includes('Annuler'))

    expect(cancelButton).toBeDefined()
    if (cancelButton) {
      await cancelButton.trigger('click')
      expect(mockRouterPush).toHaveBeenCalledWith('/student/surveys')
    }
  })

  it('submits answers and navigates when validation succeeds', async () => {
    ;(useRoute as unknown as Mock).mockReturnValue({ params: { id: '1' } })

    surveyStore = {
      surveys: [mockSurvey],
      answers: [],
      submitAnswers: vi.fn(),
      saveSurvey: vi.fn(),
      deleteSurvey: vi.fn(),
      getAnswersForSurvey: vi.fn(),
    }
    ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)

    const wrapper = mount(AnswerForm, {
      global: {
        components: { QuestionRenderer },
        stubs: {
          teleport: true,
        }
      },
    })
    await nextTick()
    await nextTick()

    const form = wrapper.find('form')
    expect(form.exists()).toBe(true)

    await form.trigger('submit.prevent')
    await nextTick()

    expect(surveyValidator.validateSurveyAnswers).toHaveBeenCalled()
    expect(surveyStore.submitAnswers).toHaveBeenCalled()
    expect(mockRouterPush).toHaveBeenCalledWith('/student/surveys')
  })

  it('does not submit if survey is null', async () => {
    ;(useRoute as unknown as Mock).mockReturnValue({ params: { id: '999' } })

    surveyStore = {
      surveys: [],
      answers: [],
      submitAnswers: vi.fn(),
      saveSurvey: vi.fn(),
      deleteSurvey: vi.fn(),
      getAnswersForSurvey: vi.fn(),
    }
    ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)

    const wrapper = mount(AnswerForm, {
      global: {
        components: { QuestionRenderer },
        stubs: {
          teleport: true,
        }
      },
    })
    await nextTick()
    await nextTick()

    const form = wrapper.find('form')
    expect(form.exists()).toBe(false)
    expect(surveyStore.submitAnswers).not.toHaveBeenCalled()
    expect(mockRouterPush).not.toHaveBeenCalled()
  })

  it('sets errors and scrolls to first question if validation fails', async () => {
    ;(useRoute as unknown as Mock).mockReturnValue({ params: { id: '1' } })

    surveyStore = {
      surveys: [mockSurvey],
      answers: [],
      submitAnswers: vi.fn(),
      saveSurvey: vi.fn(),
      deleteSurvey: vi.fn(),
      getAnswersForSurvey: vi.fn(),
    }
    ;(useSurveyStore as unknown as Mock).mockReturnValue(surveyStore)

    vi.spyOn(surveyValidator, 'validateSurveyAnswers').mockReturnValue({
      success: false,
      issues: [
        {
          kind: 'validation',
          type: 'string',
          input: '',
          expected: 'string',
          received: '""',
          message: 'Required',
          requirement: undefined,
          path: [{ type: 'object', origin: 'value', input: {}, key: '101', value: '' }],
          lang: undefined,
          abortEarly: undefined,
          abortPipeEarly: undefined,
        }
      ],
      typed: false,
      output: {},
    })
    vi.spyOn(surveyValidator, 'formatValidationErrors').mockReturnValue({
      101: 'Required'
    })

    const scrollIntoView = vi.fn()
    const mockElement = { scrollIntoView } as unknown as Element
    vi.spyOn(document, 'querySelector').mockReturnValue(mockElement)

    const wrapper = mount(AnswerForm, {
      global: {
        components: { QuestionRenderer },
        stubs: {
          teleport: true,
        }
      },
    }) as VueWrapper<AnswerFormInstance>
    await nextTick()
    await nextTick()

    const form = wrapper.find('form')
    expect(form.exists()).toBe(true)

    await form.trigger('submit')
    await nextTick()

    expect(wrapper.vm.errors[101]).toBe('Required')
    expect(scrollIntoView).toHaveBeenCalledWith({
      behavior: 'smooth',
      block: 'center'
    })
  })
})
