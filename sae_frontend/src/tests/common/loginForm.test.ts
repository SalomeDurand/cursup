import { mount, flushPromises } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest'
import { createTestingPinia } from '@pinia/testing'
import LoginForm from '@/components/auth/LoginForm.vue'
import { ref, type Ref } from 'vue'

const mockToastWarning = vi.fn()
const mockLogin: () => Promise<void> = vi.fn(() => Promise.resolve())
const mockUserStore: { roles: string[]; id: Ref<number | null>; login: () => Promise<void> } = {
  roles: [],
  id: ref(null),
  login: mockLogin,
}
import type { Survey } from '@/stores/surveyStore'
type SurveyReminder = { survey: Survey; reminder: string }
const mockSurveyStore: { getPendingSurveyReminders: (id: number) => SurveyReminder[] } = {
  getPendingSurveyReminders: vi.fn(() => []),
}

vi.mock('axios', () => ({
  default: {
    post: vi.fn(() => Promise.resolve({ data: { access_token: 'token' } })),
  },
}))

vi.mock('vue-toastification', () => ({
  useToast: () => ({ warning: mockToastWarning }),
  POSITION: { TOP_RIGHT: 'top-right' },
}))

vi.mock('@/stores/userStore.ts', () => ({
  useUserStore: () => mockUserStore,
}))

vi.mock('@/stores/surveyStore.ts', () => ({
  useSurveyStore: () => mockSurveyStore,
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}))

describe('LoginForm.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUserStore.roles = []
    // Defensive: forcibly re-initialize id as ref in case it was overwritten
    // @ts-expect-error -- with invalide prop
    if (!mockUserStore.id || typeof mockUserStore.id !== 'object' || !('value' in mockUserStore.id)) {
      mockUserStore.id = ref(null)
    } else {
      mockUserStore.id.value = null
    }
    (mockSurveyStore.getPendingSurveyReminders as Mock).mockReturnValue([])
  })

  const createWrapper = (options = {}) => {
    return mount(LoginForm, {
      global: {
        plugins: [
          createTestingPinia({
            createSpy: vi.fn,
            stubActions: true,
          }),
        ],
        stubs: {
          'router-link': {
            template: '<a><slot /></a>'
          }
        }
      },
      ...options,
    })
  }

  it('renders with default login mode', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('E-mail')
    expect(wrapper.text()).toContain('Mot de passe')
    expect(wrapper.text()).toContain('Mot de passe oublié')
    expect(wrapper.text()).toContain('Se connecter')
  })

  it('renders in changePassword mode', () => {
    const wrapper = createWrapper({
      props: { mode: 'changePassword' }
    })

    expect(wrapper.text()).toContain('Nouveau mot de passe')
    expect(wrapper.text()).toContain('Confirmer le mot de passe')
    expect(wrapper.text()).toContain('Changer le mot de passe')
    expect(wrapper.text()).not.toContain('E-mail')
  })

  it('renders in changeEmail mode', () => {
    const wrapper = createWrapper({
      props: { mode: 'changeEmail' }
    })

    expect(wrapper.text()).toContain('Nouvelle adresse e-mail')
    expect(wrapper.text()).toContain('Confirmer l\'adresse e-mail')
    expect(wrapper.text()).toContain('Changer l\'adresse e-mail')
    expect(wrapper.text()).not.toContain('Mot de passe')
  })

  it('password input starts as type password', () => {
    const wrapper = createWrapper()

    const passwordInput = wrapper.findAll('input')[1]
    expect(passwordInput.attributes('type')).toBe('password')
  })

  it('toggles password visibility on icon click', async () => {
    const wrapper = createWrapper()

    const passwordInput = wrapper.findAll('input')[1]
    const icon = wrapper.find('.cursor-pointer')

    expect(passwordInput.attributes('type')).toBe('password')

    await icon.trigger('click')
    expect(passwordInput.attributes('type')).toBe('text')

    await icon.trigger('click')
    expect(passwordInput.attributes('type')).toBe('password')
  })

  it('shows a reminder toast on student login when there is a pending survey', async () => {
    mockUserStore.roles = ['student']
    // Defensive: forcibly re-initialize id as ref in case it was overwritten
    // @ts-expect-error -- with invalide prop
    if (!mockUserStore.id || typeof mockUserStore.id !== 'object' || !('value' in mockUserStore.id)) {
      mockUserStore.id = ref(1)
    } else {
      mockUserStore.id.value = 1
    }
    (mockSurveyStore.getPendingSurveyReminders as Mock).mockReturnValue([
      {
        survey: {
          id: 1000,
          title: 'Enquête de satisfaction',
          description: '',
          questions: [],
          targetGroup: 'all',
          createdAt: new Date(),
        },
        reminder: "Vous n'avez toujours pas répondu à ce questionnaire depuis plus de 2 semaines.",
      },
    ] as SurveyReminder[])

    const wrapper = createWrapper()
    await wrapper.find('button').trigger('click')
    await flushPromises()

    expect(mockLogin).toHaveBeenCalledOnce()
    expect(mockToastWarning).toHaveBeenCalledOnce()
    expect(mockToastWarning).toHaveBeenCalledWith(
      expect.stringContaining('Rappel :'),
      expect.any(Object),
    )
  })

  it('renders both email and password inputs in login mode', () => {
    const wrapper = createWrapper()

    const inputs = wrapper.findAll('input')
    expect(inputs).toHaveLength(2)
  })

  it('renders two email inputs in changeEmail mode', () => {
    const wrapper = createWrapper({
      props: { mode: 'changeEmail' }
    })

    const inputs = wrapper.findAll('input')
    expect(inputs).toHaveLength(2)
  })

  it('renders two password inputs in changePassword mode', () => {
    const wrapper = createWrapper({
      props: { mode: 'changePassword' }
    })

    const inputs = wrapper.findAll('input')
    expect(inputs).toHaveLength(2)
  })
})
