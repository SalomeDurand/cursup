import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import StudentCard from '@/components/student/StudentCard.vue'
import Alerts from '~icons/material-symbols/warning-rounded'

describe('StudentCard.vue', () => {
  it('renders student configuration with avatar', () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'student',
        variant: 'sidebar',
      },
    })

    expect(wrapper.text()).toContain('Jean Dupond')
    expect(wrapper.find('img').exists()).toBe(true)
  })

  it('renders groups configuration without avatar', () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'groups',
        variant: 'sidebar',
      },
    })

    expect(wrapper.text()).toContain('R3-G2')
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('renders subject label when provided', () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'subject',
        variant: 'sidebar',
        subjectLabel: 'Mathématiques',
      },
    })

    expect(wrapper.text()).toContain('Mathématiques')
  })

  it('does nothing on click when variant is banner', async () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'banner',
        type: 'student',
      },
      modelValue: false,
    })

    await wrapper.trigger('click')

    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.emitted('select-subject')).toBeUndefined()
  })

  it('selects card on click when not banner', async () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'sidebar',
        type: 'student',
      },
      modelValue: false,
    })

    await wrapper.trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })

  it('emits select-subject when clicking a subject card', async () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'sidebar',
        type: 'subject',
        subjectLabel: 'Physique',
      },
      modelValue: false,
    })

    await wrapper.trigger('click')

    expect(wrapper.emitted('select-subject')).toEqual([['Physique']])
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })

  it('applies selected styles when isSelected is true', async () => {
    const wrapper = mount(StudentCard, {
      props: { variant: 'sidebar' }
    })

    await wrapper.trigger('click')
    expect(wrapper.classes()).toContain('border-blue-primary')
  })

  it('shows alert icon when in difficulty and banner variant', () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'banner',
        inDifficulty: true,
      },
    })

    expect(wrapper.findComponent(Alerts).exists()).toBe(true)
  })

  it('does not show alert icon when not in difficulty', () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'banner',
        inDifficulty: false,
      },
    })

    expect(wrapper.findComponent(Alerts).exists()).toBe(false)
  })
})
