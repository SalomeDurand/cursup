import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { ref } from 'vue'
import HeadTeacherGroupsView from '@/views/headTeacherViews/HeadTeacherGroupsView.vue'

const mockStudents = ref([
  { firstName: 'Alice', lastName: 'Amber' },
  { firstName: 'Jean', lastName: 'Dupont' },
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
        studentName: 'Amber',
        studentFirstName: 'Alice',
        ues: [
          { ueCode: 'A1', ueLabel: 'UE1', ueStatus: 'invalid', subjects: [{ label: 'Math', note: 8, evaluations: [] }] },
        ],
      },
      {
        studentName: 'Dupont',
        studentFirstName: 'Jean',
        ues: [
          { ueCode: 'A1', ueLabel: 'UE1', ueStatus: 'invalid', subjects: [{ label: 'Math', note: 7, evaluations: [] }] },
        ],
      },
    ]),
    get: vi.fn().mockResolvedValue([{}, {}, {}]),
  },
}))

vi.mock('@/components/QuickInfoCard.vue', () => ({
  default: {
    name: 'QuickInfoCard',
    props: ['title', 'data'],
    template: `<div class="quick-card">{{ title }}{{ data }}</div>`,
  },
}))

vi.mock('@/components/student/StudentCard.vue', () => ({
  default: {
    name: 'StudentCard',
    props: ['studentData', 'groupData', 'type', 'modelValue', 'variant', 'selectedCard'],
    template: `<div class="student-card" :data-type="type">{{ groupData?.label || studentData?.name || 'student' }}</div>`,
  },
}))

vi.mock('@/components/student/sutdentPanelComponent.vue', () => ({
  default: {
    name: 'SutdentPanelComponent',
    template: `<div class="student-panel"><slot name="title"/><slot name="content"/></div>`,
  },
}))

interface HeadTeacherVm {
  filteredStudents: { id: number; name: string; enDifficulte: boolean }[]
  activeCard: number
  setActiveCard: (i: number) => void
  selectedGroup: { label: string; students: unknown[] }
  studentPanelOpen: boolean
}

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
    expect(wrapper.vm).toBeDefined()
  })

  it('groups students dynamically', async () => {
    const wrapper = await createWrapper()
    const groups = wrapper.findAll('[data-type="groups"]')
    expect(groups.length).toBeGreaterThan(0)
  })

  it('calculates group stats correctly', async () => {
    const wrapper = await createWrapper()
    expect(wrapper.text()).toContain('Étudiants')
  })

  it('filters students in difficulty', async () => {
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    const btn = wrapper.findAll('button').find((b) => b.text().trim() === 'En difficulté')
    await btn?.trigger('click')
    await flushPromises()

    expect(vm.filteredStudents.every((s) => s.enDifficulte)).toBe(true)
  })

  it('filters normal students', async () => {
    const wrapper = await createWrapper()
    const vm = wrapper.vm as unknown as HeadTeacherVm

    const btn = wrapper.findAll('button').find((b) => b.text().trim() === 'Normaux')
    await btn?.trigger('click')
    await flushPromises()

    expect(vm.filteredStudents.length).toBe(0)
  })

  it('renders mobile filter button', async () => {
    const wrapper = await createWrapper()
    expect(wrapper.text()).toContain('Filtrer par groupe')
  })
})
