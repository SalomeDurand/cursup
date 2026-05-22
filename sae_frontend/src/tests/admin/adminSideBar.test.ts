import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import AdminSideBar from '@/components/admin/AdminSideBar.vue'

vi.mock('@/components/common/ElementSidebar.vue', () => ({
  default: {
    name: 'ElementSidebar',
    props: ['href', 'label', 'icon', 'modelValue'],
    emits: ['update:modelValue'],
    template: `
      <div
        class="element-sidebar"
        :data-label="label"
        :data-href="href"
        :data-active="modelValue"
        @click="$emit('update:modelValue', true)"
      >
        {{ label }}
      </div>
    `,
  },
}))

vi.mock('@/components/common/AppSidebar.vue', () => ({
  default: {
    name: 'AppSidebar',
    template: `<aside><slot name="content" /></aside>`,
  },
}))

vi.mock('~icons/material-symbols/dashboard', () => ({
  default: { template: '<svg />' },
}))
vi.mock('~icons/material-symbols/settings', () => ({
  default: { template: '<svg />' },
}))
vi.mock('~icons/material-symbols/link-rounded', () => ({
  default: { template: '<svg />' },
}))
vi.mock('~icons/material-symbols/block', () => ({
  default: { template: '<svg />' },
}))
vi.mock('~icons/material-symbols/confirmation-number-outline', () => ({
  default: { template: '<svg />' },
}))
vi.mock('~icons/material-symbols/settings-applications', () => ({
  default: { template: '<svg />' },
}))
vi.mock('~icons/material-symbols/database-outline', () => ({
  default: { template: '<svg />' },
}))

describe('AdminSideBar.vue', () => {
  it('renders all navigation items', () => {
    const wrapper = mount(AdminSideBar)

    const items = wrapper.findAll('.element-sidebar')

    expect(items).toHaveLength(7)

    expect(wrapper.text()).toContain('Tableau de bord')
    expect(wrapper.text()).toContain("Paramètres de l'application")
    expect(wrapper.text()).toContain('Tickets')
    expect(wrapper.text()).toContain('Importation')
    expect(wrapper.text()).toContain('Supervision des liens')
    expect(wrapper.text()).toContain('Paramètres')
  })

  it('marks first item as active by default', () => {
    const wrapper = mount(AdminSideBar)

    const items = wrapper.findAll('.element-sidebar')

    expect(items[0].attributes('data-active')).toBe('true')
  })

  it('changes active item when clicked', async () => {
    const wrapper = mount(AdminSideBar)

    const items = wrapper.findAll('.element-sidebar')

    await items[3].trigger('click')

    const updatedItems = wrapper.findAll('.element-sidebar')

    expect(updatedItems[3].attributes('data-active')).toBe('true')
  })

  it('renders all hrefs correctly', () => {
    const wrapper = mount(AdminSideBar)

    const items = wrapper.findAll('.element-sidebar')

    expect(items[0].attributes('data-href')).toBe('/dashboard')
    expect(items[1].attributes('data-href')).toBe('/app-settings')
    expect(items[4].attributes('data-href')).toBe('/import')
    expect(items[5].attributes('data-href')).toBe('/links')
  })
})
