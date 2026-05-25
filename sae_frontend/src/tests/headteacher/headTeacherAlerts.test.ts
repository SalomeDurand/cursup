import { mount } from '@vue/test-utils'
import { describe, it, expect } from 'vitest'
import HeadTeacherAlerts from '@/views/headTeacherViews/HeadTeacherAlertsView.vue'

vi.mock('~icons/material-symbols/warning-rounded', () => ({
  default: {
    render: () => null,
  },
}))

vi.mock('~icons/material-symbols/edit-document-outline', () => ({
  default: {
    render: () => null,
  },
}))

vi.mock('@/components/QuickInfoCard.vue', () => ({
  default: {
    template: '<div class="quick-info-card" />',
  },
}))

vi.mock('@/components/student/StudentCard.vue', () => ({
  default: {
    props: ['studentData', 'selectedCard'],
    template: '<div class="student-card" />',
  },
}))

const createWrapper = () => {
  return mount(HeadTeacherAlerts, {
    global: {
      stubs: {
        transition: false,
      },
    },
  })
}

describe('HeadTeacherAlerts', () => {
  it('renders main title and cards', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('Étudiants en difficulté')
    expect(wrapper.findAll('.quick-info-card').length).toBe(2)
  })

  it('renders students list', () => {
    const wrapper = createWrapper()

    const students = wrapper.findAll('.student-card')
    expect(students.length).toBe(5)
  })

  it('pagination is hidden when students <= pageSize', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).not.toContain('Page')
    expect(wrapper.text()).not.toContain('Precedent')
    expect(wrapper.text()).not.toContain('Suivant')
  })

  it('pagination buttons exist only when needed (logic safe check)', async () => {
    const wrapper = createWrapper()

    const buttons = wrapper.findAll('button')

    const prevBtn = buttons.find(b => b.text().includes('Precedent'))
    const nextBtn = buttons.find(b => b.text().includes('Suivant'))

    expect(prevBtn ?? nextBtn).toBeUndefined()
  })
})
