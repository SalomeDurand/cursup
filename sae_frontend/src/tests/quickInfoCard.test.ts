import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import { markRaw } from 'vue'

const DummyIcon = markRaw({ template: '<svg />' })

describe('QuickInfoCard.vue', () => {
  it('display main props', () => {
    const wrapper = mount(QuickInfoCard, {
      props: {
        title: 'Utilisateurs',
        data: 120,
        info: 'actifs',
        icon: DummyIcon,
      },
    })

    expect(wrapper.text()).toContain('Utilisateurs')
    expect(wrapper.text()).toContain('120')
    expect(wrapper.text()).toContain('actifs')
  })

  it('blue classes', () => {
    const wrapper = mount(QuickInfoCard, {
      props: {
        color: 'blue',
        icon: DummyIcon,
      },
    })

    const iconWrapper = wrapper.find('.w-14.h-14')
    expect(iconWrapper.classes()).toContain('bg-blue-secondary')
    expect(iconWrapper.classes()).toContain('text-blue-primary')
  })

  it('if no color => no color', () => {
    const wrapper = mount(QuickInfoCard, {
      props: {
        icon: DummyIcon,
      },
    })

    const iconWrapper = wrapper.find('.w-14.h-14')
    expect(iconWrapper.classes().join(' ')).not.toMatch(/bg-|text-/)
  })
})
