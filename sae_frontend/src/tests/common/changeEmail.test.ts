import { mount } from '@vue/test-utils'
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import ChangeEmailView from '@/views/ChangeEmailView.vue'

describe('ChangeEmailView', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('renders', () => {
    const wrapper = mount(ChangeEmailView, {
      global: {
        plugins: [createPinia()],
      },
    })

    expect(wrapper.exists()).toBe(true)
  })
})
