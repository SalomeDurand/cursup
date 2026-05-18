import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import TeacherStudentsView from '@/views/teacherViews/teacherStudentsViewV2.vue'
import { type Projet } from '@/types/projet.ts'
import { type Component } from 'vue'

vi.mock('@/services/apiService.ts', () => ({
  default: {
    getStudentList: vi.fn().mockResolvedValue([
      { lastName: 'Dupont', firstName: 'Alice' },
    ]),
    getStudentGrades: vi.fn().mockResolvedValue([
      {
        studentName: 'Dupont',
        studentFirstName: 'Alice',
        ues: [
          {
            ueLabel: 'UE1',
            ueStatus: 'valid',
            subjects: [
              {
                label: 'Math',
                note: 15,
                evaluations: [{ label: 'DS1', note: 15 }],
              },
            ],
          },
        ],
      },
    ]),
    getCompanyResources: vi.fn().mockResolvedValue([]),
  },
}))

vi.mock('~icons/material-symbols/check-circle', () => ({
  default: { template: '<span />' },
}))
vi.mock('~icons/material-symbols/cancel', () => ({
  default: { template: '<span />' },
}))
vi.mock('~icons/material-symbols/hourglass-empty', () => ({
  default: { template: '<span />' },
}))

interface TeacherStudentsViewExposed {
  handleSelectStudent: (id: number) => void
  activeCard: number | undefined
  activeIndex: number
  setActive: (index: number) => void
  projectsByLevel: Array<{ level: string; projets: Projet[] }>
  getStatusIcon: (status: string) => Component
  getStatusColor: (status: string) => string
}

describe('TeacherStudentsView.vue', () => {
  let wrapper: ReturnType<typeof mount>
  let router: ReturnType<typeof createRouter>
  let vm: TeacherStudentsViewExposed

  beforeEach(async () => {
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/teacher/:id',
          name: 'TeacherStudents',
          component: TeacherStudentsView,
        },
      ],
    })
    router.push({ name: 'TeacherStudents', params: { id: '0' } })
    await router.isReady()

    wrapper = mount(TeacherStudentsView, {
      global: {
        plugins: [router],
        stubs: {
          StudentCard: true,
          TabNav: true,
          ResultDropDown: true,
          GradeCardComponent: true,
          AnnotationComponent: true,
          StudentSearchBar: true,
          ResultsLayout: { template: '<div><slot /></div>' },
        },
      },
    })

    await flushPromises()
    vm = wrapper.vm as unknown as TeacherStudentsViewExposed
  })

  it('displays search message when no student is selected', async () => {
    vm.activeCard = undefined
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('Recherchez un étudiant')
  })

  it('selects a student via handleSelectStudent', async () => {
    vm.handleSelectStudent(0)
    expect(vm.activeCard).toBe(0)
    expect(vm.activeIndex).toBe(0)
  })

  it('activates the correct tab via setActive', async () => {
    vm.setActive(2)
    expect(vm.activeIndex).toBe(2)
  })

  it('returns correct projects by level', async () => {
    vm.handleSelectStudent(0)
    await wrapper.vm.$nextTick()
    const projects = vm.projectsByLevel
    expect(Array.isArray(projects)).toBe(true)
  })

  it('returns correct status icon and color for a course unit', () => {
    expect(vm.getStatusIcon('valid')).toBeDefined()
    expect(vm.getStatusIcon('invalid')).toBeDefined()
    expect(vm.getStatusIcon('pending')).toBeDefined()

    expect(vm.getStatusColor('valid')).toBe('text-green-primary')
    expect(vm.getStatusColor('invalid')).toBe('text-red-primary')
    expect(vm.getStatusColor('pending')).toBe('text-orange-primary')
  })
})
