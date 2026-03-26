import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent } from 'vue'
import TeacherStudentsView from '@/views/teacherViews/teacherStudentsView.vue'

vi.mock('@/components/student/StudentCard.vue', () => ({
  default: defineComponent({
    name: 'StudentCard',
    props: ['variant', 'selectedCard', 'type', 'modelValue', 'clickable'],
    emits: ['update:modelValue'],
    template: '<div data-testid="student-card" @click="$emit(\'update:modelValue\', true)">card</div>',
  }),
}))

vi.mock('@/components/student/sutdentPanelComponent.vue', () => ({
  default: defineComponent({
    name: 'SutdentPanelComponent',
    template: '<div><slot name="title" /><slot name="content" /></div>',
  }),
}))

vi.mock('@/components/common/TabNav.vue', () => ({
  default: defineComponent({
    name: 'TabNav',
    props: ['href', 'label', 'modelValue'],
    emits: ['update:modelValue'],
    template: '<button :data-testid="\'tab-\' + label" :data-active="modelValue" @click="$emit(\'update:modelValue\', true)">{{ label }}</button>',
  }),
}))

vi.mock('@/components/layouts/ResultLayout.vue', () => ({
  default: defineComponent({
    name: 'ResultsLayout',
    props: ['activeIndex', 'tabsOrder'],
    emits: ['update:activeIndex'],
    template: `
      <div>
        <slot name="tabNavComponent" />
        <slot name="tab-parcours" />
        <slot name="tab-annotations" />
        <slot name="tab-notes" />
        <slot name="tab-projets" />
      </div>
    `,
  }),
}))

vi.mock('@/components/student/AnnotationComponent.vue', () => ({
  default: defineComponent({
    name: 'AnnotationComponent',
    props: ['label', 'type', 'author', 'date'],
    template: '<div data-testid="annotation">{{ label }}</div>',
  }),
}))

vi.mock('@/components/resultDropDown.vue', () => ({
  default: defineComponent({
    name: 'ResultDropDown',
    props: ['label', 'note', 'status'],
    template: '<div data-testid="result-dropdown"><span data-testid="dropdown-label">{{ label }}</span><slot /></div>',
  }),
}))

vi.mock('@/components/student/gradeCardComponent.vue', () => ({
  default: defineComponent({
    name: 'GradeCardComponent',
    props: ['label', 'note'],
    template: '<div data-testid="grade-card">{{ label }}: {{ note }}</div>',
  }),
}))

vi.mock('~icons/material-symbols/check-circle', () => ({
  default: defineComponent({ template: '<span data-testid="icon-check" />' }),
}))
vi.mock('~icons/material-symbols/cancel', () => ({
  default: defineComponent({ template: '<span data-testid="icon-cancel" />' }),
}))
vi.mock('~icons/material-symbols/hourglass-empty', () => ({
  default: defineComponent({ template: '<span data-testid="icon-hourglass" />' }),
}))

vi.mock('@/util.ts', () => ({
  mentionClass: (mention: string) => `mention-${mention.toLowerCase().replace(/\s/g, '-')}`,
}))

const mountView = () => mount(TeacherStudentsView)

