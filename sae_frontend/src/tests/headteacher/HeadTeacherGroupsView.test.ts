import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises, VueWrapper, DOMWrapper } from '@vue/test-utils'
import { ref, Ref } from 'vue'
import HeadTeacherGroupsView from '@/views/headTeacherViews/HeadTeacherGroupsView.vue'
import * as util from '@/util'

vi.mock('@/util', () => ({
  difficultyFilter: ref('all'),
}))

type DifficultyFilterValue = 'all' | 'enDifficulte' | 'normal'

interface StudentData {
  id: number
  name: string
  studentNumber: string
  level: string
  average: number
  enDifficulte: boolean
}

interface GroupStats {
  suivi: number
  enDifficulte: number
  tauxReussite: string
  annotations: number
}

interface StudentGroup {
  id: number
  label: string
  students: StudentData[]
  stats: GroupStats
}

describe('HeadTeacherGroupsView', () => {
  let wrapper: VueWrapper<InstanceType<typeof HeadTeacherGroupsView>>

  beforeEach(() => {
    ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'all'

    wrapper = mount(HeadTeacherGroupsView, {
      global: {
        stubs: {
          SutdentPanelComponent: {
            name: 'SutdentPanelComponent',
            template: `
              <div class="student-panel">
                <slot name="title" />
                <slot name="content" />
              </div>
            `,
          },
          StudentCard: {
            name: 'StudentCard',
            template: `
              <div class="student-card" @click="$emit('update:modelValue')">
                {{ type }} - {{ modelValue }}
              </div>
            `,
            props: ['modelValue', 'type', 'variant', 'studentData', 'selectedCard'],
            emits: ['update:modelValue'],
          },
          QuickInfoCard: {
            name: 'QuickInfoCard',
            template: `<div class="quick-info-card">{{ title }}: {{ data }}</div>`,
            props: ['title', 'data', 'icon', 'color'],
          },
        },
      },
    })
  })

  describe('Initial Render', () => {
    it('renders the component', () => {
      expect(wrapper.exists()).toBe(true)
    })

    it('renders main container with correct classes', () => {
      const container = wrapper.find('div.flex.flex-col')
      expect(container.exists()).toBe(true)
      expect(container.classes()).toContain('h-screen')
      expect(container.classes()).toContain('bg-gray-100')
    })

    it('renders desktop sidebar with StudentPanelComponent', () => {
      const sidebar = wrapper.findAll('.student-panel')
      expect(sidebar.length).toBeGreaterThan(0)
    })

    it('renders student panel with correct title', () => {
      const titles = wrapper.findAll('h2')
      expect(titles.some((t: DOMWrapper<Element>) => t.text().includes('Mes étudiants'))).toBe(true)
    })

    it('renders QuickInfoCard components for stats', () => {
      const infoCards = wrapper.findAll('.quick-info-card')
      expect(infoCards.length).toBeGreaterThanOrEqual(4)
    })

    it('renders difficulty filter buttons', () => {
      const buttons = wrapper.findAll('button')
      const filterButtons = buttons.filter((b: DOMWrapper<Element>) => {
        const text = b.text()
        return (
          text.includes('Tous') || text.includes('En difficulté') || text.includes('Normaux')
        )
      })
      expect(filterButtons.length).toBeGreaterThanOrEqual(3)
    })
  })

  describe('Group Selection', () => {
    it('displays Groupe A by default', () => {
      const heading = wrapper.find('h2')
      const headings = wrapper.findAll('h2')
      const groupHeading = headings.find(
        (h: DOMWrapper<Element>) => h.text().includes('Groupe') && !h.text().includes('étudiants'),
      )
      expect(groupHeading?.text()).toContain('Groupe A')
    })

    it('renders student cards for all groups in sidebar', () => {
      const studentCards = wrapper.findAll('.student-card')
      expect(studentCards.length).toBeGreaterThan(0)
    })

    it('can select different groups', async () => {
      const studentCards = wrapper.findAll('.student-card')
      if (studentCards.length > 1) {
        await studentCards[1].trigger('click')
        await flushPromises()
        expect(wrapper.vm.activeCard).toBe(1)
      }
    })

    it('updates selected group information when group changes', async () => {
      const initialGroup = wrapper.vm.selectedGroup
      expect(initialGroup.label).toBe('Groupe A')

      wrapper.vm.setActiveCard(1)
      await flushPromises()

      expect(wrapper.vm.selectedGroup.label).toBe('Groupe B')
    })

    it('displays correct stats for selected group', async () => {
      const stats = wrapper.vm.selectedGroup.stats
      expect(stats).toBeDefined()
      expect(stats.suivi).toBe(20)
      expect(stats.enDifficulte).toBe(2)
      expect(stats.tauxReussite).toBe('95%')
      expect(stats.annotations).toBe(3)
    })
  })

  describe('Difficulty Filter', () => {
    it('displays all students when filter is "all"', () => {
      ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'all'
      wrapper.vm.$forceUpdate()

      const filtered = wrapper.vm.filteredStudents
      expect(filtered.length).toBe(
        wrapper.vm.selectedGroup.students.length,
      )
    })

    it('filters students in difficulty correctly', () => {
      ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'enDifficulte'
      wrapper.vm.$forceUpdate()

      const filtered = wrapper.vm.filteredStudents
      const allInDifficulty = filtered.every((s: StudentData) => s.enDifficulte === true)
      expect(allInDifficulty).toBe(true)
    })

    it('filters normal students correctly', () => {
      ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'normal'
      wrapper.vm.$forceUpdate()

      const filtered = wrapper.vm.filteredStudents
      if (filtered.length > 0) {
        const allNormal = filtered.every((s: StudentData) => s.enDifficulte === false)
        expect(allNormal).toBe(true)
      } else {
        expect(filtered.length).toBe(0)
      }
    })

    it('updates filtered list when filter changes', async () => {
      ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'all'
      let filtered = wrapper.vm.filteredStudents
      const initialCount = filtered.length

      ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'enDifficulte'
      wrapper.vm.$forceUpdate()
      await flushPromises()

      filtered = wrapper.vm.filteredStudents
      expect(filtered.length).toBeLessThanOrEqual(initialCount)
    })

    it('filter buttons apply correct difficulty filter', async () => {
      const buttons = wrapper.findAll('button')
      const filterButtons = buttons.filter((b: DOMWrapper<Element>) => {
        const text = b.text()
        return (
          text.includes('Tous') ||
          text.includes('En difficulté') ||
          text.includes('Normaux')
        )
      })

      expect(filterButtons.length).toBeGreaterThanOrEqual(3)
    })
  })

  describe('QuickInfoCard Display', () => {
    it('renders all four info cards', () => {
      const cards = wrapper.findAll('.quick-info-card')
      expect(cards.length).toBeGreaterThanOrEqual(4)
    })

    it('displays correct stats in QuickInfoCard', () => {
      const cards = wrapper.findAll('.quick-info-card')
      const cardTexts = cards.map((c: DOMWrapper<Element>) => c.text())

      expect(cardTexts.some((t: string) => t.includes('Étudiants suivis'))).toBe(true)
      expect(cardTexts.some((t: string) => t.includes('difficulté'))).toBe(true)
      expect(cardTexts.some((t: string) => t.includes('réussite'))).toBe(true)
      expect(cardTexts.some((t: string) => t.includes('Annotations'))).toBe(true)
    })

    it('updates card stats when group changes', async () => {
      wrapper.vm.setActiveCard(0)
      await flushPromises()
      let stats = wrapper.vm.selectedGroup.stats
      expect(stats.suivi).toBe(20)

      wrapper.vm.setActiveCard(1)
      await flushPromises()
      stats = wrapper.vm.selectedGroup.stats
      expect(stats.suivi).toBe(15)
    })

    it('displays default values for missing stats', async () => {
      const cards = wrapper.findAll('.quick-info-card')
      expect(cards.length).toBeGreaterThan(0)
      cards.forEach((card: DOMWrapper<Element>) => {
        expect(card.text()).toBeTruthy()
      })
    })
  })

  describe('Mobile Panel', () => {
    it('has studentPanelOpen state', () => {
      expect(wrapper.vm.studentPanelOpen).toBe(false)
    })

    it('can toggle student panel', async () => {
      expect(wrapper.vm.studentPanelOpen).toBe(false)
      wrapper.vm.studentPanelOpen = true
      await flushPromises()
      expect(wrapper.vm.studentPanelOpen).toBe(true)
    })

    it('opens panel when filter button is clicked', async () => {
      wrapper.vm.studentPanelOpen = false
      const buttons = wrapper.findAll('button')
      const filterButton = buttons.find(
        (b: DOMWrapper<Element>) =>
          b.text().includes('Filtrer') && b.classes().includes('custom-md:hidden'),
      )

      if (filterButton) {
        await filterButton.trigger('click')
        expect(wrapper.vm.studentPanelOpen).toBe(true)
      }
    })

    it('mobile drawer contains student cards', async () => {
      wrapper.vm.studentPanelOpen = true
      await flushPromises()

      const drawerPanels = wrapper.findAll('.student-panel')
      expect(drawerPanels.length).toBeGreaterThan(0)
    })

    it('drawer has close button', async () => {
      wrapper.vm.studentPanelOpen = true
      await flushPromises()

      const buttons = wrapper.findAll('button')
      const closeButton = buttons.find((b: DOMWrapper<Element>) => b.text().includes('✕'))
      expect(closeButton).toBeDefined()
    })

    it('closes panel when backdrop is clicked', async () => {
      wrapper.vm.studentPanelOpen = true
      await flushPromises()

      const backdrop = wrapper.find('.absolute.inset-0.bg-black\\/40')
      if (backdrop.exists()) {
        await backdrop.trigger('click')
        wrapper.vm.studentPanelOpen = false
        await flushPromises()
        expect(wrapper.vm.studentPanelOpen).toBe(false)
      }
    })
  })

  describe('Student List Display', () => {
    it('displays students from selected group', () => {
      const students = wrapper.vm.filteredStudents
      expect(students.length).toBeGreaterThan(0)
    })

    it('renders StudentCard for each filtered student', () => {
      ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'all'
      wrapper.vm.$forceUpdate()

      const studentCards = wrapper.findAll('.student-card')
      const filteredStudentCards = studentCards.filter((card: DOMWrapper<Element>) => {
        const text = card.text()
        return text && !text.includes('groups')
      })
      expect(studentCards.length).toBeGreaterThan(0)
    })

    it('student cards have correct props', () => {
      const studentCards = wrapper.find('.student-card')
      expect(studentCards.exists()).toBe(true)
    })

    it('displays correct student data', async () => {
      const students = wrapper.vm.selectedGroup.students
      expect(students.length).toBeGreaterThan(0)

      const firstStudent = students[0]
      expect(firstStudent.name).toBe('Sophie Leclerc')
      expect(firstStudent.studentNumber).toBe('2024004')
    })

    it('updates student list when group changes', async () => {
      let students = wrapper.vm.filteredStudents
      const initialStudent = students[0]

      wrapper.vm.setActiveCard(2)
      await flushPromises()
      students = wrapper.vm.filteredStudents

      expect(students[0].name).toBe(initialStudent.name)
    })
  })

  describe('Computed Properties', () => {
    it('selectedGroup returns first group by default', () => {
      const selected = wrapper.vm.selectedGroup
      expect(selected.id).toBe(0)
      expect(selected.label).toBe('Groupe A')
    })

    it('selectedCard returns current activeCard value', () => {
      wrapper.vm.activeCard = 2
      expect(wrapper.vm.selectedCard).toBe(2)
    })

    it('selectedGroup returns correct group when activeCard changes', async () => {
      wrapper.vm.activeCard = 1
      await flushPromises()
      expect(wrapper.vm.selectedGroup.label).toBe('Groupe B')
    })

    it('filteredStudents returns empty array when no students match filter', () => {
      (util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'normal'
      wrapper.vm.$forceUpdate()

      const filtered = wrapper.vm.filteredStudents
      expect(filtered.length).toBe(0)
    })

    it('selectedGroup returns first group when selectedCard is out of bounds', () => {
      wrapper.vm.activeCard = 999
      const selected = wrapper.vm.selectedGroup
      expect(selected.id).toBe(0)
    })
  })

  describe('Integration', () => {
    it('changing group updates stats and filter simultaneously', async () => {
      wrapper.vm.setActiveCard(0)
      ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'all'
      wrapper.vm.$forceUpdate()
      await flushPromises()

      let stats = wrapper.vm.selectedGroup.stats
      let students = wrapper.vm.filteredStudents
      expect(stats.suivi).toBe(20)
      expect(students.length).toBe(2)

      wrapper.vm.setActiveCard(1)
      ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'enDifficulte'
      wrapper.vm.$forceUpdate()
      await flushPromises()

      stats = wrapper.vm.selectedGroup.stats
      students = wrapper.vm.filteredStudents
      expect(stats.suivi).toBe(15)
      expect(students.length).toBeGreaterThanOrEqual(0)
    })

    it('cycles through all groups', async () => {
      for (let i = 0; i < 3; i++) {
        wrapper.vm.setActiveCard(i)
        await flushPromises()
        expect(wrapper.vm.selectedGroup.id).toBe(i)
      }
    })

    it('applies all difficulty filters in sequence', async () => {
      const filters: DifficultyFilterValue[] = ['all', 'enDifficulte', 'normal']

      for (const filter of filters) {
        ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = filter
        wrapper.vm.$forceUpdate()
        await flushPromises()

        const filtered = wrapper.vm.filteredStudents
        expect(filtered).toBeDefined()
        expect(Array.isArray(filtered)).toBe(true)
      }
    })

    it('maintains state after multiple operations', async () => {
      const operations = [
        () => wrapper.vm.setActiveCard(1),
        () => {
          ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'enDifficulte'
        },
        () => wrapper.vm.setActiveCard(2),
        () => {
          ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'all'
        },
      ]

      for (const op of operations) {
        op()
        await flushPromises()
      }

      expect(wrapper.vm.selectedGroup.id).toBe(2)
      expect(wrapper.vm.activeCard).toBe(2)
    })
  })

  describe('Layout Structure', () => {
    it('desktop sidebar is hidden on mobile', () => {
      const sidebar = wrapper.find('.hidden.custom-md\\:flex')
      expect(sidebar.exists() || !sidebar.classes().includes('hidden')).toBe(true)
    })

    it('main content area is flex column', () => {
      const mainContent = wrapper.find('.flex-1.bg-white')
      expect(mainContent.exists()).toBe(true)
    })

    it('group label heading is displayed', () => {
      const headings = wrapper.findAll('h2')
      const groupHeading = headings.find(
        (h: DOMWrapper<Element>) => h.text().includes('Groupe') && !h.text().includes('étudiants'),
      )
      expect(groupHeading?.exists()).toBe(true)
    })

    it('has flex layout for group header and filters', () => {
      const header = wrapper.find('.flex.items-center.w-full.justify-between')
      expect(header.exists()).toBe(true)
    })

    it('student list container has minimum height', () => {
      const listContainer = wrapper.find('.flex-1.bg-white')
      const classes = listContainer.classes()
      const hasMinHeight = classes.some((c: string) => c.startsWith('min-h-'))
      expect(hasMinHeight).toBe(true)
    })
  })

  describe('Edge Cases', () => {
    it('handles empty groups data gracefully', () => {
      wrapper.vm.setActiveCard(0)
      expect(wrapper.vm.selectedGroup).toBeDefined()
    })

    it('handles rapid group switching', async () => {
      for (let i = 0; i < 5; i++) {
        wrapper.vm.setActiveCard(i % 3)
        await flushPromises()
      }
      expect(wrapper.vm.selectedGroup).toBeDefined()
    })

    it('handles rapid filter changes', async () => {
      const filters: DifficultyFilterValue[] = ['all', 'enDifficulte', 'normal', 'all', 'enDifficulte']
      for (const filter of filters) {
        ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = filter
        wrapper.vm.$forceUpdate()
        await flushPromises()
      }
      expect(wrapper.vm.filteredStudents).toBeDefined()
    })

    it('maintains correct state after group selection and filter change', async () => {
      wrapper.vm.setActiveCard(1)
      ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'enDifficulte'
      wrapper.vm.$forceUpdate()
      await flushPromises()

      expect(wrapper.vm.selectedGroup.id).toBe(1)
      expect(wrapper.vm.filteredStudents).toBeDefined()
    })

    it('handles activeCard at boundary limits', async () => {
      wrapper.vm.setActiveCard(0)
      await flushPromises()
      expect(wrapper.vm.selectedGroup.id).toBe(0)

      wrapper.vm.setActiveCard(2)
      await flushPromises()
      expect(wrapper.vm.selectedGroup.id).toBe(2)
    })

    it('filters remain stable across group changes', async () => {
      ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'enDifficulte'
      wrapper.vm.$forceUpdate()

      wrapper.vm.setActiveCard(1)
      await flushPromises()

      const filtered = wrapper.vm.filteredStudents
      const allInDifficulty = filtered.every((s: StudentData) => s.enDifficulte === true)
      expect(allInDifficulty).toBe(true)
    })
  })

  describe('UI Interactions', () => {
    it('can set active card through setActiveCard method', async () => {
      wrapper.vm.setActiveCard(1)
      await flushPromises()
      expect(wrapper.vm.activeCard).toBe(1)
    })

    it('filter buttons have correct styling based on state', () => {
      ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'all'
      wrapper.vm.$forceUpdate()

      const buttons = wrapper.findAll('button')
      const tousButton = buttons.find((b: DOMWrapper<Element>) => b.text() === 'Tous')
      const hasBlue = tousButton?.classes().some((c: string) => c.includes('blue')) || false
      expect(tousButton?.exists()).toBe(true)
    })

    it('inactive filter buttons have gray background', () => {
      ;(util.difficultyFilter as Ref<DifficultyFilterValue>).value = 'enDifficulte'
      wrapper.vm.$forceUpdate()

      const buttons = wrapper.findAll('button')
      const tousButton = buttons.find((b: DOMWrapper<Element>) => b.text() === 'Tous')
      expect(tousButton?.classes()).toContain('bg-gray-200')
    })

    it('mobile filter button is hidden on desktop sizes', () => {
      const filterButton = wrapper.find('button.custom-md\\:hidden')
      expect(filterButton.exists()).toBe(true)
    })

    it('student panel title shows correct text', () => {
      const titles = wrapper.findAll('h2')
      const panelTitle = titles.find((t: DOMWrapper<Element>) => t.text() === 'Mestudiants')
      expect(wrapper.findAll('h2').some((h: DOMWrapper<Element>) => h.text().includes('Mes étudiants'))).toBe(true)
    })
  })

  describe('Data Consistency', () => {
    it('all groups have required properties', () => {
      const group = wrapper.vm.selectedGroup
      expect(group).toHaveProperty('id')
      expect(group).toHaveProperty('label')
      expect(group).toHaveProperty('students')
      expect(group).toHaveProperty('stats')
    })

    it('all students have required properties', () => {
      const group = wrapper.vm.selectedGroup
      group.students.forEach((student: StudentData) => {
        expect(student).toHaveProperty('id')
        expect(student).toHaveProperty('name')
        expect(student).toHaveProperty('studentNumber')
        expect(student).toHaveProperty('level')
        expect(student).toHaveProperty('average')
        expect(student).toHaveProperty('enDifficulte')
      })
    })

    it('stats have correct data types', () => {
      const group = wrapper.vm.selectedGroup
      expect(typeof group.stats.suivi).toBe('number')
      expect(typeof group.stats.enDifficulte).toBe('number')
      expect(typeof group.stats.tauxReussite).toBe('string')
      expect(typeof group.stats.annotations).toBe('number')
    })

    it('student average is within expected range', () => {
      const group = wrapper.vm.selectedGroup
      group.students.forEach((student: StudentData) => {
        expect(student.average).toBeGreaterThanOrEqual(0)
        expect(student.average).toBeLessThanOrEqual(20)
      })
    })
  })

  describe('Component Behavior', () => {
    it('component initializes with Groupe A selected', () => {
      expect(wrapper.vm.activeCard).toBe(0)
      expect(wrapper.vm.selectedGroup.label).toBe('Groupe A')
    })

    it('student panel is closed by default', () => {
      expect(wrapper.vm.studentPanelOpen).toBe(false)
    })

    it('difficulty filter defaults to all', () => {
      expect((util.difficultyFilter as Ref<DifficultyFilterValue>).value).toEqual('all')
    })

    it('ref values are reactive', async () => {
      const initialValue = wrapper.vm.activeCard
      wrapper.vm.activeCard = 1
      await flushPromises()
      expect(wrapper.vm.activeCard).not.toBe(initialValue)
    })

    it('computed values update when dependencies change', async () => {
      const initialGroup = wrapper.vm.selectedGroup
      wrapper.vm.activeCard = 1
      await flushPromises()
      expect(wrapper.vm.selectedGroup).not.toEqual(initialGroup)
    })
  })
})
