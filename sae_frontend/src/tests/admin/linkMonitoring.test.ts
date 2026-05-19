import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import LinkMonitoring from '@/views/admin/LinkMonitoring.vue'

vi.mock('@/stores/userStore', () => ({
  useUserStore: () => ({
    email: 'admin@test.com',
  }),
}))

vi.mock('@/components/admin/ImportData.vue', () => ({
  default: {
    name: 'ImportData',
    props: ['format'],
    emits: ['change'],
    template: `
      <div class="import-data">
        <span>{{ format }}</span>
        <input
          class="file-input"
          type="file"
          @change="$emit('change', $event)"
        />
      </div>
    `,
  },
}))

vi.mock('@/components/admin/ActivityInfo.vue', () => ({
  default: {
    name: 'ActivityInfo',
    props: ['title', 'description'],
    template: `
      <div class="activity-info">
        <span class="activity-title">{{ title }}</span>
        <span class="activity-description">{{ description }}</span>
      </div>
    `,
  },
}))

const createWrapper = (): VueWrapper => {
  return mount(LinkMonitoring)
}

describe('LinkMonitoring', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it('renders all import sections', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain(
      'Importation du temps de suivi des temps de travail'
    )

    expect(wrapper.text()).toContain(
      'Intégration des stages et alternances avec suivi par tuteur'
    )

    expect(wrapper.text()).toContain(
      'Importation des projets réalisés'
    )
  })

  it('renders import components', () => {
    const wrapper = createWrapper()

    const imports = wrapper.findAll('.import-data')

    expect(imports.length).toBe(3)
  })

  it('renders default activities', () => {
    const wrapper = createWrapper()

    const activities = wrapper.findAll('.activity-info')

    expect(activities.length).toBe(3)

    expect(wrapper.text()).toContain('Mise à jour x')
    expect(wrapper.text()).toContain('Export réussi')
    expect(wrapper.text()).toContain('Export non réussi')
  })

  it('loads activities from localStorage', () => {
    localStorage.setItem(
      'recent_activity_multi',
      JSON.stringify([
        {
          title: 'Import custom',
          desc: 'Description custom',
          iconName: 'check',
          color: 'text-green-primary',
          bg: 'bg-green-light',
        },
      ])
    )

    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('Import custom')
    expect(wrapper.text()).toContain('Description custom')
  })

  it('adds activity on file import', async () => {
    const wrapper = createWrapper()

    const inputs = wrapper.findAll('.file-input')

    const file = new File(['content'], 'students.csv', {
      type: 'text/csv',
    })

    Object.defineProperty(inputs[0].element, 'files', {
      value: [file],
    })

    await inputs[0].trigger('change')
    await nextTick()

    expect(wrapper.text()).toContain(
      'Import : Suivi temps de travail'
    )

    expect(wrapper.text()).toContain(
      'Par admin@test.com (students.csv)'
    )
  })

  it('adds activity with fallback filename', async () => {
    const wrapper = createWrapper()

    const inputs = wrapper.findAll('.file-input')

    Object.defineProperty(inputs[1].element, 'files', {
      value: [],
    })

    await inputs[1].trigger('change')
    await nextTick()

    expect(wrapper.text()).toContain(
      'Import : Stages & Alternances'
    )

    expect(wrapper.text()).toContain(
      'fichier_inconnu.csv'
    )
  })

  it('saves activities to localStorage after import', async () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem')

    const wrapper = createWrapper()

    const input = wrapper.find('.file-input')

    const file = new File(['data'], 'test.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })

    Object.defineProperty(input.element, 'files', {
      value: [file],
    })

    await input.trigger('change')
    await nextTick()

    expect(setItemSpy).toHaveBeenCalled()
    expect(setItemSpy).toHaveBeenCalledWith(
      'recent_activity_multi',
      expect.any(String)
    )
  })

  it('renders recent imports title', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain('Import récents')
  })

  it('displays import formats', () => {
    const wrapper = createWrapper()

    const formats = wrapper.findAll('.import-data')

    expect(formats[0].text()).toContain('CSV, XLSX (max. 10Mo)')
    expect(formats[1].text()).toContain('CSV, XLSX (max. 10Mo)')
    expect(formats[2].text()).toContain('CSV, XLSX (max. 10Mo)')
  })
})
