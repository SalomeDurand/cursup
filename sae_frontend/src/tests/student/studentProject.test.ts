import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import StudentProjectView from '@/views/studentViews/studentProjectView.vue'

const ResultDropDownStub = {
  name: 'ResultDropDown',
  props: ['label', 'status'],
  template: `
    <div data-test="result-dropdown" :data-label="label" :data-status="status">
      <slot />
    </div>
  `,
}

const mountView = () =>
  mount(StudentProjectView, {
    global: {
      stubs: { ResultDropDown: ResultDropDownStub },
    },
  })

type Projet = {
  label: string
  status: string
  dueDate: string
  note: number | undefined
  description: string
}

type LevelBlock = {
  level: string
  projets: Projet[]
}

const PROJECTS_BY_LEVEL: LevelBlock[] = [
  {
    level: 'BUT 1',
    projets: [
      {
        label: 'SAE 1.01 - Installation poste développeur',
        status: 'Validé',
        dueDate: '15/10/2024',
        note: 18,
        description: "Installation et configuration d'un environnement de développement complet.",
      },
      {
        label: 'SAE 1.02 - Comparaison approches algorithmiques',
        status: 'Validé',
        dueDate: '20/11/2024',
        note: 15,
        description: 'Analyse et comparaison de différentes approches algorithmiques pour résoudre un problème donné.',
      },
    ],
  },
  {
    level: 'BUT 2',
    projets: [
      {
        label: 'SAE 2.01 - Développement application',
        status: 'Validé',
        dueDate: '15/03/2025',
        note: undefined,
        description: "Développement d'une application complète en équipe avec méthodologie agile.",
      },
    ],
  },
  {
    level: 'BUT 3',
    projets: [
      {
        label: "SAE 3.01 - Projet de fin d'études",
        status: 'En cours',
        dueDate: '01/06/2026',
        note: undefined,
        description: "Projet de synthèse mettant en œuvre l'ensemble des compétences acquises.",
      },
    ],
  },
]

const ALL_PROJECTS = PROJECTS_BY_LEVEL.flatMap(b => b.projets)

const dropdownFor = (wrapper: ReturnType<typeof mountView>, label: string) =>
  wrapper
    .findAll('[data-test="result-dropdown"]')
    .find(d => d.attributes('data-label') === label)

const containsNoteBadge = (text: string) => /\d+\/20(?!\d)/.test(text)

