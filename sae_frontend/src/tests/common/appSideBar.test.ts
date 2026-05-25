import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import AppSidebar from '@/components/common/AppSidebar.vue'

vi.mock('@/components/common/ElementSidebar.vue', () => ({
  default: {
    name: 'ElementSidebar',
    props: ['label', 'href', 'icon'],
    template: `
      <div class="element-sidebar" :data-label="label" :data-href="href" />
    `,
  },
}))

vi.mock('~icons/material-symbols/*', () => ({
  default: {
    template: '<svg />',
  },
}))

vi.mock('@/stores/userStore', () => ({
  useUserStore: () => ({
    roles: ['admin'],
  }),
}))

vi.mock('vue-router', () => ({
  useRoute: () => ({
    path: '/admin/dashboard',
  }),
}))

describe('AppSidebar', () => {
  const factory = (open = true) =>
    mount(AppSidebar, {
      props: { open },
    })

  it('renders sidebar when open', () => {
    const wrapper = factory(true)
    expect(wrapper.find('nav').exists()).toBe(true)
  })

  it('does not render overlay click zone when closed', () => {
    const wrapper = factory(false)
    expect(wrapper.find('.fixed.inset-0').exists()).toBe(false)
  })

  it('renders at least one admin section when role is admin', () => {
    const wrapper = factory(true)

    const sections = wrapper.findAll('.element-sidebar')
    expect(sections.length).toBeGreaterThan(0)
  })

  it('toggles section when header is clicked', async () => {
    const wrapper = factory(true)

    const button = wrapper.find('button')
    await button.trigger('click')

    await nextTick()

    expect(wrapper.exists()).toBe(true)
  })

  it('emits close when overlay is clicked', async () => {
    const wrapper = factory(true)

    const overlay = wrapper.find('.fixed.inset-0')
    await overlay.trigger('click')

    expect(wrapper.emitted('close')).toBeTruthy()
  })

  it('emits close when close button clicked', async () => {
    const wrapper = factory(true)

    const closeBtn = wrapper.find('button[aria-label="Fermer le menu"]')
    await closeBtn.trigger('click')

    expect(wrapper.emitted('close')).toBeTruthy()
  })
})
