import { describe, it, expect, vi, beforeEach } from 'vitest'

const mocks = vi.hoisted(() => ({
  setFontSize: vi.fn(),
  text: vi.fn(),
  save: vi.fn(),
  autoTable: vi.fn(),
}))

vi.mock('jspdf', () => {
  return {
    jsPDF: class {
      setFontSize = mocks.setFontSize
      text = mocks.text
      save = mocks.save

      lastAutoTable: { finalY: 120 } = { finalY: 120 }
    },
  }
})


vi.mock('jspdf-autotable', () => {
  return {
    default: (doc: unknown, options: unknown) => {
      const pdf = doc as { lastAutoTable?: { finalY: number } }

      pdf.lastAutoTable = { finalY: 120 }

      mocks.autoTable(options)
    },
  }
})


import { usePdfService } from '@/services/pdfService'

describe('usePdfService - generatePresencePDF', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const students = [
    { lastName: 'Zorro', firstName: 'Zoe', class: 'L3 Info', group: 'A' },
    { lastName: 'Alpha', firstName: 'Adam', class: 'L3 Info', group: 'B' },
    { lastName: 'Beta', firstName: 'Ben', class: 'L2 Info', group: 'C' },
  ]

  it('generates PDF and saves file', () => {
    const { generatePresencePDF } = usePdfService()

    generatePresencePDF('L3 Info', students)

    expect(mocks.setFontSize).toHaveBeenCalledWith(16)
    expect(mocks.save).toHaveBeenCalledWith('feuille_presence_L3 Info.pdf')
  })

  it('filters students by class', () => {
    const { generatePresencePDF } = usePdfService()

    generatePresencePDF('L3 Info', students)

    const options = mocks.autoTable.mock.calls[0][0]

    expect(options.body.length).toBe(2)
  })

  it('sorts students by last name', () => {
    const { generatePresencePDF } = usePdfService()

    generatePresencePDF('L3 Info', students)

    const options = mocks.autoTable.mock.calls[0][0]

    expect(options.body[0][0]).toBe('ALPHA')
    expect(options.body[1][0]).toBe('ZORRO')
  })
})
