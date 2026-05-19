import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import DirectorDashboardView from '@/views/directorViews/DirectorDashboardView.vue'

vi.mock('~icons/material-symbols/groups', () => ({ default: { name: 'GroupsIcon' } }))
vi.mock('~icons/material-symbols/warning-rounded', () => ({ default: { name: 'AlertsIcon' } }))
vi.mock('~icons/material-symbols/monitoring-rounded', () => ({ default: { name: 'StatsIcon' } }))
vi.mock('~icons/material-symbols/close', () => ({ default: { name: 'CloseIcon' } }))
vi.mock('~icons/material-symbols/check-circle', () => ({ default: { name: 'CheckCircleIcon' } }))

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
  mount(DirectorDashboardView, {
    global: {
      stubs: {
        transition: false,
      },
    },
  })

describe('DirectorDashboardView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders main KPI cards', () => {
    const wrapper = mountView()

    expect(wrapper.text()).toContain('Étudiants suivis')
    expect(wrapper.text()).toContain('Réorientations')
    expect(wrapper.text()).toContain('Taux de réussite')
    expect(wrapper.text()).toContain('Abandons')
  })

  it('renders charts section titles', () => {
    const wrapper = mountView()

    expect(wrapper.text()).toContain('Évolution taux de réussite')
    expect(wrapper.text()).toContain('Répartition par parcours')
  })

  it('renders validation UE section', () => {
    const wrapper = mountView()

    expect(wrapper.text()).toContain('Validation UE')
    expect(wrapper.text()).toContain('BUT 1')
    expect(wrapper.text()).toContain('BUT 2')
    expect(wrapper.text()).toContain('BUT 3')
  })

  it('renders alumni tracking section', () => {
    const wrapper = mountView()

    expect(wrapper.text()).toContain('Suivi Alumni')
    expect(wrapper.text()).toContain('Insertion Pro')
    expect(wrapper.text()).toContain('Poursuite Études')
    expect(wrapper.text()).toContain('Mobilité Internationale')
  })

  it('renders campaigns section', () => {
    const wrapper = mountView()

    expect(wrapper.text()).toContain('Taux de réponse campagnes')
    expect(wrapper.text()).toContain('Enquête RA')
    expect(wrapper.text()).toContain('Enquête AGED')
    expect(wrapper.text()).toContain('Enquête DACS')
  })

  it('renders chart components (stubbed)', () => {
    const wrapper = mountView()

    expect(wrapper.findAll('[data-test="chart"]').length).toBe(2)
  })
})
