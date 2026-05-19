import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createRouter, createMemoryHistory, type Router } from 'vue-router'
import { type ComponentPublicInstance } from 'vue'

import TeacherStudentsView from '@/views/teacherViews/teacherStudentsViewV2.vue'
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

type TeacherStudentsViewInstance = ComponentPublicInstance & {
  handleSelectStudent: (id: number) => void
  activeCard: number | undefined
  activeIndex: number
  setActive: (index: number) => void
  projectsByLevel: Array<{ level: string; projets: Projet[] }>
  getStatusIcon: (status: string) => unknown
  getStatusColor: (status: string) => string
}

describe('TeacherStudentsView.vue', () => {
  let wrapper: ReturnType<typeof mount>
  let router: Router
  let vm: TeacherStudentsViewInstance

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

    await router.push({ name: 'TeacherStudents', params: { id: '0' } })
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

    vm = wrapper.vm as unknown as TeacherStudentsViewInstance
  })

  it('affiche le message par défaut sans étudiant sélectionné', () => {
    expect(wrapper.text()).toContain('Recherchez un étudiant')
  })

  it('sélectionne un étudiant via handleSelectStudent', () => {
    vm.handleSelectStudent(0)
    expect(vm.activeCard).toBe(0)
    expect(vm.activeIndex).toBe(0)
  })

  it('change d’onglet avec setActive', () => {
    vm.setActive(2)
    expect(vm.activeIndex).toBe(2)
  })

  it('retourne une structure de projets par niveau', () => {
    vm.handleSelectStudent(0)

    const projects = vm.projectsByLevel

    expect(Array.isArray(projects)).toBe(true)

    if (projects.length > 0) {
      expect(typeof projects[0].level).toBe('string')
      expect(Array.isArray(projects[0].projets)).toBe(true)
    }
  })

  it('retourne couleur de statut correcte', () => {
    expect(vm.getStatusColor('valid')).toBe('text-green-primary')
    expect(vm.getStatusColor('invalid')).toBe('text-red-primary')
    expect(vm.getStatusColor('pending')).toBe('text-orange-primary')
  })

  it('retourne icône de statut définie', () => {
    expect(vm.getStatusIcon('valid')).toBeDefined()
    expect(vm.getStatusIcon('invalid')).toBeDefined()
    expect(vm.getStatusIcon('pending')).toBeDefined()
  })
})