describe('studentProjectView.vue', () => {

  it('mounts without throwing', () => {
    expect(() => mountView()).not.toThrow()
  })

  it('root element has bg-white and rounded-lg classes', () => {
    const wrapper = mountView()
    const root = wrapper.find('div')
    expect(root.classes()).toContain('bg-white')
    expect(root.classes()).toContain('rounded-lg')
  })

  it('renders exactly 3 level headings', () => {
    const wrapper = mountView()
    expect(wrapper.findAll('h3')).toHaveLength(3)
  })

  it('renders the correct level label in each h3', () => {
    const wrapper = mountView()
    const headings = wrapper.findAll('h3')
    PROJECTS_BY_LEVEL.forEach((block, i) => {
      expect(headings[i].text()).toBe(block.level)
    })
  })

  it('level headings have font-semibold class', () => {
    const wrapper = mountView()
    wrapper.findAll('h3').forEach(h3 => {
      expect(h3.classes()).toContain('font-semibold')
    })
  })

  it('renders exactly 4 ResultDropDown components (one per project)', () => {
    const wrapper = mountView()
    expect(wrapper.findAll('[data-test="result-dropdown"]')).toHaveLength(4)
  })

  it('passes the correct label to each ResultDropDown', () => {
    const wrapper = mountView()
    const dropdowns = wrapper.findAll('[data-test="result-dropdown"]')
    ALL_PROJECTS.forEach((projet, i) => {
      expect(dropdowns[i].attributes('data-label')).toBe(projet.label)
    })
  })

  it('passes the correct status to each ResultDropDown', () => {
    const wrapper = mountView()
    const dropdowns = wrapper.findAll('[data-test="result-dropdown"]')
    ALL_PROJECTS.forEach((projet, i) => {
      expect(dropdowns[i].attributes('data-status')).toBe(projet.status)
    })
  })

  it('renders the due date for every project', () => {
    const wrapper = mountView()
    ALL_PROJECTS.forEach(projet => {
      expect(wrapper.text()).toContain(projet.dueDate)
    })
  })

  it('displays "Date de rendu :" label for each project', () => {
    const wrapper = mountView()
    const spans = wrapper
      .findAll('span')
      .filter(s => s.text().trim() === 'Date de rendu :')
    expect(spans).toHaveLength(ALL_PROJECTS.length)
  })

  it('SAE 1.01 note badge reads "18/20"', () => {
    const wrapper = mountView()
    const sae101 = dropdownFor(wrapper, 'SAE 1.01 - Installation poste développeur')
    expect(containsNoteBadge(sae101?.text() ?? '')).toBe(true)
    expect(sae101?.text()).toContain('18/20')
  })

  it('SAE 1.02 note badge reads "15/20"', () => {
    const wrapper = mountView()
    const sae102 = dropdownFor(wrapper, 'SAE 1.02 - Comparaison approches algorithmiques')
    expect(containsNoteBadge(sae102?.text() ?? '')).toBe(true)
    expect(sae102?.text()).toContain('15/20')
  })

  it('does not show a note badge inside the SAE 2.01 dropdown', () => {
    const wrapper = mountView()
    const sae201 = dropdownFor(wrapper, 'SAE 2.01 - Développement application')
    expect(containsNoteBadge(sae201?.text() ?? '')).toBe(false)
  })

  it("does not show a note badge inside the SAE 3.01 dropdown", () => {
    const wrapper = mountView()
    const sae301 = dropdownFor(wrapper, "SAE 3.01 - Projet de fin d'études")
    expect(containsNoteBadge(sae301?.text() ?? '')).toBe(false)
  })

  it('note badge has the expected color classes', () => {
    const wrapper = mountView()
    const badges = wrapper.findAll('span.rounded')
    expect(badges.length).toBeGreaterThan(0)
    badges.forEach(badge => {
      const cls = badge.attributes('class') ?? ''
      expect(cls).toContain('bg-blue-secondary')
      expect(cls).toContain('text-blue-primary')
    })
  })

  it('renders the description for every project', () => {
    const wrapper = mountView()
    ALL_PROJECTS.forEach(projet => {
      expect(wrapper.text()).toContain(projet.description)
    })
  })

  it('displays "Description :" label for each project', () => {
    const wrapper = mountView()
    const spans = wrapper
      .findAll('span')
      .filter(s => s.text().trim() === 'Description :')
    expect(spans).toHaveLength(ALL_PROJECTS.length)
  })

  it('does not show the "Aucun projet" message when all levels have projects', () => {
    const wrapper = mountView()
    expect(wrapper.text()).not.toContain('Aucun projet pour ce niveau.')
  })

  it('each ResultDropDown slot contains a grid container', () => {
    const wrapper = mountView()
    wrapper.findAll('[data-test="result-dropdown"]').forEach(dropdown => {
      expect(dropdown.find('div.grid').exists()).toBe(true)
    })
  })

  it('slot grid has border and rounded-xl classes', () => {
    const wrapper = mountView()
    wrapper.findAll('[data-test="result-dropdown"]').forEach(dropdown => {
      const grid = dropdown.find('div.grid')
      expect(grid.classes()).toContain('rounded-xl')
      expect(grid.classes()).toContain('border')
    })
  })

  it('renders projects in the correct order across all levels', () => {
    const wrapper = mountView()
    const labels = wrapper
      .findAll('[data-test="result-dropdown"]')
      .map(d => d.attributes('data-label'))
    expect(labels).toEqual(ALL_PROJECTS.map(p => p.label))
  })

  it('BUT 1 block contains exactly 2 ResultDropDown components', () => {
    const wrapper = mountView()
    const but1 = wrapper.findAll('div.p-4')[0]
    expect(but1.findAll('[data-test="result-dropdown"]')).toHaveLength(2)
  })

  it('BUT 2 block contains exactly 1 ResultDropDown component', () => {
    const wrapper = mountView()
    const but2 = wrapper.findAll('div.p-4')[1]
    expect(but2.findAll('[data-test="result-dropdown"]')).toHaveLength(1)
  })

  it('BUT 3 block contains exactly 1 ResultDropDown component', () => {
    const wrapper = mountView()
    const but3 = wrapper.findAll('div.p-4')[2]
    expect(but3.findAll('[data-test="result-dropdown"]')).toHaveLength(1)
  })
})
