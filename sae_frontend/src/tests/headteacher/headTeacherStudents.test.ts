import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { createRouter, createMemoryHistory } from 'vue-router'
import { createPinia } from 'pinia'
import HeadTeacherStudentsView from '@/views/headTeacherViews/HeadTeacherStudentsView.vue'

vi.mock('@/components/student/StudentCard.vue', () => ({
  default: defineComponent({
    name: 'StudentCard',
    props: ['variant', 'selectedCard', 'type', 'studentData', 'basePath', 'clickable'],
    template: '<div data-testid="student-card">{{ studentData?.name }}</div>',
  }),
}))

vi.mock('@/components/common/TabNav.vue', () => ({
  default: defineComponent({
    name: 'TabNav',
    props: ['href', 'label', 'modelValue'],
    emits: ['update:modelValue'],
    template:
      '<button :data-active="modelValue" :data-testid="\'tab-\' + label" @click="$emit(\'update:modelValue\', true)">{{ label }}</button>',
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
    template: '<div data-testid="result-dropdown"><span>{{ label }}</span><slot /></div>',
  }),
}))

vi.mock('@/components/student/gradeCardComponent.vue', () => ({
  default: defineComponent({
    name: 'GradeCardComponent',
    props: ['label', 'note'],
    template: '<div data-testid="grade-card">{{ label }}: {{ note }}</div>',
  }),
}))

vi.mock('@/components/student/StudentSearchBar.vue', () => ({
  default: defineComponent({
    name: 'StudentSearchBar',
    props: ['students'],
    emits: ['select-student'],
    template:
      '<input data-testid="search-bar" @input="$emit(\'select-student\', parseInt($event.target.value))" />',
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
  mentionClass: (mention: string) =>
    `mention-${mention.toLowerCase().replace(/\s/g, '-')}`,
}))

vi.mock('@/stores/studentStore.ts', () => ({
  useStudentStore: () => ({
    students: [
      { firstName: 'Alice', lastName: 'Dupont' },
      { firstName: 'Bob', lastName: 'Martin' },
    ],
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
            ueLabel: 'UE1 - Programmation',
            ueStatus: 'valid',
            subjects: [
              {
                label: 'Algorithmique',
                note: 14,
                evaluations: [{ label: 'TP Algo', note: 14 }],
              },
            ],
          },
          {
            ueLabel: 'UE2 - Langues',
            ueStatus: 'invalid',
            subjects: [
              {
                label: 'Anglais',
                note: 8,
                evaluations: [{ label: 'Examen oral', note: 8 }],
              },
            ],
          },
        ],
      },
      {
        studentName: 'Martin',
        studentFirstName: 'Bob',
        ues: [
          {
            ueLabel: 'UE1 - Mathématiques',
            ueStatus: 'pending',
            subjects: [
              {
                label: 'Maths',
                note: 9,
                evaluations: [{ label: 'DS Maths', note: 9 }],
              },
            ],
          },
        ],
      },
    ]),
  },
}))

vi.mock('@/services/apiService.ts', () => ({
  default: {
    getStudentGrades: vi.fn().mockResolvedValue([
      {
        studentName: 'Dupont',
        studentFirstName: 'Alice',
        ues: [
          {
            ueLabel: 'UE1 - Programmation',
            ueStatus: 'valid',
            subjects: [
              {
                label: 'Algorithmique',
                note: 14,
                evaluations: [{ label: 'TP Algo', note: 14 }],
              },
            ],
          },
          {
            ueLabel: 'UE2 - Langues',
            ueStatus: 'invalid',
            subjects: [
              {
                label: 'Anglais',
                note: 8,
                evaluations: [{ label: 'Examen oral', note: 8 }],
              },
            ],
          },
        ],
      },
      {
        studentName: 'Martin',
        studentFirstName: 'Bob',
        ues: [
          {
            ueLabel: 'UE1 - Mathématiques',
            ueStatus: 'pending',
            subjects: [
              {
                label: 'Maths',
                note: 9,
                evaluations: [{ label: 'DS Maths', note: 9 }],
              },
            ],
          },
        ],
      },
    ]),
  },
}))

// --- Router ---

const createTestRouter = () =>
  createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/headteacher/students', component: { template: '<div />' } },
      { path: '/headteacher/students/:id', component: { template: '<div />' } },
    ],
  })

// --- Tests ---

