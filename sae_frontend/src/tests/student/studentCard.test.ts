import { mount } from '@vue/test-utils'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import StudentCard from '@/components/student/StudentCard.vue'
import Alerts from '~icons/material-symbols/warning-rounded'
import type { Student } from '@/types/student'

const mockPush = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}))

const mockStudent: Student = {
  id: 1,
  name: 'Alice Dupont',
  studentNumber: 'AD0001',
  group: 'G1',
  level: 'BUT2',
  average: 14.5,
  enDifficulte: false,
}

const mockStudentInDifficulty: Student = {
  ...mockStudent,
  average: 8.0,
  enDifficulte: true,
}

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
        clickable: true,
        studentData: mockStudent,
      },
    })

    await wrapper.find('div').trigger('click')

    expect(mockPush).toHaveBeenCalledWith({
      path: '/headteacher/students/1',
    })
  })

  it('does not navigate when variant is banner and clickable is false', async () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'banner',
        type: 'student',
        selectedCard: 1,
        clickable: false,
        studentData: mockStudent,
      },
    })

    await wrapper.find('div').trigger('click')

    expect(mockPush).not.toHaveBeenCalled()
  })

  it('updates model value on click when variant is not banner', async () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'student',
        modelValue: false,
        variant: 'sidebar',
        studentData: mockStudent,
      },
    })

    await wrapper.find('div').trigger('click')

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
  })

  it('does not emit update:modelValue when variant is banner', async () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'banner',
        type: 'student',
        selectedCard: 2,
        modelValue: false,
        clickable: true,
        studentData: mockStudent,
      },
    })

    await wrapper.find('div').trigger('click')

    expect(mockPush).toHaveBeenCalled()
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
  })

  it('renders student name and avatar', () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'student',
        variant: 'sidebar',
        studentData: mockStudent,
      },
    })

    expect(wrapper.text()).toContain('Alice Dupont')
    expect(wrapper.find('img').exists()).toBe(true)
  })

  it('renders fallback label when no studentData', () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'student',
        variant: 'sidebar',
      },
    })

    expect(wrapper.text()).toContain('Étudiant')
    expect(wrapper.find('img').exists()).toBe(true)
  })

  it('shows student number in banner variant', () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'student',
        variant: 'banner',
        studentData: mockStudent,
      },
    })

    expect(wrapper.text()).toContain('AD0001')
  })

  it('shows average in sidebar variant', () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'student',
        variant: 'sidebar',
        studentData: mockStudent,
      },
    })

    expect(wrapper.text()).toContain('14.5')
  })

  it('shows N/A average when studentData has no average', () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'student',
        variant: 'sidebar',
        studentData: { ...mockStudent, average: undefined },
      },
    })

    expect(wrapper.text()).toContain('N/A')
  })

  it('renders groups configuration without avatar', () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'groups',
        variant: 'sidebar',
        groupData: { label: 'Groupe A', detailLabel: 'BUT2', studentCount: 12 },
      },
    })

    expect(wrapper.text()).toContain('Groupe A')
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('renders fallback label when no groupData', () => {
    const wrapper = mount(StudentCard, {
      props: {
        type: 'groups',
        variant: 'sidebar',
      },
    })

    expect(wrapper.text()).toContain('Groupe')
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
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('emits select-subject when clicking a subject card', async () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'sidebar',
        type: 'subject',
        subjectLabel: 'Physique',
        modelValue: false,
      },
    })

    await wrapper.find('div').trigger('click')

    expect(wrapper.emitted('select-subject')).toEqual([['Physique']])
    expect(wrapper.emitted('update:modelValue')).toEqual([[true]])
  })

  it('applies selected styles when isSelected is true', async () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'sidebar',
        modelValue: false,
      },
    })

    await wrapper.find('div').trigger('click')

    expect(wrapper.classes()).toContain('border-blue-primary')
  })

  it('shows alert icon when studentData.enDifficulte is true in banner variant', () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'banner',
        type: 'student',
        studentData: mockStudentInDifficulty,
      },
    })

    expect(wrapper.findComponent(Alerts).exists()).toBe(true)
  })

  it('shows alert icon when enDifficulte prop is true and no studentData', () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'banner',
        enDifficulte: true,
      },
    })

    expect(wrapper.findComponent(Alerts).exists()).toBe(true)
  })

  it('does not show alert icon when not in difficulty', () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'banner',
        type: 'student',
        studentData: mockStudent,
      },
    })

    expect(wrapper.findComponent(Alerts).exists()).toBe(false)
  })

  it('displays average in banner variant', () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'banner',
        type: 'student',
        studentData: mockStudent,
      },
    })

    expect(wrapper.text()).toContain('14.5')
  })

  it('displays N/A average in banner when no studentData', () => {
    const wrapper = mount(StudentCard, {
      props: {
        variant: 'banner',
        type: 'student',
      },
    })

    expect(wrapper.text()).toContain('N/A')
  })
})
