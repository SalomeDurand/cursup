import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import NotFoundView from '@/views/notFound.vue'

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

describe('NotFoundView.vue', () => {
  it('renders 404 page content', () => {
    const wrapper = mount(NotFoundView)

    expect(wrapper.text()).toContain('Ressource introuvable')
    expect(wrapper.text()).toContain('404')
    expect(wrapper.text()).toContain("La ressource que vous cherchez n'existe pas.")
  })

  it('renders error icon', () => {
    const wrapper = mount(NotFoundView)

    const icon = wrapper.find('[data-test="error-icon"]')
    expect(icon.exists()).toBe(true)
  })

  it('calls router.back when button is clicked', async () => {
    const wrapper = mount(NotFoundView)

    await wrapper.find('button').trigger('click')

    expect(backMock).toHaveBeenCalled()
  })
})
