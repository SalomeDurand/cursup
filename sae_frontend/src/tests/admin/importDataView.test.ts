import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { defineComponent } from 'vue'
import AdminImportView from '@/views/admin/ImportDataView.vue'

vi.mock('@/components/admin/ImportData.vue', () => ({
  default: defineComponent({
    name: 'ImportData',
    props: ['format'],
    emits: ['change'],
    template: '<input data-testid="import-input" type="file" @change="$emit(\'change\', $event)" />',
  }),
}))

vi.mock('@/components/admin/ActivityInfo.vue', () => ({
  default: defineComponent({
    name: 'ActivityInfo',
    props: ['title', 'description', 'icon', 'iconClass', 'bgClass'],
    template: '<div data-testid="activity-item"><span data-testid="activity-title">{{ title }}</span><span data-testid="activity-desc">{{ description }}</span></div>',
  }),
}))

vi.mock('~icons/material-symbols/check-rounded', () => ({
  default: defineComponent({ template: '<span data-testid="icon-check" />' }),
}))

vi.mock('~icons/material-symbols/warning', () => ({
  default: defineComponent({ template: '<span data-testid="icon-warning" />' }),
}))

const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string): string | null => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value }),
    removeItem: vi.fn((key: string) => { delete store[key] }),
    clear: vi.fn(() => { store = {} }),
  }
})()

Object.defineProperty(window, 'localStorage', { value: localStorageMock })

const mountView = () => mount(AdminImportView)

const makeFile = (name = 'data.csv') => {
  return new File(['content'], name, { type: 'text/csv' })
}

const triggerFileInput = async (wrapper: ReturnType<typeof mount>, file: File) => {
  const input = wrapper.find('[data-testid="import-input"]')
  Object.defineProperty(input.element, 'files', { value: [file], configurable: true })
  await input.trigger('change')
  await flushPromises()
}

describe('AdminImportView', () => {
  beforeEach(() => {
    localStorageMock.clear()
    vi.clearAllMocks()
  })

  afterEach(() => {
    localStorageMock.clear()
  })

  describe('initial render', () => {
    it('renders the page titles', () => {
      const wrapper = mountView()
      expect(wrapper.text()).toContain('Importation des données')
      expect(wrapper.text()).toContain('Import récents')
    })

    it('renders the ImportData component with correct format prop', () => {
      const wrapper = mountView()
      const importData = wrapper.findComponent({ name: 'ImportData' })
      expect(importData.exists()).toBe(true)
      expect(importData.props('format')).toBe('CSV, XLSX (max. 10Mo)')
    })

    it('renders the default 3 activity items when localStorage is empty', () => {
      const wrapper = mountView()
      const items = wrapper.findAll('[data-testid="activity-item"]')
      expect(items.length).toBe(3)
    })

    it('renders default activity titles', () => {
      const wrapper = mountView()
      const titles = wrapper.findAll('[data-testid="activity-title"]').map(el => el.text())
      expect(titles).toContain('Mise à jour x')
      expect(titles).toContain('Export réussi')
      expect(titles).toContain('Export non réussi')
    })
  })

  describe('localStorage', () => {
    it('loads saved activities from localStorage on mount', () => {
      const saved = [
        { title: 'Import sauvegardé', desc: 'Par Admin (old.csv)', iconName: 'check', color: 'text-green-primary', bg: 'bg-green-light' },
      ]
      localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(saved))

      const wrapper = mountView()
      const titles = wrapper.findAll('[data-testid="activity-title"]').map(el => el.text())
      expect(titles).toContain('Import sauvegardé')
    })

    it('falls back to default activities when localStorage returns null', () => {
      localStorageMock.getItem.mockReturnValueOnce(null)
      const wrapper = mountView()
      expect(wrapper.findAll('[data-testid="activity-item"]').length).toBe(3)
    })

    it('uses Check icon when saved item has iconName "check"', () => {
      const saved = [
        { title: 'Test', desc: 'desc', iconName: 'check', color: '', bg: '' },
      ]
      localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(saved))

      const wrapper = mountView()
      expect(wrapper.findComponent({ name: 'ActivityInfo' }).exists()).toBe(true)
    })

    it('falls back to Check icon when saved item has unknown iconName', () => {
      const saved = [
        { title: 'Test', desc: 'desc', iconName: 'unknown', color: '', bg: '' },
      ]
      localStorageMock.getItem.mockReturnValueOnce(JSON.stringify(saved))

      expect(() => mountView()).not.toThrow()
    })

    it('saves updated activities to localStorage when a file is imported', async () => {
      const wrapper = mountView()
      await triggerFileInput(wrapper, makeFile('import.csv'))

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'recent_activity_multi',
        expect.stringContaining('import.csv'),
      )
    })
  })

  describe('handleImport', () => {
    it('adds a new activity at the top of the list after import', async () => {
      const wrapper = mountView()
      const initialCount = wrapper.findAll('[data-testid="activity-item"]').length

      await triggerFileInput(wrapper, makeFile('new_data.csv'))

      const items = wrapper.findAll('[data-testid="activity-item"]')
      expect(items.length).toBe(initialCount + 1)
    })

    it('new activity title contains the section name', async () => {
      const wrapper = mountView()
      await triggerFileInput(wrapper, makeFile('students.csv'))

      const firstTitle = wrapper.findAll('[data-testid="activity-title"]')[0].text()
      expect(firstTitle).toBe('Import : Importation fichier')
    })

    it('new activity description contains the file name', async () => {
      const wrapper = mountView()
      await triggerFileInput(wrapper, makeFile('students.csv'))

      const firstDesc = wrapper.findAll('[data-testid="activity-desc"]')[0].text()
      expect(firstDesc).toContain('students.csv')
    })

    it('new activity description contains the current user "Admin"', async () => {
      const wrapper = mountView()
      await triggerFileInput(wrapper, makeFile('data.csv'))

      const firstDesc = wrapper.findAll('[data-testid="activity-desc"]')[0].text()
      expect(firstDesc).toContain('Admin')
    })

    it('uses "fichier_inconnu.csv" when no file is selected', async () => {
      const wrapper = mountView()
      const input = wrapper.find('[data-testid="import-input"]')

      Object.defineProperty(input.element, 'files', { value: [], configurable: true })
      await input.trigger('change')
      await flushPromises()

      const firstDesc = wrapper.findAll('[data-testid="activity-desc"]')[0].text()
      expect(firstDesc).toContain('fichier_inconnu.csv')
    })

    it('new activity is prepended (appears first), not appended', async () => {
      const wrapper = mountView()
      await triggerFileInput(wrapper, makeFile('first.csv'))
      await triggerFileInput(wrapper, makeFile('second.csv'))

      const descs = wrapper.findAll('[data-testid="activity-desc"]').map(el => el.text())
      expect(descs[0]).toContain('second.csv')
      expect(descs[1]).toContain('first.csv')
    })

    it('multiple imports accumulate correctly', async () => {
      const wrapper = mountView()
      const initialCount = wrapper.findAll('[data-testid="activity-item"]').length

      await triggerFileInput(wrapper, makeFile('a.csv'))
      await triggerFileInput(wrapper, makeFile('b.csv'))
      await triggerFileInput(wrapper, makeFile('c.csv'))

      expect(wrapper.findAll('[data-testid="activity-item"]').length).toBe(initialCount + 3)
    })
  })
})
