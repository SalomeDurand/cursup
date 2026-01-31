import { mount } from '@vue/test-utils'
import LoginForm from '@/components/auth/LoginForm.vue'

describe('LoginForm.vue', () => {
  it('renders with default slot content', () => {
    const wrapper = mount(LoginForm)

    expect(wrapper.text()).toContain('E-mail')
    expect(wrapper.text()).toContain('Mot de passe')
    expect(wrapper.text()).toContain('Mot de passe oublié')
    expect(wrapper.text()).toContain('Se connecter')
  })

  it('renders with custom slot content', () => {
    const wrapper = mount(LoginForm, {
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
    const wrapper = mount(LoginForm)

    const passwordInput = wrapper.findAll('input')[1]
    expect(passwordInput.attributes('type')).toBe('password')
  })

  it('toggles password visibility on icon click', async () => {
    const wrapper = mount(LoginForm)

    const passwordInput = wrapper.findAll('input')[1]
    const icon = wrapper.find('.cursor-pointer')

    // Initial state: password hidden
    expect(passwordInput.attributes('type')).toBe('password')

    // Click to show
    await icon.trigger('click')
    expect(passwordInput.attributes('type')).toBe('text')

    // Click to hide again
    await icon.trigger('click')
    expect(passwordInput.attributes('type')).toBe('password')
  })

  it('renders both email and password inputs', () => {
    const wrapper = mount(LoginForm)

    const inputs = wrapper.findAll('input')
    expect(inputs).toHaveLength(2)
  })
})
