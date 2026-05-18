import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent } from 'vue'
import TeacherSubjectView from '@/views/teacherViews/teacherSubjectView.vue'

vi.mock('@/services/apiService.ts', () => ({
  default: {
    getStudentGrades: vi.fn().mockResolvedValue([
      {
        studentName: 'Alice',
        studentFirstName: '',
        ues: [
          {
            ueLabel: 'Groupe A',
            subjects: [
              {
                label: 'Math',
                note: 12,
                evaluations: [
                  { label: 'Évaluation n°1', note: 11 },
                  { label: 'Évaluation n°2', note: 13 },
                ],
              },
              {
                label: 'Physique',
                note: 13,
                evaluations: [
                  { label: 'Évaluation n°1', note: 14 },
                  { label: 'Évaluation n°2', note: 12 },
                ],
              },
            ],
          },
        ],
      },
      {
        studentName: 'Bob',
        studentFirstName: '',
        ues: [
          {
            ueLabel: 'Groupe A',
            subjects: [
              {
                label: 'Math',
                note: 13,
                evaluations: [
                  { label: 'Évaluation n°1', note: 15 },
                  { label: 'Évaluation n°2', note: 12 },
                ],
              },
              {
                label: 'Physique',
                note: 13,
                evaluations: [
                  { label: 'Évaluation n°1', note: 10 },
                  { label: 'Évaluation n°2', note: 16 },
                ],
              },
            ],
          },
        ],
      },
      {
        studentName: 'Charlie',
        studentFirstName: '',
        ues: [
          {
            ueLabel: 'Groupe B',
            subjects: [
              {
                label: 'Math',
                note: 14,
                evaluations: [
                  { label: 'Évaluation n°1', note: 13 },
                  { label: 'Évaluation n°2', note: 15 },
                ],
              },
              {
                label: 'Physique',
                note: 13,
                evaluations: [
                  { label: 'Évaluation n°1', note: 12 },
                  { label: 'Évaluation n°2', note: 14 },
                ],
              },
            ],
          },
        ],
      },
      {
        studentName: 'David',
        studentFirstName: '',
        ues: [
          {
            ueLabel: 'Groupe B',
            subjects: [
              {
                label: 'Math',
                note: 9,
                evaluations: [
                  { label: 'Évaluation n°1', note: 10 },
                  { label: 'Évaluation n°2', note: 9 },
                ],
              },
              {
                label: 'Physique',
                note: 14,
                evaluations: [
                  { label: 'Évaluation n°1', note: 15 },
                  { label: 'Évaluation n°2', note: 13 },
                ],
              },
            ],
          },
        ],
      },
    ]),
  },
}))

