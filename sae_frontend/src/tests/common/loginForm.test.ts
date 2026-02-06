import { mount } from '@vue/test-utils'
import { describe, it, expect, vi } from 'vitest'
import { createTestingPinia } from '@pinia/testing'
import LoginForm from '@/components/auth/LoginForm.vue'

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}))

describe('LoginForm.vue', () => {
  const createWrapper = (options = {}) => {
    return mount(LoginForm, {
      global: {
        plugins: [
          createTestingPinia({
            createSpy: vi.fn,
            stubActions: true,
          }),
        ],
      },
      ...options,
    })
  }

  it('renders with default slot content', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('E-mail')
    expect(wrapper.text()).toContain('Mot de passe')
    expect(wrapper.text()).toContain('Mot de passe oublié')
    expect(wrapper.text()).toContain('Se connecter')
  })

  it('renders with custom slot content', () => {
    const wrapper = createWrapper({
      slots: {
        first_label: 'Nouveau e-mail',
        second_label: 'Nouveau mot de passe',
        password_lost: 'Aide',
        button: 'Valider'
      }
    })

    expect(wrapper.text()).toContain('Nouveau e-mail')
    expect(wrapper.text()).toContain('Nouveau mot de passe')
    expect(wrapper.text()).toContain('Aide')
    expect(wrapper.text()).toContain('Valider')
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

  it('renders both email and password inputs', () => {
    const wrapper = createWrapper()

    const inputs = wrapper.findAll('input')
    expect(inputs).toHaveLength(2)
  })
})
