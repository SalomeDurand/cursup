import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ForbiddenView from '@/views/forbiddenView.vue'

const backMock = vi.fn()

vi.mock('vue-router', () => ({
  useRouter: () => ({
    back: backMock,
  }),
}))

vi.mock('~icons/material-symbols/error-outline-rounded', () => ({
  default: {
    template: '<svg data-test="error-icon" />',
  },
}))

describe('ForbiddenView.vue', () => {
  it('renders 403 page content', () => {
    const wrapper = mount(ForbiddenView)

    expect(wrapper.text()).toContain('Accès non autorisé')
    expect(wrapper.text()).toContain('403')
    expect(wrapper.text()).toContain('Retour à la page précédente')
  })

  it('renders error icon', () => {
    const wrapper = mount(ForbiddenView)

    const icon = wrapper.find('[data-test="error-icon"]')
    expect(icon.exists()).toBe(true)
  })

  it('calls router.back when button is clicked', async () => {
    const wrapper = mount(ForbiddenView)

    await wrapper.find('button').trigger('click')

    expect(backMock).toHaveBeenCalled()
  })
})
