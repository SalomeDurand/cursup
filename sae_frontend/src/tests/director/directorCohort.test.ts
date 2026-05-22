import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import DirectorCohortView from '@/views/directorViews/DirectorCohortView.vue'

vi.mock('~icons/material-symbols/check-circle', () => ({
  default: { name: 'CheckCircleIcon' },
}))

vi.mock('~icons/material-symbols/school', () => ({
  default: { name: 'SchoolIcon' },
}))

const mountView = () =>
  mount(DirectorCohortView, {
    global: {
      stubs: {
        transition: false,
      },
    },
  })

describe('DirectorCohortView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders all cohort titles', () => {
    const wrapper = mountView()

    expect(wrapper.text()).toContain('BUT 1')
    expect(wrapper.text()).toContain('BUT 2')
    expect(wrapper.text()).toContain('BUT 3')
  })

  it('renders cohort stats labels', () => {
    const wrapper = mountView()

    expect(wrapper.text()).toContain('Effectif total')
    expect(wrapper.text()).toContain('Taux de réussite')
    expect(wrapper.text()).toContain('Redoublements')
    expect(wrapper.text()).toContain('Abandons')
  })

  it('renders BUT 3 specific stats', () => {
    const wrapper = mountView()

    expect(wrapper.text()).toContain('Diplômés')
    expect(wrapper.text()).toContain('En cours')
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

  it('renders cohort cards count correctly', () => {
    const wrapper = mountView()

    // 3 cohorts = 3 cards
    const cards = wrapper
      .findAll('h3')
      .filter((n) =>
        ['BUT 1', 'BUT 2', 'BUT 3'].includes(n.text()),
      )

    expect(cards.length).toBe(3)
  })
})
