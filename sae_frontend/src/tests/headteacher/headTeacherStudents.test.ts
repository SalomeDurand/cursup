import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { createRouter, createMemoryHistory } from 'vue-router'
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
  mentionClass: (mention: string) => `mention-${mention.toLowerCase().replace(/\s/g, '-')}`,
}))

const createTestRouter = () => {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/headteacher/students', component: { template: '<div />' } },
      { path: '/headteacher/students/:id', component: { template: '<div />' } },
    ],
  })
}

describe('HeadTeacherStudentsView', () => {
  let router: ReturnType<typeof createTestRouter>

  beforeEach(() => {
    router = createTestRouter()
  })

  const mountView = async (path = '/headteacher/students') => {
    await router.push(path)
    await router.isReady()
    const wrapper = mount(HeadTeacherStudentsView, {
      global: { plugins: [router] },
    })
    await flushPromises()
    return wrapper
  }

  describe('empty state (no student selected)', () => {
    it('renders the search bar', async () => {
      const wrapper = await mountView()
      expect(wrapper.find('[data-testid="search-bar"]').exists()).toBe(true)
    })

    it('shows the "Recherchez un étudiant" placeholder when no student is selected', async () => {
      const wrapper = await mountView()
      expect(wrapper.text()).toContain('Recherchez un étudiant')
    })

    it('does not render the student card when no student is selected', async () => {
      const wrapper = await mountView()
      expect(wrapper.find('[data-testid="student-card"]').exists()).toBe(false)
    })
  })

  describe('route-based student selection', () => {
    it('selects the student matching the route param id on mount', async () => {
      const wrapper = await mountView('/headteacher/students/123')
      expect(wrapper.find('[data-testid="student-card"]').text()).toContain('Jean Dupond')
    })

    it('selects Marie Martin when id=3232', async () => {
      const wrapper = await mountView('/headteacher/students/3232')
      expect(wrapper.find('[data-testid="student-card"]').text()).toContain('Marie Martin')
    })

    it('shows placeholder when route id does not match any student', async () => {
      const wrapper = await mountView('/headteacher/students/9999')
      expect(wrapper.find('[data-testid="student-card"]').exists()).toBe(false)
      expect(wrapper.text()).toContain('Recherchez un étudiant')
    })
  })

  describe('student selection via search bar', () => {
    it('selects a student when select-student is emitted', async () => {
      const wrapper = await mountView()
      expect(wrapper.find('[data-testid="student-card"]').exists()).toBe(false)

      await wrapper.findComponent({ name: 'StudentSearchBar' }).vm.$emit('select-student', 3232)
      await flushPromises()

      expect(wrapper.find('[data-testid="student-card"]').text()).toContain('Marie Martin')
    })

    it('resets active tab to 0 when a new student is selected', async () => {
      const wrapper = await mountView('/headteacher/students/123')

      const tabNavs = wrapper.findAllComponents({ name: 'TabNav' })
      await tabNavs[2].trigger('click')

      await wrapper.findComponent({ name: 'StudentSearchBar' }).vm.$emit('select-student', 3232)
      await flushPromises()

      const layout = wrapper.findComponent({ name: 'ResultsLayout' })
      expect(layout.props('activeIndex')).toBe(0)
    })
  })

  describe('tabs content', () => {
    it('renders tab navigation items', async () => {
      const wrapper = await mountView('/headteacher/students/123')
      const tabs = wrapper.findAllComponents({ name: 'TabNav' })
      expect(tabs.length).toBe(4)
      const labels = tabs.map((t) => t.props('label'))
      expect(labels).toContain('Parcours académique')
      expect(labels).toContain('Annotations')
      expect(labels).toContain('Notes')
      expect(labels).toContain('Projets')
    })

    it('renders annotations for selected student', async () => {
      const wrapper = await mountView('/headteacher/students/123')
      const annotations = wrapper.findAll('[data-testid="annotation"]')
      expect(annotations.length).toBeGreaterThan(0)
      expect(wrapper.text()).toContain('Bon travail sur le projet final.')
    })

    it('renders notes / UE dropdowns for selected student', async () => {
      const wrapper = await mountView('/headteacher/students/123')
      const dropdowns = wrapper.findAll('[data-testid="result-dropdown"]')
      expect(dropdowns.length).toBeGreaterThan(0)
    })

    it('renders grade cards inside UE subjects', async () => {
      const wrapper = await mountView('/headteacher/students/123')
      const gradeCards = wrapper.findAll('[data-testid="grade-card"]')
      expect(gradeCards.length).toBeGreaterThan(0)
    })

    it('renders parcours sections', async () => {
      const wrapper = await mountView('/headteacher/students/123')
      expect(wrapper.text()).toContain('Lycée Victor Hugo')
    })

    it('renders projects grouped by level', async () => {
      const wrapper = await mountView('/headteacher/students/123')
      expect(wrapper.text()).toContain('Application web')
    })
  })

  describe('UE status icons', () => {
    it('shows check-circle icon for valid UE', async () => {
      const wrapper = await mountView('/headteacher/students/123')
      // UE1 - Programmation is valid
      expect(wrapper.find('[data-testid="icon-check"]').exists()).toBe(true)
    })

    it('shows cancel icon for invalid UE', async () => {
      const wrapper = await mountView('/headteacher/students/123')
      // UE2 - Langues is invalid
      expect(wrapper.find('[data-testid="icon-cancel"]').exists()).toBe(true)
    })

    it('shows hourglass icon for pending UE', async () => {
      const wrapper = await mountView('/headteacher/students/2')
      // Pierre Durant has a pending UE
      expect(wrapper.find('[data-testid="icon-hourglass"]').exists()).toBe(true)
    })
  })

  describe('projectsByLevel computed', () => {
    it('groups projects by niveau for Jean Dupond', async () => {
      const wrapper = await mountView('/headteacher/students/123')
      // Jean has BUT 2 and BUT 3 projects
      expect(wrapper.text()).toContain('BUT 2')
      expect(wrapper.text()).toContain('BUT 3')
    })

    it('sorts project groups alphabetically by level', async () => {
      const wrapper = await mountView('/headteacher/students/123')
      const text = wrapper.text()
      const but2Index = text.indexOf('BUT 2')
      const but3Index = text.indexOf('BUT 3')
      expect(but2Index).toBeLessThan(but3Index)
    })
  })

  describe('route watcher', () => {
    it('updates selected student when route changes', async () => {
      const wrapper = await mountView('/headteacher/students/123')
      expect(wrapper.find('[data-testid="student-card"]').text()).toContain('Jean Dupond')

      await router.push('/headteacher/students/3232')
      await flushPromises()

      expect(wrapper.find('[data-testid="student-card"]').text()).toContain('Marie Martin')
    })

    it('clears selected student when navigating to base route', async () => {
      const wrapper = await mountView('/headteacher/students/123')
      expect(wrapper.find('[data-testid="student-card"]').exists()).toBe(true)

      await router.push('/headteacher/students')
      await flushPromises()

      expect(wrapper.find('[data-testid="student-card"]').exists()).toBe(false)
    })
  })
})
