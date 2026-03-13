import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import StudentCard from '@/components/student/StudentCard.vue'
import Alerts from '~icons/material-symbols/warning-rounded'

const mockPush = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: mockPush
  })
}))

describe('StudentCard.vue', () => {
  beforeEach(() => {
    mockPush.mockClear()
  })

    it('navigates to student page on click when variant is banner and type is student', async () => {
      const wrapper = mount(StudentCard, {
        props: {
          variant: 'banner',
          type: 'student',
          selectedCard: 1,
          basePath: '/headteacher/students/',
          clickable: true
        }
      })

    await wrapper.find('div').trigger('click')

    expect(mockPush).toHaveBeenCalledWith({
      path: '/headteacher/students/1'
    })
  })

  it('updates model value on click when variant is not banner', async () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'student',
        modelValue: false,
        variant: 'sidebar'
      }
    })

    await wrapper.find('div').trigger('click')

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
  })

  it('renders student configuration with avatar', () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'student',
        variant: 'sidebar',
      }
    })

    expect(wrapper.text()).toContain('Étudiant')
    expect(wrapper.find('img').exists()).toBe(true)
  })

  it('renders groups configuration without avatar', () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'groups',
        variant: 'sidebar',
      }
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
      }
    })

    expect(wrapper.text()).toContain('Mathématiques')
  })

  it('does not emit update:modelValue when variant is banner', async () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'banner',
        type: 'student',
        selectedCard: 2,
        modelValue: false,
        clickable: true
      }
    })

    await wrapper.find('div').trigger('click')

    expect(mockPush).toHaveBeenCalled()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('selects card on click when not banner', async () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'sidebar',
        type: 'student',
        modelValue: false,
      }
    })

    await wrapper.find('div').trigger('click')

    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })

  it('emits select-subject when clicking a subject card', async () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'sidebar',
        type: 'subject',
        subjectLabel: 'Physique',
        modelValue: false,
      }
    })

    await wrapper.find('div').trigger('click')

    expect(wrapper.emitted('select-subject')).toEqual([['Physique']])
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })

  it('applies selected styles when isSelected is true', async () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'sidebar',
        modelValue: false
      }
    })

    await wrapper.find('div').trigger('click')
    expect(wrapper.classes()).toContain('border-blue-primary')
  })

  it('shows alert icon when in difficulty and banner variant', () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'banner',
        enDifficulte: true,
      }
    })

    expect(wrapper.findComponent(Alerts).exists()).toBe(true)
  })

  it('does not show alert icon when not in difficulty', () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'banner',
        enDifficulte: false,
      }
    })

    expect(wrapper.findComponent(Alerts).exists()).toBe(false)
  })
})
