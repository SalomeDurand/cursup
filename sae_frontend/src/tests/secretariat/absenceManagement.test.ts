import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import AbsenceManagement from '@/views/secretariat/AbsenceManagement.vue'

const generatePresencePDFMock = vi.fn()

vi.mock('@/services/pdfService.js', () => ({
  usePdfService: () => ({
    generatePresencePDF: generatePresencePDFMock,
  }),
}))

const createWrapper = (): VueWrapper => {
  return mount(AbsenceManagement)
}

describe('AbsenceManagement', () => {
  beforeEach(() => {
    generatePresencePDFMock.mockClear()
  })

  it('renders title correctly', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain(
      'Création d’une feuille de présence'
    )
  })

  it('renders select with default value', () => {
    const wrapper = createWrapper()

    const select = wrapper.find('select')

    expect(select.exists()).toBe(true)
    expect(
      (select.element as HTMLSelectElement).value
    ).toBe('G1S1')
  })

  it('renders all groups options', () => {
    const wrapper = createWrapper()

    const options = wrapper.findAll('option')

    expect(options.length).toBe(10)

    expect(options[0].text()).toBe('G1S1')
    expect(options[1].text()).toBe('G2S1')
    expect(options[2].text()).toBe('G3S1')
    expect(options[3].text()).toBe('G4S1')
    expect(options[4].text()).toBe('G5S1')
    expect(options[5].text()).toBe('G1S2')
    expect(options[6].text()).toBe('G2S2')
    expect(options[7].text()).toBe('G3S2')
    expect(options[8].text()).toBe('G4S2')
    expect(options[9].text()).toBe('G5S2')
  })

  it('updates selected group when select changes', async () => {
    const wrapper = createWrapper()

    const select = wrapper.find('select')

    await select.setValue('G3S1')

    expect(
      (select.element as HTMLSelectElement).value
    ).toBe('G3S1')
  })

  it('renders generate button', () => {
    const wrapper = createWrapper()

    const button = wrapper.find('button')

    expect(button.exists()).toBe(true)
    expect(button.text()).toContain('Générer')
  })

  it('calls generatePresencePDF with default group', async () => {
    const wrapper = createWrapper()

    const button = wrapper.find('button')

    await button.trigger('click')

    expect(generatePresencePDFMock).toHaveBeenCalledTimes(1)

    const firstCall = generatePresencePDFMock.mock.calls[0]

    expect(firstCall[0]).toBe('G1S1')

    const students = firstCall[1] as Array<{
      lastName: string
      firstName: string
      class: string
      group: string
    }>

    expect(students.length).toBeGreaterThan(0)
  })

  it('calls generatePresencePDF with updated group', async () => {
    const wrapper = createWrapper()

    const select = wrapper.find('select')
    await select.setValue('G2S1')

    const button = wrapper.find('button')
    await button.trigger('click')

    expect(generatePresencePDFMock).toHaveBeenCalledWith(
      'G2S1',
      expect.any(Array)
    )
  })

  it('students data contains expected student', async () => {
    const wrapper = createWrapper()

    await wrapper.find('button').trigger('click')

    const students = generatePresencePDFMock.mock.calls[0][1] as Array<{
      lastName: string
      firstName: string
      class: string
      group: string
    }>

    const student = students.find(
      s =>
        s.lastName === 'Dupont' &&
        s.firstName === 'Jean'
    )

    expect(student).toBeDefined()

    expect(student).toEqual({
      lastName: 'Dupont',
      firstName: 'Jean',
      class: 'G1S1',
      group: 'A',
    })
  })

  it('contains students with apostrophes and spaces in names', async () => {
    const wrapper = createWrapper()

    await wrapper.find('button').trigger('click')

    const students = generatePresencePDFMock.mock.calls[0][1] as Array<{
      lastName: string
      firstName: string
      class: string
      group: string
    }>

    const studentWithSpace = students.find(
      s => s.lastName === 'De La Mare'
    )

    const studentWithApostrophe = students.find(
      s => s.lastName === "D'arc"
    )

    expect(studentWithSpace).toBeDefined()
    expect(studentWithApostrophe).toBeDefined()
  })

  it('does not crash when clicking generate multiple times', async () => {
    const wrapper = createWrapper()

    const button = wrapper.find('button')

    await button.trigger('click')
    await button.trigger('click')
    await button.trigger('click')

    expect(generatePresencePDFMock).toHaveBeenCalledTimes(3)
  })
})
