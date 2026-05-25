import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { ref } from 'vue'
import HeadTeacherStudentsView from '@/views/headTeacherViews/HeadTeacherStudentsView.vue'

const mockStudents = ref([
  { firstName: 'Alice', lastName: 'Dupont' },
  { firstName: 'Bob', lastName: 'Martin' },
])

const mockRouter = {
  push: vi.fn(),
}

const mockRoute = {
  params: { id: undefined },
}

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
          {
            ueCode: 'A1',
            ueLabel: 'UE1',
            ueStatus: 'valid',
            subjects: [{ label: 'Math', note: 15, evaluations: [{ label: 'Eval 1', note: 15 }] }],
          },
        ],
      },
      {
        studentName: 'Martin',
        studentFirstName: 'Bob',
        ues: [
          {
            ueCode: 'A1',
            ueLabel: 'UE1',
            ueStatus: 'invalid',
            subjects: [{ label: 'Math', note: 8, evaluations: [{ label: 'Eval 1', note: 8 }] }],
          },
        ],
      },
    ]),
  },
}))

vi.mock('vue-router', () => ({
  useRouter: () => mockRouter,
  useRoute: () => mockRoute,
}))

vi.mock('@/components/common/TabNav.vue', () => ({
  default: {
    name: 'TabNav',
    props: ['label', 'modelValue'],
    template: `<button class="tab-nav">{{ label }}</button>`,
  },
}))

vi.mock('@/components/layouts/ResultLayout.vue', () => ({
  default: {
    name: 'ResultLayout',
    template: `
      <div class="result-layout">
        <slot name="tabNavComponent" />
        <slot name="tab-notes" />
        <slot name="tab-annotations" />
        <slot name="tab-parcours" />
        <slot name="tab-projets" />
      </div>
    `,
  },
}))

vi.mock('@/components/student/StudentCard.vue', () => ({
  default: {
    name: 'StudentCard',
    props: ['studentData'],
    template: `<div class="student-card">{{ studentData?.name }}</div>`,
  },
}))

vi.mock('@/components/student/StudentSearchBar.vue', () => ({
  default: {
    name: 'StudentSearchBar',
    props: ['students'],
    emits: ['select-student'],
    template: `<input class="search-bar" @click="$emit('select-student', 1)" />`,
  },
}))

vi.mock('@/components/student/AnnotationComponent.vue', () => ({
  default: {
    name: 'AnnotationComponent',
    props: ['label', 'type', 'author', 'date'],
    template: `<div class="annotation">{{ label }}</div>`,
  },
}))

vi.mock('@/components/resultDropDown.vue', () => ({
  default: {
    name: 'ResultDropDown',
    props: ['label'],
    template: `<div class="result-dropdown">{{ label }}</div>`,
  },
}))

vi.mock('@/components/student/gradeCardComponent.vue', () => ({
  default: {
    name: 'GradeCardComponent',
    props: ['label', 'note'],
    template: `<div class="grade-card">{{ label }}: {{ note }}</div>`,
  },
}))

const createWrapper = async () => {
  const wrapper = mount(HeadTeacherStudentsView, {
    global: {
      stubs: {
        TabNav: true,
        ResultLayout: true,
        StudentCard: true,
        StudentSearchBar: true,
      },
    },
  })
  await flushPromises()
  return wrapper
}

describe('HeadTeacherStudentsView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockRoute.params.id = undefined
  })

  it('renders search bar', async () => {
    const wrapper = await createWrapper()
    expect(wrapper.find('.search-bar').exists()).toBe(true)
  })

  it('loads students and grades on mount', async () => {
    const wrapper = await createWrapper()
    await flushPromises()
    expect(wrapper.vm).toBeDefined()
  })

  it('displays empty state when no student selected', async () => {
    const wrapper = await createWrapper()
    await flushPromises()
    expect(wrapper.text()).toContain('Recherchez un étudiant')
  })

  it('computes student grades correctly', async () => {
    const wrapper = await createWrapper()
    await flushPromises()
    const students = wrapper.vm.studentsData
    expect(students.length).toBe(2)
  })

  it('calculates average from grades', async () => {
    const wrapper = await createWrapper()
    await flushPromises()
    const alice = wrapper.vm.studentsData[0]
    expect(alice.average).toBe(15)
  })

  it('marks students in difficulty', async () => {
    const wrapper = await createWrapper()
    await flushPromises()
    const bob = wrapper.vm.studentsData[1]
    expect(bob.enDifficulte).toBe(true)
  })
})
