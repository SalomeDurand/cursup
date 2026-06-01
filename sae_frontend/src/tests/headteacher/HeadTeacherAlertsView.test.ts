import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { ref } from 'vue'
import HeadTeacherAlertsView from '@/views/headTeacherViews/HeadTeacherAlertsView.vue'

const mockStudents = ref([
  { firstName: 'Alice', lastName: 'Dupont' },
  { firstName: 'Bob', lastName: 'Martin' },
  { firstName: 'Clara', lastName: 'Bernard' },
  { firstName: 'David', lastName: 'Fournier' },
  { firstName: 'Emma', lastName: 'Garcia' },
  { firstName: 'Fabien', lastName: 'Henry' },
])

vi.mock('@/stores/studentStore.ts', () => ({
  useStudentStore: () => ({
    students: mockStudents,
    fetchStudents: vi.fn().mockResolvedValue(undefined),
  }),
}))

vi.mock('@/services/apiService.ts', () => ({
  default: {
    getStudentGrades: vi.fn().mockResolvedValue([
      {
        studentName: 'Dupont',
        studentFirstName: 'Alice',
        ues: [
          { ueCode: 'A1', ueLabel: 'UE1', ueStatus: 'invalid', subjects: [{ label: 'Math', note: 8, evaluations: [] }] },
        ],
      },
      {
        studentName: 'Martin',
        studentFirstName: 'Bob',
        ues: [
          { ueCode: 'A1', ueLabel: 'UE1', ueStatus: 'valid', subjects: [{ label: 'Math', note: 12, evaluations: [] }] },
        ],
      },
      {
        studentName: 'Bernard',
        studentFirstName: 'Clara',
        ues: [
          { ueCode: 'A1', ueLabel: 'UE1', ueStatus: 'invalid', subjects: [{ label: 'Math', note: 9, evaluations: [] }] },
        ],
      },
    ]),
    get: vi.fn().mockResolvedValue([]),
  },
}))

vi.mock('@/components/QuickInfoCard.vue', () => ({
  default: {
    name: 'QuickInfoCard',
    props: ['title', 'data'],
    template: `<div class="quick-card">{{ title }} - {{ data }}</div>`,
  },
}))

vi.mock('@/components/student/StudentCard.vue', () => ({
  default: {
    name: 'StudentCard',
    props: ['studentData'],
    template: `<div class="student-card">{{ studentData.name }}</div>`,
  },
}))

const createWrapper = async () => {
  const wrapper = mount(HeadTeacherAlertsView)
  await flushPromises()
  return wrapper
}

describe('HeadTeacherAlertsView', () => {
  it('renders quick info cards', async () => {
    const wrapper = await createWrapper()
    const cards = wrapper.findAll('.quick-card')
    expect(cards.length).toBeGreaterThan(0)
  })

  it('renders paginated students', async () => {
    const wrapper = await createWrapper()
    await flushPromises()
    const students = wrapper.findAll('.student-card')
    expect(students.length).toBeLessThanOrEqual(5)
  })

  it('displays section title', async () => {
    const wrapper = await createWrapper()
    expect(wrapper.text()).toContain('Étudiants en difficulté')
  })

  it('renders previous and next pagination buttons', async () => {
    const wrapper = await createWrapper()
    const buttons = wrapper.findAll('button')
    expect(buttons.some((b) => b.text().includes('Precedent'))).toBe(true)
    expect(buttons.some((b) => b.text().includes('Suivant'))).toBe(true)
  })
})
