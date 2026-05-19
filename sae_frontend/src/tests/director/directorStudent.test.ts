import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import DirectorStudentView from '@/views/directorViews/DirectorStudentView.vue'

vi.mock('~icons/material-symbols/groups', () => ({
  default: { name: 'GroupStudentIcon' },
}))

vi.mock('~icons/material-symbols/warning-rounded', () => ({
  default: { name: 'AlertsIcon' },
}))

vi.mock('~icons/material-symbols/monitoring-rounded', () => ({
  default: { name: 'StatsIcon' },
}))

vi.mock('~icons/material-symbols/edit-document-outline', () => ({
  default: { name: 'EditIcon' },
}))

vi.mock('~icons/material-symbols/arrow-upward', () => ({
  default: { name: 'ArrowUpIcon' },
}))

vi.mock('~icons/material-symbols/arrow-downward', () => ({
  default: { name: 'ArrowDownIcon' },
}))


vi.mock('@/components/charts/ChartComponent.vue', () => ({
  default: {
    name: 'ChartComponent',
    template: '<div data-test="chart"></div>',
  },
}))


vi.mock('@/components/QuickInfoCard.vue', () => ({
  default: {
    name: 'QuickInfoCard',
    props: ['title', 'data'],
    template: '<div class="quick-card">{{ title }} - {{ data }}</div>',
  },
}))

const mountView = () =>
  mount(DirectorStudentView, {
    global: {
      stubs: {
        transition: false,
      },
    },
  })

describe('DirectorStudentView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders KPI cards', () => {
    const wrapper = mountView()

    expect(wrapper.text()).toContain('Étudiants suivis')
    expect(wrapper.text()).toContain('Réorientations')
    expect(wrapper.text()).toContain('Taux de réussite')
    expect(wrapper.text()).toContain('Abandons')
  })

  it('renders pie chart section', () => {
    const wrapper = mountView()

    expect(wrapper.text()).toContain('Répartition des Notes')
    expect(wrapper.findAll('[data-test="chart"]').length).toBe(1)
  })

  it('renders progression section', () => {
    const wrapper = mountView()

    expect(wrapper.text()).toContain('Suivi de Progression')

    expect(wrapper.text()).toContain('BUT 1 → BUT 2')
    expect(wrapper.text()).toContain('BUT 2 → BUT 3')
    expect(wrapper.text()).toContain('Redoublements')
    expect(wrapper.text()).toContain('Abandons')
  })

  it('renders progression values', () => {
    const wrapper = mountView()

    expect(wrapper.text()).toContain('92.3%')
    expect(wrapper.text()).toContain('88.7%')
    expect(wrapper.text()).toContain('9.2%')
    expect(wrapper.text()).toContain('3.1%')
  })

  it('renders action buttons', () => {
    const wrapper = mountView()

    expect(wrapper.text()).toContain('Actions et Exports')
    expect(wrapper.text()).toContain('Filtre avancés')
    expect(wrapper.text()).toContain('Exporter les données')
  })

  it('renders exactly one chart', () => {
    const wrapper = mountView()

    expect(wrapper.findAll('[data-test="chart"]').length).toBe(1)
  })
})
