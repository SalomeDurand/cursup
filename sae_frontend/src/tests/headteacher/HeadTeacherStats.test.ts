import { describe, it, expect, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import HeadTeacherStatsView from '@/views/headTeacherViews/HeadTeacherStatsView.vue'

vi.mock('@/stores/studentStore.ts', () => ({
  useStudentStore: () => ({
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
          { ueLabel: 'UE1-1 BC1-N1 Développer des applications informatiques simples', subjects: [{ label: 'Algo', note: 8 }] },
          { ueLabel: 'UE1-2 BC2-N1 Appréhender et construire des algorithmes', subjects: [{ label: 'Algo', note: 12 }] },
        ],
      },
      {
        studentName: 'Brun',
        studentFirstName: 'Pierre',
        ues: [
          { ueLabel: 'UE1-1 BC1-N1 Développer des applications informatiques simples', subjects: [{ label: 'Algo', note: 9 }] },
          { ueLabel: 'UE1-3 BC3-N1 Installer et configurer un poste de travail', subjects: [{ label: 'Setup', note: 14 }] },
        ],
      },
      {
        studentName: 'Cazal',
        studentFirstName: 'Sophie',
        ues: [
          { ueLabel: 'UE1-2 BC2-N1 Appréhender et construire des algorithmes', subjects: [{ label: 'Algo', note: 8 }] },
          { ueLabel: 'UE1-4 BC4-N1 Concevoir et mettre en place une base de donnée', subjects: [{ label: 'DB', note: 16 }] },
        ],
      },
      {
        studentName: 'Dupont',
        studentFirstName: 'Jean',
        ues: [
          { ueLabel: 'UE1-3 BC3-N1 Installer et configurer un poste de travail', subjects: [{ label: 'Setup', note: 9 }] },
          { ueLabel: 'UE1-5 BC5-N1 Identifier les besoins métiers des clients/user', subjects: [{ label: 'Specs', note: 18 }] },
        ],
      },
      {
        studentName: 'Evrard',
        studentFirstName: 'Marie',
        ues: [
          { ueLabel: 'UE1-4 BC4-N1 Concevoir et mettre en place une base de donnée', subjects: [{ label: 'DB', note: 9 }] },
          { ueLabel: 'UE1-6 BC6-N1 Identifier ses aptitudes pour travailler équipe', subjects: [{ label: 'Team', note: 18 }] },
        ],
      },
    ]),
  },
}))

const ResultDropDownStub = {
  name: 'ResultDropDown',
  props: ['label'],
  template: `
    <div data-test="result-dropdown" :data-label="label">
      <slot />
    </div>
  `,
}

const QuickInfoCardStub = {
  name: 'QuickInfoCard',
  props: ['title', 'data', 'icon', 'color'],
  template: `
    <div
      data-test="quick-info-card"
      :data-title="title"
      :data-value="data"
      :data-color="color"
    />
  `,
}

const mountView = async () => {
  const wrapper = mount(HeadTeacherStatsView, {
    global: {
      stubs: {
        ResultDropDown: ResultDropDownStub,
        QuickInfoCard: QuickInfoCardStub,
        'material-symbols:warning-rounded':    { template: '<span data-test="icon-alert" />' },
        'material-symbols:monitoring-rounded': { template: '<span data-test="icon-stats" />' },
      },
    },
  })
  await flushPromises()
  return wrapper
}


const TEACHING_DATA = [
  { id: 0, label: 'UE1-1 BC1-N1 Développer des applications informatiques simples', nbEnDifficulte: 2, tauxReussite: '0%' },
  { id: 1, label: 'UE1-2 BC2-N1 Appréhender et construire des algorithmes',          nbEnDifficulte: 1, tauxReussite: '50%' },
  { id: 2, label: 'UE1-3 BC3-N1 Installer et configurer un poste de travail',        nbEnDifficulte: 1, tauxReussite: '50%' },
  { id: 3, label: 'UE1-4 BC4-N1 Concevoir et mettre en place une base de donnée',    nbEnDifficulte: 1, tauxReussite: '50%' },
  { id: 4, label: 'UE1-5 BC5-N1 Identifier les besoins métiers des clients/user',    nbEnDifficulte: 0, tauxReussite: '100%' },
  { id: 5, label: 'UE1-6 BC6-N1 Identifier ses aptitudes pour travailler équipe',    nbEnDifficulte: 0, tauxReussite: '100%' },
]

