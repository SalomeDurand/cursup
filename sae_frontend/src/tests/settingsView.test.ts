import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import SettingsView from '@/components/settingsView.vue'
import DropDown from '@/components/dropDown.vue'

describe('settingsView.vue', () => {
  it('display main sections', () => {
    const wrapper = mount(SettingsView)
    expect(wrapper.text()).toContain('Mes paramètres')
  })

  it('doesn\'t show email by default', () => {
    const wrapper = mount(SettingsView)
    const inputs = wrapper.findAll('input[disabled]')
    const emailInput = inputs[3].element as HTMLInputElement
    expect(emailInput.value).toContain('*')
  })


  it('display email after click', async () => {
    const wrapper = mount(SettingsView)
    await wrapper.find('.cursor-pointer').trigger('click')
    const inputs = wrapper.findAll('input[disabled]')
    const emailInput = inputs[3].element as HTMLInputElement
    expect(emailInput.value).toContain('@')
  })


  it('has a dropdown for the object', () => {
    const wrapper = mount(SettingsView)
    expect(wrapper.findComponent(DropDown).exists()).toBe(true)
  })
})