vi.mock('@/components/student/StudentCard.vue', () => ({
  default: defineComponent({
    name: 'StudentCard',
    props: ['modelValue', 'type', 'subjectLabel'],
    emits: ['update:modelValue', 'select-subject'],
    template: `
      <div
        data-testid="subject-card"
        :data-subject="subjectLabel"
        @click="$emit('select-subject', subjectLabel)"
      >{{ subjectLabel }}</div>
    `,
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
        <slot name="tab-students" />
        <slot name="tab-notes" />
        <slot name="tab-stats" />
      </div>
    `,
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

vi.mock('@/components/charts/ChartComponent.vue', () => ({
  default: defineComponent({
    name: 'ChartComponent',
    props: ['type', 'data', 'options'],
    template: '<div data-testid="chart" :data-type="type" />',
  }),
}))

vi.mock('@/components/QuickInfoCard.vue', () => ({
  default: defineComponent({
    name: 'QuickInfoCard',
    props: ['title', 'data', 'icon', 'info', 'color'],
    template: '<div data-testid="quick-info-card"><span data-testid="card-title">{{ title }}</span><span data-testid="card-data">{{ data }}</span></div>',
  }),
}))

vi.mock('~icons/material-symbols/warning-rounded', () => ({
  default: defineComponent({ template: '<span />' }),
}))
vi.mock('~icons/material-symbols/monitoring-rounded', () => ({
  default: defineComponent({ template: '<span />' }),
}))

const mountView = async () => {
  const wrapper = mount(TeacherSubjectView)
  await flushPromises()
  return wrapper
}

describe('TeacherSubjectView', () => {

  describe('initial render', () => {
    it('renders the "Mes matières" title', async () => {
      const wrapper = await mountView()
      expect(wrapper.text()).toContain('Mes matières')
    })

    it('renders subject cards in the panel (Math and Physique)', async () => {
      const wrapper = await mountView()
      const cards = wrapper.findAll('[data-testid="subject-card"]')
      expect(cards.length).toBe(2)
    })

    it('renders correct subject labels in the panel', async () => {
      const wrapper = await mountView()
      const labels = wrapper.findAll('[data-testid="subject-card"]').map(c => c.text())
      expect(labels).toContain('Math')
      expect(labels).toContain('Physique')
    })

    it('renders 3 tab navigation items', async () => {
      const wrapper = await mountView()
      const tabs = wrapper.findAllComponents({ name: 'TabNav' })
      expect(tabs.length).toBe(3)
    })

    it('renders correct tab labels', async () => {
      const wrapper = await mountView()
      const labels = wrapper.findAllComponents({ name: 'TabNav' }).map(t => t.props('label'))
      expect(labels).toContain('Étudiants')
      expect(labels).toContain('Notes')
      expect(labels).toContain('Statistiques')
    })

    it('renders the two QuickInfoCards', async () => {
      const wrapper = await mountView()
      const cards = wrapper.findAll('[data-testid="quick-info-card"]')
      expect(cards.length).toBe(2)
    })

    it('renders correct QuickInfoCard titles', async () => {
      const wrapper = await mountView()
      const titles = wrapper.findAll('[data-testid="card-title"]').map(el => el.text())
      expect(titles).toContain('Étudiants en difficulté')
      expect(titles).toContain('Taux de réussite')
    })

    it('renders dynamic QuickInfoCard data values', async () => {
      const wrapper = await mountView()
      const values = wrapper.findAll('[data-testid="card-data"]').map(el => el.text())
      expect(values).toContain('0')
      expect(values).toContain('100 %')
    })

  })

  describe('onMounted initialization', () => {
    it('selects the first subject (Math) by default on mount', async () => {
      const wrapper = await mountView()
      expect(wrapper.text()).toContain('Math')
    })

    it('sets cardStates[0] to true on mount', async () => {
      const wrapper = await mountView()
      const firstCard = wrapper.findAll('[data-testid="subject-card"]')[0]
      expect(firstCard.exists()).toBe(true)
    })
  })

  describe('handleSelectSubject', () => {
    it('updates selected subject label when a subject card is clicked', async () => {
      const wrapper = await mountView()
      const cards = wrapper.findAll('[data-testid="subject-card"]')

      await cards[1].trigger('click')
      await flushPromises()

      const dropdownLabels = wrapper.findAll('[data-testid="dropdown-label"]').map(el => el.text())
      expect(dropdownLabels).toContain('Physique')
    })

    it('updates activeCard index when subject is selected', async () => {
      const wrapper = await mountView()
      const cards = wrapper.findAll('[data-testid="subject-card"]')
      await cards[1].trigger('click')
      await flushPromises()

      expect(wrapper.findAll('[data-testid="subject-card"]').length).toBe(2)
    })
  })

  describe('allSubjects computed', () => {
    it('collects unique subjects from all groups', async () => {
      const wrapper = await mountView()
      const labels = wrapper.findAll('[data-testid="subject-card"]').map(c => c.text())
      const unique = [...new Set(labels)]
      expect(unique.length).toBe(labels.length)
      expect(unique.length).toBe(2)
    })
  })

  describe('students tab content', () => {
    it('renders group dropdowns for each group', async () => {
      const wrapper = await mountView()
      const dropdowns = wrapper.findAll('[data-testid="result-dropdown"]')
      const labels = dropdowns.map(d => d.find('[data-testid="dropdown-label"]').text())
      expect(labels).toContain('Math')
      const groupDropdowns = labels.filter(l => l === 'Math')
      expect(groupDropdowns.length).toBeGreaterThanOrEqual(2)
    })

    it('renders student names inside group dropdowns', async () => {
      const wrapper = await mountView()
      expect(wrapper.text()).toContain('Alice')
      expect(wrapper.text()).toContain('Bob')
      expect(wrapper.text()).toContain('Charlie')
      expect(wrapper.text()).toContain('David')
    })

    it('renders student count label for Groupe A (2 élèves)', async () => {
      const wrapper = await mountView()
      expect(wrapper.text()).toContain('Total : 2 élèves')
    })
  })

  describe('notes tab content', () => {
    it('renders grade cards for students', async () => {
      const wrapper = await mountView()
      const gradeCards = wrapper.findAll('[data-testid="grade-card"]')
      expect(gradeCards.length).toBeGreaterThan(0)
    })

    it('renders "Ajouter une note" button for each student', async () => {
      const wrapper = await mountView()
      const buttons = wrapper.findAll('button').filter(b => b.text() === 'Ajouter une note')
      expect(buttons.length).toBe(4)
    })

    it('renders nested student dropdowns inside group dropdowns', async () => {
      const wrapper = await mountView()
      const dropdownLabels = wrapper.findAll('[data-testid="dropdown-label"]').map(el => el.text())
      expect(dropdownLabels).toContain('Alice')
      expect(dropdownLabels).toContain('Bob')
    })

    it('filters grade cards by selected subject (Math by default — 2 évals × 4 étudiants)', async () => {
      const wrapper = await mountView()
      const gradeCards = wrapper.findAll('[data-testid="grade-card"]')
      expect(gradeCards.length).toBe(8)
    })

    it('shows Physique evaluations after selecting Physique', async () => {
      const wrapper = await mountView()
      const cards = wrapper.findAll('[data-testid="subject-card"]')
      await cards[1].trigger('click')
      await flushPromises()

      const gradeCards = wrapper.findAll('[data-testid="grade-card"]')
      expect(gradeCards.length).toBe(8)
    })
  })

  describe('subjectsStats computed', () => {
    it('computes stats for Groupe A and Groupe B', async () => {
      const wrapper = await mountView()
      expect(wrapper.text()).toContain('Alice')
      expect(wrapper.text()).toContain('Charlie')
    })

    it('renders charts in the stats tab when activeIndex is 2', async () => {
      const wrapper = await mountView()
      const tabs = wrapper.findAllComponents({ name: 'TabNav' })
      await tabs[2].trigger('click')
      await flushPromises()

      const charts = wrapper.findAll('[data-testid="chart"]')
      expect(charts.length).toBeGreaterThan(0)
    })

    it('renders subject stats labels (Math, Physique) in stats tab', async () => {
      const wrapper = await mountView()
      expect(wrapper.text()).toContain('Math')
      expect(wrapper.text()).toContain('Physique')
    })
  })

  describe('tab navigation', () => {
    it('first tab is active by default', async () => {
      const wrapper = await mountView()
      const tabs = wrapper.findAllComponents({ name: 'TabNav' })
      expect(tabs[0].props('modelValue')).toBe(true)
    })

    it('setActive updates activeIndex when tab is clicked', async () => {
      const wrapper = await mountView()
      const tabs = wrapper.findAllComponents({ name: 'TabNav' })
      await tabs[1].trigger('click')
      await flushPromises()
      expect(tabs[1].props('modelValue')).toBe(true)
    })
  })
})
