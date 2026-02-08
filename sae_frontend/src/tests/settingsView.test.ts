import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import SettingsView from '@/components/settingsView.vue'
import DropDown from '@/components/dropDown.vue'
import { createTestingPinia } from '@pinia/testing'

vi.mock('vue-toastification', () => ({
  useToast: () => ({
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
  })
}))

describe('settingsView.vue', () => {
  const createWrapper = (props = {}) => {
    return mount(SettingsView, {
      props,
      global: {
        plugins: [
          createTestingPinia({
            createSpy: vi.fn,
            stubActions: false,
          })
        ],
        stubs: {
          DropDown: true
        }
      }
    })
  }

  it('display main sections', () => {
    const wrapper = createWrapper()
    expect(wrapper.text()).toContain('Mes paramètres')
  })

  it('doesn\'t show email by default', () => {
    const wrapper = createWrapper()
    const inputs = wrapper.findAll('input[disabled]')
    const emailInput = inputs[3].element as HTMLInputElement
    expect(emailInput.value).toContain('*')
  })


  it('display email after click', async () => {
    const wrapper = createWrapper()
    await wrapper.find('.cursor-pointer').trigger('click')
    const inputs = wrapper.findAll('input[disabled]')
    const emailInput = inputs[3].element as HTMLInputElement
    expect(emailInput.value).toContain('@')
  })


  it('has a dropdown for the object', () => {
    const wrapper = createWrapper()
    expect(wrapper.findComponent(DropDown).exists()).toBe(true)
  })
})
