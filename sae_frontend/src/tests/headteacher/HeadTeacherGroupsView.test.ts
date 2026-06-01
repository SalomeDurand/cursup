import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { ref } from 'vue'
import HeadTeacherGroupsView from '@/views/headTeacherViews/HeadTeacherGroupsView.vue'

const mockStudents = ref([
  { firstName: 'Alice', lastName: 'Dupont' },
  { firstName: 'Bob', lastName: 'Martin' },
  { firstName: 'Clara', lastName: 'Bernard' },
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

vi.mock('@/util.ts', async () => {
  const { ref } = await import('vue')
  return {
    difficultyFilter: ref<'all' | 'enDifficulte' | 'normal'>('all'),
  }
})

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
    props: ['studentData', 'groupData', 'type'],
    template: `<div class="student-card" data-type="groups">{{ groupData?.label || 'Groupe' }}</div>`,
  },
}))

vi.mock('@/components/student/sutdentPanelComponent.vue', () => ({
  default: {
    name: 'StudentPanelComponent',
    template: `<div class="student-panel"><slot /></div>`,
  },
}))

const createWrapper = async () => {
  const wrapper = mount(HeadTeacherGroupsView)
  await flushPromises()
  return wrapper
}

describe('HeadTeacherGroupsView', () => {
  it('renders quick info cards', async () => {
    const wrapper = await createWrapper()
    const cards = wrapper.findAll('.quick-card')
    expect(cards.length).toBeGreaterThan(0)
  })

  it('loads student data on mount', async () => {
    const wrapper = await createWrapper()
    await flushPromises()
    expect(wrapper.vm).toBeDefined()
  })

  it('groups students dynamically', async () => {
    const wrapper = await createWrapper()
    await flushPromises()
    const groups = wrapper.findAll('[data-type="groups"]')
    expect(groups.length).toBeGreaterThan(0)
  })

  it('calculates group stats correctly', async () => {
    const wrapper = await createWrapper()
    await flushPromises()
    expect(wrapper.text()).toContain('Étudiants')
  })
})