describe('HeadTeacherStudentsView', () => {
  let router: ReturnType<typeof createTestRouter>

  beforeEach(() => {
    router = createTestRouter()
  })

  const mountView = async (path = '/headteacher/students') => {
    await router.push(path)
    await router.isReady()
    const pinia = createPinia()
    const wrapper = mount(HeadTeacherStudentsView, {
      global: { plugins: [router, pinia] },
    })
    await flushPromises()
    return wrapper
  }

  describe('empty state (no student selected)', () => {
    it('renders the search bar', async () => {
      const wrapper = await mountView()
      expect(wrapper.find('[data-testid="search-bar"]').exists()).toBe(true)
    })

    it('shows placeholder when no student is selected', async () => {
      const wrapper = await mountView()
      expect(wrapper.text()).toContain('Recherchez un étudiant')
    })

    it('does not render student card when no student selected', async () => {
      const wrapper = await mountView()
      expect(wrapper.find('[data-testid="student-card"]').exists()).toBe(false)
    })
  })

  describe('route-based student selection', () => {
    it('selects Alice Dupont when id=1', async () => {
      const wrapper = await mountView('/headteacher/students/1')
      expect(wrapper.find('[data-testid="student-card"]').text()).toContain('Alice Dupont')
    })

    it('selects Bob Martin when id=2', async () => {
      const wrapper = await mountView('/headteacher/students/2')
      expect(wrapper.find('[data-testid="student-card"]').text()).toContain('Bob Martin')
    })

    it('shows placeholder when route id does not match any student', async () => {
      const wrapper = await mountView('/headteacher/students/999')
      expect(wrapper.find('[data-testid="student-card"]').exists()).toBe(false)
      expect(wrapper.text()).toContain('Recherchez un étudiant')
    })
  })

  describe('student selection via search bar', () => {
    it('selects a student when select-student is emitted', async () => {
      const wrapper = await mountView()
      await wrapper.findComponent({ name: 'StudentSearchBar' }).vm.$emit('select-student', 1)
      await flushPromises()
      expect(wrapper.find('[data-testid="student-card"]').text()).toContain('Alice Dupont')
    })

    it('resets active tab to 0 when a new student is selected', async () => {
      const wrapper = await mountView('/headteacher/students/1')
      const tabNavs = wrapper.findAllComponents({ name: 'TabNav' })
      await tabNavs[2].trigger('click')

      await wrapper.findComponent({ name: 'StudentSearchBar' }).vm.$emit('select-student', 2)
      await flushPromises()

      const layout = wrapper.findComponent({ name: 'ResultsLayout' })
      expect(layout.props('activeIndex')).toBe(0)
    })
  })

  describe('tabs content', () => {
    it('renders 4 tab navigation items', async () => {
      const wrapper = await mountView('/headteacher/students/1')
      const tabs = wrapper.findAllComponents({ name: 'TabNav' })
      expect(tabs.length).toBe(4)
      const labels = tabs.map((t) => t.props('label'))
      expect(labels).toContain('Parcours académique')
      expect(labels).toContain('Annotations')
      expect(labels).toContain('Notes')
      expect(labels).toContain('Projets')
    })

    it('renders UE dropdowns for selected student', async () => {
      const wrapper = await mountView('/headteacher/students/1')
      const dropdowns = wrapper.findAll('[data-testid="result-dropdown"]')
      expect(dropdowns.length).toBeGreaterThan(0)
      expect(wrapper.text()).toContain('Algorithmique')
    })

    it('renders grade cards inside subjects', async () => {
      const wrapper = await mountView('/headteacher/students/1')
      const gradeCards = wrapper.findAll('[data-testid="grade-card"]')
      expect(gradeCards.length).toBeGreaterThan(0)
      expect(wrapper.text()).toContain('TP Algo')
    })
  })

  describe('UE status icons', () => {
    it('shows check-circle for valid UE (Alice)', async () => {
      const wrapper = await mountView('/headteacher/students/1')
      expect(wrapper.find('[data-testid="icon-check"]').exists()).toBe(true)
    })

    it('shows cancel icon for invalid UE (Alice)', async () => {
      const wrapper = await mountView('/headteacher/students/1')
      expect(wrapper.find('[data-testid="icon-cancel"]').exists()).toBe(true)
    })

    it('shows hourglass icon for pending UE (Bob)', async () => {
      const wrapper = await mountView('/headteacher/students/2')
      expect(wrapper.find('[data-testid="icon-hourglass"]').exists()).toBe(true)
    })
  })

  describe('route watcher', () => {
    it('updates selected student when route changes', async () => {
      const wrapper = await mountView('/headteacher/students/1')
      expect(wrapper.find('[data-testid="student-card"]').text()).toContain('Alice Dupont')

      await router.push('/headteacher/students/2')
      await flushPromises()

      expect(wrapper.find('[data-testid="student-card"]').text()).toContain('Bob Martin')
    })

    it('clears selected student when navigating to base route', async () => {
      const wrapper = await mountView('/headteacher/students/1')
      expect(wrapper.find('[data-testid="student-card"]').exists()).toBe(true)

      await router.push('/headteacher/students')
      await flushPromises()

      expect(wrapper.find('[data-testid="student-card"]').exists()).toBe(false)
    })
  })
})
