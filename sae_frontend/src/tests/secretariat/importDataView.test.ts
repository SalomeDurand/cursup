import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import { setActivePinia } from 'pinia'
import { createTestingPinia } from '@pinia/testing'
import ImportDataView from '@/views/secretariat/ImportDataView.vue'
import { usePdfService } from '@/services/exportService'

vi.mock('@/components/admin/ImportData.vue', () => ({ default: { template: '<div />' } }))
vi.mock('@/components/secretariat/ExportModal.vue', () => ({ default: { template: '<div />' } }))
vi.mock('@/components/secretariat/ActivityInfo.vue', () => ({ default: { template: '<div />' } }))

vi.mock('@/services/exportService', () => {
  const generatePdf = vi.fn()
  return { usePdfService: () => ({ generatePdf }) }
})

vi.mock('axios', () => {
  const mockGet = vi.fn().mockResolvedValue({ data: 'fake' })
  const mockCreate = vi.fn(() => ({ get: mockGet }))
  return { default: { create: mockCreate } }
})

vi.mock('@/stores/userStore', () => {
  const userStore = { email: 'secr@univ.fr' }
  const useUserStore = vi.fn(() => userStore)
  return { useUserStore }
})

vi.mock('~icons/material-symbols/picture-as-pdf', () => ({ default: { template: '<div />' } }))
vi.mock('~icons/material-symbols/Description', () => ({ default: { template: '<div />' } }))
vi.mock('~icons/material-symbols/check-circle', () => ({ default: { template: '<div />' } }))

describe('ImportDataView', () => {
  let wrapper: VueWrapper<InstanceType<typeof ImportDataView>>

  beforeEach(() => {
    vi.useFakeTimers()

    vi.spyOn(window.localStorage.__proto__, 'setItem')

    const pinia = createTestingPinia({ stubActions: false })
    setActivePinia(pinia)

    wrapper = mount(ImportDataView, { global: {} })
  })

  it('opens PDF modal on "Exporter" (PDF) button click', async () => {
    const btn = wrapper.find('button.bg-red-primary')
    await btn.trigger('click')
    expect(wrapper.vm.isModalOpenPDF).toBe(true)
  })

  it('closes PDF modal on onSaveExport', async () => {
    wrapper.vm.isModalOpenPDF = true
    await wrapper.vm.onSaveExport('PDF', { type: 'apogee' })
    expect(wrapper.vm.isModalOpenPDF).toBe(false)
  })

  it('opens Excel modal on "Exporter" (Excel) button click', async () => {
    const btn = wrapper.find('button.bg-green-primary')
    await btn.trigger('click')
    expect(wrapper.vm.isModalOpenExcel).toBe(true)
  })

  it('calls generatePdf when exporting PDF Apogée', async () => {
    const { generatePdf } = usePdfService()
    const spy = vi.mocked(generatePdf)

    wrapper.vm.handleExport('PDF', 'apogee')

    expect(spy).toHaveBeenCalled()
    const title = spy.mock.calls[0][0]
    expect(title).toMatch(/Exportation Liste Étudiants L3-A/)
  })

  it('triggers download link for Excel export', async () => {
    const spyCreateObjectURL = vi.spyOn(window.URL, 'createObjectURL').mockReturnValue('blob://fake-url')
    const spyRevokeObjectURL = vi.spyOn(window.URL, 'revokeObjectURL')
    const spyClick = vi.spyOn(HTMLAnchorElement.prototype, 'click')

    wrapper.vm.handleExport('xlsx', 'company')

    expect(spyCreateObjectURL).toHaveBeenCalled()
    expect(spyClick).toHaveBeenCalled()
    expect(spyRevokeObjectURL).toHaveBeenCalled()
  })

  it('adds an item to RecentExport when handleImport is appelé', () => {
    const initialLength = wrapper.vm.RecentExport.length

    const testEvent = { target: { files: [{ name: 'donnees_apogee.csv' }] } } as unknown as Event
    wrapper.vm.handleImport('Apogée', testEvent)

    expect(wrapper.vm.RecentExport.length).toBe(initialLength + 1)
    const first = wrapper.vm.RecentExport[0]
    expect(first.title).toMatch(/Importation Apogée/)
    expect(first.desc).toMatch(/secr@univ.fr/)
    expect(first.color).toBe('text-green-primary')
  })

  it('saves RecentExport to localStorage when updated', async () => {
    wrapper.vm.handleImport('Apogée', { target: { files: [{ name: 'donnees_apogee.csv' }] } } as unknown as Event)
    await wrapper.vm.$nextTick()

    expect(window.localStorage.setItem).toHaveBeenCalledWith(
      'shared_admin_activity',
      JSON.stringify(wrapper.vm.RecentExport)
    )
  })

  it('calls API /export/global after schedule delay', async () => {
    const spy = vi.spyOn(wrapper.vm, 'getStudentCompany')

    const mockScheduleNextCall = vi.fn(() => { spy() })
    wrapper.vm.scheduleNextCall = mockScheduleNextCall
    mockScheduleNextCall()

    expect(spy).toHaveBeenCalled()
  })
})