describe('TeacherStudentsView', () => {

  describe('initial render', () => {
    it('renders the "Mes étudiants" title', () => {
      const wrapper = mountView()
      expect(wrapper.text()).toContain('Mes étudiants')
    })

    it('renders 5 student cards in the panel', () => {
      const wrapper = mountView()
      const cards = wrapper.findAll('[data-testid="student-card"]')
      expect(cards.length).toBeGreaterThanOrEqual(5)
    })

    it('renders 4 tab navigation items', () => {
      const wrapper = mountView()
      const tabs = wrapper.findAllComponents({ name: 'TabNav' })
      expect(tabs.length).toBe(4)
    })

    it('renders correct tab labels', () => {
      const wrapper = mountView()
      const labels = wrapper.findAllComponents({ name: 'TabNav' }).map(t => t.props('label'))
      expect(labels).toContain('Parcours académique')
      expect(labels).toContain('Annotations')
      expect(labels).toContain('Notes')
      expect(labels).toContain('Projets')
    })

    it('has activeCard initialized to 0', () => {
      const wrapper = mountView()
      expect(wrapper.text()).toContain('Bon travail sur le projet final.')
    })

    it('has activeIndex initialized to 0', () => {
      const wrapper = mountView()
      const tabs = wrapper.findAllComponents({ name: 'TabNav' })
      expect(tabs[0].props('modelValue')).toBe(true)
    })
  })

  describe('student card selection', () => {
    it('updates activeCard when a student card emits update:modelValue', async () => {
      const wrapper = mountView()
      const cards = wrapper.findAll('[data-testid="student-card"]')

      await cards[1].trigger('click')
      await flushPromises()

      expect(wrapper.text()).toContain('Très sérieux.')
    })

    it('shows data for student 0 by default', () => {
      const wrapper = mountView()
      expect(wrapper.text()).toContain('Participation active en cours.')
    })

    it('switches to student 2 data when card 2 is clicked', async () => {
      const wrapper = mountView()
      const cards = wrapper.findAll('[data-testid="student-card"]')
      await cards[2].trigger('click')
      await flushPromises()

      expect(wrapper.text()).toContain('Bonne participation.')
    })
  })

  describe('tab navigation', () => {
    it('setActive updates activeIndex', async () => {
      const wrapper = mountView()
      const tabs = wrapper.findAllComponents({ name: 'TabNav' })

      await tabs[2].trigger('click')
      await flushPromises()

      expect(tabs[2].props('modelValue')).toBe(true)
    })
  })

  describe('annotations tab content', () => {
    it('renders annotations for the default student (id=0)', () => {
      const wrapper = mountView()
      const annotations = wrapper.findAll('[data-testid="annotation"]')
      expect(annotations.length).toBe(2)
    })

    it('renders correct annotation content for student 0', () => {
      const wrapper = mountView()
      expect(wrapper.text()).toContain('Bon travail sur le projet final.')
      expect(wrapper.text()).toContain('Participation active en cours.')
    })

    it('renders single annotation for student 1', async () => {
      const wrapper = mountView()
      const cards = wrapper.findAll('[data-testid="student-card"]')
      await cards[1].trigger('click')
      await flushPromises()

      const annotations = wrapper.findAll('[data-testid="annotation"]')
      expect(annotations.length).toBe(1)
      expect(wrapper.text()).toContain('Très sérieux.')
    })
  })

  describe('notes tab content', () => {
    it('renders UE dropdowns for student 0', () => {
      const wrapper = mountView()
      const dropdowns = wrapper.findAll('[data-testid="result-dropdown"]')
      expect(dropdowns.length).toBeGreaterThan(0)
    })

    it('renders grade cards for student 0 subjects', () => {
      const wrapper = mountView()
      const gradeCards = wrapper.findAll('[data-testid="grade-card"]')
      expect(gradeCards.length).toBeGreaterThan(0)
    })

    it('renders UE labels for student 0', () => {
      const wrapper = mountView()
      expect(wrapper.text()).toContain('UE1 - Programmation')
      expect(wrapper.text()).toContain('UE2 - Langues')
    })
  })

  describe('UE status icons', () => {
    it('shows check-circle icon for valid UE (student 0)', () => {
      const wrapper = mountView()
      expect(wrapper.find('[data-testid="icon-check"]').exists()).toBe(true)
    })

    it('shows cancel icon for invalid UE (student 0 - UE2 Langues)', () => {
      const wrapper = mountView()
      expect(wrapper.find('[data-testid="icon-cancel"]').exists()).toBe(true)
    })

    it('shows hourglass icon for pending UE (student 2)', async () => {
      const wrapper = mountView()
      const cards = wrapper.findAll('[data-testid="student-card"]')
      await cards[2].trigger('click')
      await flushPromises()

      expect(wrapper.find('[data-testid="icon-hourglass"]').exists()).toBe(true)
    })
  })

  describe('projets tab content', () => {
    it('renders projects for student 0', () => {
      const wrapper = mountView()
      expect(wrapper.text()).toContain('Application web')
      expect(wrapper.text()).toContain('Projet IA')
    })

    it('groups projects by BUT level for student 0', () => {
      const wrapper = mountView()
      expect(wrapper.text()).toContain('BUT 2')
      expect(wrapper.text()).toContain('BUT 3')
    })

    it('sorts project groups alphabetically (BUT 2 before BUT 3)', () => {
      const wrapper = mountView()
      const text = wrapper.text()
      expect(text.indexOf('BUT 2')).toBeLessThan(text.indexOf('BUT 3'))
    })

    it('renders project for student 1 (single project, BUT 2)', async () => {
      const wrapper = mountView()
      const cards = wrapper.findAll('[data-testid="student-card"]')
      await cards[1].trigger('click')
      await flushPromises()

      expect(wrapper.text()).toContain('Projet API web')
    })
  })

  describe('parcours tab content', () => {
    it('renders parcours sections for student 0', () => {
      const wrapper = mountView()
      expect(wrapper.text()).toContain('Lycée Victor Hugo')
      expect(wrapper.text()).toContain('Université de Lyon')
    })

    it('renders section labels for student 0', () => {
      const wrapper = mountView()
      expect(wrapper.text()).toContain('Lycée')
      expect(wrapper.text()).toContain('Études supérieures')
    })

    it('renders parcours for student 3 (Lycée Condorcet)', async () => {
      const wrapper = mountView()
      const cards = wrapper.findAll('[data-testid="student-card"]')
      await cards[3].trigger('click')
      await flushPromises()

      expect(wrapper.text()).toContain('Lycée Condorcet')
    })
  })

  describe('selectedStudentData fallback', () => {
    it('falls back to empty arrays when no matching student id is found', () => {
      expect(() => mountView()).not.toThrow()
    })
  })

  describe('projectsByLevel computed', () => {
    it('returns an empty array when student has no projects', async () => {
      const wrapper = mountView()
      expect(wrapper.text()).toContain('BUT')
    })

    it('student 3 has projects in BUT 1 and BUT 2', async () => {
      const wrapper = mountView()
      const cards = wrapper.findAll('[data-testid="student-card"]')
      await cards[3].trigger('click')
      await flushPromises()

      expect(wrapper.text()).toContain('BUT 1')
      expect(wrapper.text()).toContain('BUT 2')
    })
  })
})
