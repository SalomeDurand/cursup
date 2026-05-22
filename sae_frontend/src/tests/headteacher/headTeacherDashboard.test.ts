import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import HeadTeacherDashboardView from '@/views/headTeacherViews/HeadTeacherDashboardView.vue'

vi.mock('@/util.ts', async () => {
  const { ref } = await import('vue')

  return {
    difficultyFilter: ref<'all' | 'enDifficulte' | 'normal'>('all'),
  }
})

vi.mock('@/components/QuickInfoCard.vue', () => ({
  default: {
    name: 'QuickInfoCard',
    props: ['title', 'data'],
    template: `
      <div class="quick-card">
        {{ title }} - {{ data }}
      </div>
    `,
  },
}))

vi.mock('@/components/student/StudentCard.vue', () => ({
  default: {
    name: 'StudentCard',
    props: ['studentData'],
    template: `
      <div class="student-card">
        {{ studentData.name }}
      </div>
    `,
  },
}))

import { difficultyFilter } from '@/util.ts'

const createWrapper = () => {
  return mount(HeadTeacherDashboardView)
}

describe('HeadTeacherDashboardView', () => {
  beforeEach(() => {
    difficultyFilter.value = 'all'
  })

  it('renders quick info cards', () => {
    const wrapper = createWrapper()

    const cards = wrapper.findAll('.quick-card')

    expect(cards.length).toBe(4)

    expect(wrapper.text()).toContain('Étudiants suivis')
    expect(wrapper.text()).toContain('Étudiants en difficulté')
    expect(wrapper.text()).toContain('Taux de réussite')
    expect(wrapper.text()).toContain('Annotations')
  })

  it('renders all students by default', () => {
    const wrapper = createWrapper()

    const students = wrapper.findAll('.student-card')

    expect(students.length).toBe(2)

    expect(wrapper.text()).toContain('Sophie Leclerc')
    expect(wrapper.text()).toContain('Pierre Durant')
  })

  it('filters students in difficulty', async () => {
    const wrapper = createWrapper()

    const buttons = wrapper.findAll('button')
    const difficultyBtn = buttons.find((b) =>
      b.text().includes('En difficulté'),
    )

    expect(difficultyBtn).toBeTruthy()

    await difficultyBtn!.trigger('click')
    await nextTick()

    expect(difficultyFilter.value).toBe('enDifficulte')

    const students = wrapper.findAll('.student-card')

    expect(students.length).toBe(2)
  })

  it('filters normal students', async () => {
    const wrapper = createWrapper()

    const buttons = wrapper.findAll('button')
    const normalBtn = buttons.find((b) =>
      b.text().includes('Normaux'),
    )

    expect(normalBtn).toBeTruthy()

    await normalBtn!.trigger('click')
    await nextTick()

    expect(difficultyFilter.value).toBe('normal')

    const students = wrapper.findAll('.student-card')

    expect(students.length).toBe(0)
  })

  it('returns to all students filter', async () => {
    const wrapper = createWrapper()

    const buttons = wrapper.findAll('button')

    const allBtn = buttons.find((b) =>
      b.text().includes('Tous'),
    )

    expect(allBtn).toBeTruthy()

    difficultyFilter.value = 'normal'

    await allBtn!.trigger('click')
    await nextTick()

    expect(difficultyFilter.value).toBe('all')

    const students = wrapper.findAll('.student-card')

    expect(students.length).toBe(2)
  })

  it('displays section title', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('Mes étudiants')
  })

  it('renders filter buttons', () => {
    const wrapper = createWrapper()

    const buttons = wrapper.findAll('button')

    expect(buttons.some((b) => b.text().includes('Tous'))).toBe(true)
    expect(
      buttons.some((b) => b.text().includes('En difficulté')),
    ).toBe(true)
    expect(buttons.some((b) => b.text().includes('Normaux'))).toBe(true)
  })

  it('applies active class on all filter button', () => {
    const wrapper = createWrapper()

    const allBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Tous'))

    expect(allBtn?.classes()).toContain('bg-blue-primary')
  })

  it('applies active class on difficulty filter button', async () => {
    const wrapper = createWrapper()

    const difficultyBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('En difficulté'))

    await difficultyBtn!.trigger('click')
    await nextTick()

    expect(difficultyBtn?.classes()).toContain('bg-red-primary')
  })

  it('applies active class on normal filter button', async () => {
    const wrapper = createWrapper()

    const normalBtn = wrapper
      .findAll('button')
      .find((b) => b.text().includes('Normaux'))

    await normalBtn!.trigger('click')
    await nextTick()

    expect(normalBtn?.classes()).toContain('bg-green-primary')
  })
})