describe('HeadTeacherStatsView.vue', () => {


  it('mounts without throwing', async () => {
    await expect(mountView()).resolves.not.toThrow()
  })

  it('displays the "Statistiques" heading', async () => {
    const wrapper = await mountView()
    expect(wrapper.find('h2').text()).toBe('Statistiques')
  })

  it('renders the heading in an h2 with the expected classes', async () => {
    const wrapper = await mountView()
    expect(wrapper.find('h2').classes()).toContain('font-bold')
  })

  it('root card has the expected layout classes', async () => {
    const wrapper = await mountView()
    const root = wrapper.find('div')
    expect(root.classes()).toContain('bg-white')
    expect(root.classes()).toContain('rounded-lg')
  })


  it('renders exactly 6 ResultDropDown components', async () => {
    const wrapper = await mountView()
    expect(wrapper.findAll('[data-test="result-dropdown"]')).toHaveLength(6)
  })

  it('passes the correct label to each ResultDropDown', async () => {
    const wrapper = await mountView()
    const dropdowns = wrapper.findAll('[data-test="result-dropdown"]')
    TEACHING_DATA.forEach((item, i) => {
      expect(dropdowns[i].attributes('data-label')).toBe(item.label)
    })
  })


  it('renders exactly 12 QuickInfoCard components (2 per teaching unit)', async () => {
    const wrapper = await mountView()
    expect(wrapper.findAll('[data-test="quick-info-card"]')).toHaveLength(12)
  })

  // ── QuickInfoCard content per teaching unit ────────────────────────────────

  it('renders 6 red cards titled "Élèves en difficulté"', async () => {
    const wrapper = await mountView()
    const redCards = wrapper.findAll('[data-test="quick-info-card"][data-color="red"]')
    expect(redCards).toHaveLength(6)
    redCards.forEach(card => {
      expect(card.attributes('data-title')).toBe('Élèves en difficulté')
    })
  })

  it('renders 6 green cards titled "Taux de réussite"', async () => {
    const wrapper = await mountView()
    const greenCards = wrapper.findAll('[data-test="quick-info-card"][data-color="green"]')
    expect(greenCards).toHaveLength(6)
    greenCards.forEach(card => {
      expect(card.attributes('data-title')).toBe('Taux de réussite')
    })
  })


  it('passes the correct nbEnDifficulte value to each red card', async () => {
    const wrapper = await mountView()
    const redCards = wrapper.findAll('[data-test="quick-info-card"][data-color="red"]')
    TEACHING_DATA.forEach((item, i) => {
      expect(redCards[i].attributes('data-value')).toBe(String(item.nbEnDifficulte))
    })
  })

  it('passes the correct tauxReussite value to each green card', async () => {
    const wrapper = await mountView()
    const greenCards = wrapper.findAll('[data-test="quick-info-card"][data-color="green"]')
    TEACHING_DATA.forEach((item, i) => {
      expect(greenCards[i].attributes('data-value')).toBe(item.tauxReussite)
    })
  })


  it('UE1-1: nbEnDifficulte=2 and tauxReussite=0%', async () => {
    const wrapper = await mountView()
    const ue1   = wrapper.findAll('[data-test="result-dropdown"]')[0]
    const cards = ue1.findAll('[data-test="quick-info-card"]')
    const red   = cards.find(c => c.attributes('data-color') === 'red')
    const green = cards.find(c => c.attributes('data-color') === 'green')
    expect(red?.attributes('data-value')).toBe('2')
    expect(green?.attributes('data-value')).toBe('0%')
  })

  it('UE1-4: nbEnDifficulte=1 and tauxReussite=50%', async () => {
    const wrapper = await mountView()
    const ue4   = wrapper.findAll('[data-test="result-dropdown"]')[3]
    const cards = ue4.findAll('[data-test="quick-info-card"]')
    const red   = cards.find(c => c.attributes('data-color') === 'red')
    const green = cards.find(c => c.attributes('data-color') === 'green')
    expect(red?.attributes('data-value')).toBe('1')
    expect(green?.attributes('data-value')).toBe('50%')
  })


  it('renders ResultDropDown components in ascending ID order', async () => {
    const wrapper  = await mountView()
    const labels   = wrapper.findAll('[data-test="result-dropdown"]').map(d => d.attributes('data-label'))
    const expected = TEACHING_DATA.map(t => t.label)
    expect(labels).toEqual(expected)
  })


  it('each ResultDropDown slot contains exactly 2 QuickInfoCard components', async () => {
    const wrapper = await mountView()
    wrapper.findAll('[data-test="result-dropdown"]').forEach(dropdown => {
      expect(dropdown.findAll('[data-test="quick-info-card"]')).toHaveLength(2)
    })
  })
})
