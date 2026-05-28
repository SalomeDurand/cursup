import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { ref } from 'vue'
import { createPinia, setActivePinia } from 'pinia'
import HeadTeacherAlerts from '@/views/headTeacherViews/HeadTeacherAlertsView.vue'

vi.mock('~icons/material-symbols/warning-rounded', () => ({
  default: { render: () => null },
}))

vi.mock('~icons/material-symbols/edit-document-outline', () => ({
  default: { render: () => null },
}))

vi.mock('@/stores/studentStore.ts', () => ({
  useStudentStore: vi.fn(() => ({
    students: ref([
      { firstName: 'Alice',   lastName: 'Ambert'  },
      { firstName: 'Pierre',  lastName: 'Brun'    },
      { firstName: 'Sophie',  lastName: 'Cazal'   },
      { firstName: 'Jean',    lastName: 'Dupont'  },
      { firstName: 'Marie',   lastName: 'Evrard'  },
    ]),
    fetchStudents: vi.fn().mockResolvedValue(undefined),
  })),
}))

vi.mock('@/services/apiService.ts', () => ({
  default: {
    getStudentGrades: vi.fn().mockResolvedValue([
      {
        studentFirstName: 'Alice',
        studentName: 'Ambert',
        ues: [{ subjects: [{ note: 4 }, { note: 6 }] }],
      },
      {
        studentFirstName: 'Pierre',
        studentName: 'Brun',
        ues: [{ subjects: [{ note: 6 }, { note: 8 }] }],
      },
      {
        studentFirstName: 'Sophie',
        studentName: 'Cazal',
        ues: [{ subjects: [{ note: 3 }, { note: 5 }] }],
      },
      {
        studentFirstName: 'Jean',
        studentName: 'Dupont',
        ues: [{ subjects: [{ note: 7 }, { note: 9 }] }],
      },
      {
        studentFirstName: 'Marie',
        studentName: 'Evrard',
        ues: [{ subjects: [{ note: 5 }, { note: 7 }] }],
      },
    ]),
    get: vi.fn().mockResolvedValue([{}, {}]),
  },
}))

vi.mock('@/components/QuickInfoCard.vue', () => ({
  default: {
    name: 'QuickInfoCard',
    props: ['title', 'data', 'icon', 'info', 'color'],
    template: '<div class="quick-info-card"><span>{{ title }}</span><span>{{ data }}</span></div>',
  },
}))

vi.mock('@/components/student/StudentCard.vue', () => ({
  default: {
    name: 'StudentCard',
    props: ['studentData', 'selectedCard', 'variant', 'type', 'enDifficulte'],
    template: '<div class="student-card"><span v-if="studentData">{{ studentData.name }}</span></div>',
  },
}))

const createWrapper = async () => {
  const wrapper = mount(HeadTeacherAlerts, {
    global: {
      plugins: [createPinia()],
      stubs: { Transition: false },
    },
  })
  await flushPromises()
  return wrapper
}

describe('HeadTeacherAlerts', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('renders main title and cards', async () => {
    const wrapper = await createWrapper()

    expect(wrapper.text()).toContain('Étudiants en difficulté')
    expect(wrapper.findAll('.quick-info-card').length).toBe(2)
  })

  it('renders quick info card titles', async () => {
    const wrapper = await createWrapper()

    expect(wrapper.text()).toContain('Étudiants en difficulté pour toutes les cohortes suivies')
    expect(wrapper.text()).toContain('Annotations')
  })

  it('renders students list', async () => {
    const wrapper = await createWrapper()

    const students = wrapper.findAll('.student-card')
    expect(students.length).toBe(5)
  })

  it('renders correct student names', async () => {
    const wrapper = await createWrapper()

    expect(wrapper.text()).toContain('Alice Ambert')
    expect(wrapper.text()).toContain('Pierre Brun')
    expect(wrapper.text()).toContain('Sophie Cazal')
    expect(wrapper.text()).toContain('Jean Dupont')
    expect(wrapper.text()).toContain('Marie Evrard')
  })

  it('pagination is hidden when students <= pageSize', async () => {
    const wrapper = await createWrapper()

    expect(wrapper.text()).not.toContain('Page')
    expect(wrapper.text()).not.toContain('Precedent')
    expect(wrapper.text()).not.toContain('Suivant')
  })

  it('pagination buttons exist only when needed (logic safe check)', async () => {
    const wrapper = await createWrapper()

    const buttons = wrapper.findAll('button')

    const prevBtn = buttons.find((b) => b.text().includes('Precedent'))
    const nextBtn = buttons.find((b) => b.text().includes('Suivant'))

    expect(prevBtn ?? nextBtn).toBeUndefined()
  })
})
