import { describe, it, expect, vi, beforeEach } from 'vitest'

const mocks = vi.hoisted(() => {
  return {
    setFontSizeMock: vi.fn(),
    textMock: vi.fn(),
    saveMock: vi.fn(),
    autoTableMock: vi.fn(),
  }
})

vi.mock('jspdf', () => {
  return {
    jsPDF: class {
      setFontSize = mocks.setFontSizeMock
      text = mocks.textMock
      save = mocks.saveMock
    },
  }
})

vi.mock('jspdf-autotable', () => {
  return {
    default: mocks.autoTableMock,
  }
})

import { usePdfService } from '@/services/exportService'

describe('usePdfService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('generates PDF with title and saves file', () => {
    const { generatePdf } = usePdfService()

    generatePdf(
      'Mon titre',
      [['Nom', 'Age']],
      [['Alice', 20]],
      'file'
    )

    expect(mocks.setFontSizeMock).toHaveBeenCalledWith(18)
    expect(mocks.textMock).toHaveBeenCalled()
    expect(mocks.saveMock).toHaveBeenCalledWith('file.pdf')
  })

  it('calls autoTable with correct parameters', () => {
    const { generatePdf } = usePdfService()

    generatePdf(
      'Titre',
      [['A', 'B']],
      [['1', '2']],
      'file'
    )

    expect(mocks.autoTableMock).toHaveBeenCalledTimes(1)

    const options = mocks.autoTableMock.mock.calls[0][1]

    expect(options.head).toEqual([['A', 'B']])
    expect(options.body).toEqual([['1', '2']])
    expect(options.theme).toBe('grid')
  })
})
