import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory } from 'vue-router'
import TeacherStudentsView from '@/views/teacherViews/teacherStudentsViewV2.vue'
import type { Component } from 'vue'
import type { Projet } from '@/types/projet'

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

type TeacherStudentsViewExposed = {
  handleSelectStudent: (id: number) => void
  activeCard: number | undefined
  activeIndex: number
  setActive: (index: number) => void
  projectsByLevel: { level: string; projets: Projet[] }[]
  getStatusIcon: (status: string) => Component
  getStatusColor: (status: string) => string
  goToNextAnnotationsPage: () => void
  goToPreviousAnnotationsPage: () => void
  annotationCurrentPage: number
  annotationTotalPages: number
}

describe('TeacherStudentsViewV2', () => {
  let wrapper: ReturnType<typeof mount>
  let router: ReturnType<typeof createRouter>
  let vm: TeacherStudentsViewExposed

  beforeEach(async () => {
    router = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/teacher/:id?',
          name: 'teacher',
          component: TeacherStudentsView,
        },
      ],
    })

    await router.push('/teacher/0')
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
          ResultsLayout: {
            template:
              '<div><slot /><slot name="tab-notes" /><slot name="tab-projets" /><slot name="tab-parcours" /><slot name="tab-annotations" /></div>',
          },
        },
      },
    })

    await flushPromises()

    vm = wrapper.vm as unknown as TeacherStudentsViewExposed
  })

  it('handleSelectStudent updates state', () => {
    vm.handleSelectStudent(42)

    expect(vm.activeCard).toBe(42)
    expect(vm.activeIndex).toBe(0)
  })

  it('does not set activeCard if student id not found', async () => {
    await router.push('/teacher/999')
    await flushPromises()

    expect(vm.activeCard).toBeUndefined()
  })

  it('setActive changes tab index', () => {
    vm.setActive(3)

    expect(vm.activeIndex).toBe(3)
  })

  it('route watcher resets activeCard', async () => {
    await router.push('/teacher')
    await flushPromises()

    expect(vm.activeCard).toBeUndefined()
  })

  it('status helpers work', () => {
    expect(vm.getStatusColor('valid')).toBe('text-green-primary')
    expect(vm.getStatusColor('invalid')).toBe('text-red-primary')
    expect(vm.getStatusColor('pending')).toBe('text-orange-primary')

    expect(vm.getStatusIcon('valid')).toBeDefined()
    expect(vm.getStatusIcon('invalid')).toBeDefined()
    expect(vm.getStatusIcon('pending')).toBeDefined()
  })

  it('pagination logic executes', () => {
    vm.goToNextAnnotationsPage()
    vm.goToPreviousAnnotationsPage()

    expect(vm.annotationCurrentPage).toBeGreaterThanOrEqual(1)
  })

  it('projectsByLevel is computed', () => {
    expect(Array.isArray(vm.projectsByLevel)).toBe(true)
  })

  it('does not go below page 1', () => {
    vm.goToPreviousAnnotationsPage()
    expect(vm.annotationCurrentPage).toBe(1)
  })

  it('does not exceed max page', () => {
    vm.annotationCurrentPage = vm.annotationTotalPages
    vm.goToNextAnnotationsPage()

    expect(vm.annotationCurrentPage).toBe(vm.annotationTotalPages)
  })

  it('adds student via handleSelectStudent', () => {
    vm.handleSelectStudent(10)

    expect(vm.activeCard).toBe(10)
    expect(vm.activeIndex).toBe(0)
  })

  it('clears activeCard when route id becomes invalid', async () => {
    await router.push('/teacher/0')
    await flushPromises()

    await router.push('/teacher')
    await flushPromises()

    expect(vm.activeCard).toBeUndefined()
  })
})
