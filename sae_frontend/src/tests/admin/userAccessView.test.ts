import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import UserAccessView from '@/views/admin/UserAccessView.vue'

describe('UserAccessView', () => {

  it('renders the title', () => {
    const wrapper = mount(UserAccessView)

    expect(wrapper.text()).toContain('Accès')
  })

  it('renders the role select', () => {
    const wrapper = mount(UserAccessView)

    const select = wrapper.find('select')
    expect(select.exists()).toBe(true)
  })

  it('updates chosenRole when selecting a role', async () => {
    const wrapper = mount(UserAccessView)

    const select = wrapper.find('select')
    await select.setValue('admin')
    expect(wrapper.vm.chosenRole).toBe('admin')
  })

  it('passes data and selectedRole to UserRoleTable', () => {
    const wrapper = mount(UserAccessView, {
      global: {
        stubs: {
          UserRoleTable: true
        }
      }
    })

    const table = wrapper.findComponent({ name: 'UserRoleTable' })
    expect(table.exists()).toBe(true)

    expect(table.props('selectedRole')).toBe('')
    expect(table.props('data').length).toBe(7)
  })

})
