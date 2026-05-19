import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ChangePasswordView from '@/views/ChangePasswordView.vue'

vi.mock('@/components/auth/LoginForm.vue', () => ({
  default: {
    name: 'LoginForm',
    props: ['mode'],
    template: `<div data-test="login-form" :data-mode="mode" />`,
  },
}))

describe('ChangePasswordView.vue', () => {
  it('renders LoginForm', () => {
    const wrapper = mount(ChangePasswordView)

    const form = wrapper.find('[data-test="login-form"]')
    expect(form.exists()).toBe(true)
  })

  it('passes correct mode prop', () => {
    const wrapper = mount(ChangePasswordView)

    const form = wrapper.find('[data-test="login-form"]')
    expect(form.attributes('data-mode')).toBe('changePassword')
  })
})
