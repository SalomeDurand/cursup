import { mount } from '@vue/test-utils'
import { describe, it, expect, beforeEach } from 'vitest'
import AppHeader from '@/components/common/AppHeader.vue'

describe('AppHeader', () => {
  beforeEach(() => {
    document.body.innerHTML = ''
  })

  it('renders slot content correctly', () => {
    const wrapper = mount(AppHeader, {
      slots: {
        title: 'Titre',
        description: 'Description',
        user_name: 'John Doe',
      },
    })

    expect(wrapper.text()).toContain('Titre')
    expect(wrapper.text()).toContain('Description')
    expect(wrapper.text()).toContain('John Doe')
  })

  it('toggles user menu when avatar is clicked', async () => {
    const wrapper = mount(AppHeader)

    const avatarBtn = wrapper.find('button')

    await avatarBtn.trigger('click')

    expect(wrapper.find('.absolute').exists()).toBe(true)
  })

  it('emits logout when clicking logout button', async () => {
    const wrapper = mount(AppHeader)

    const avatarBtn = wrapper.find('button')
    await avatarBtn.trigger('click')

    const logoutBtn = wrapper.findAll('button').find(b =>
      b.text().includes('Se déconnecter')
    )

    expect(logoutBtn).toBeTruthy()

    await logoutBtn!.trigger('click')

    expect(wrapper.emitted('logout')).toBeTruthy()
    expect(wrapper.emitted('logout')!.length).toBe(1)
  })
})
