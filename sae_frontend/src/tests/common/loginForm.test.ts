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