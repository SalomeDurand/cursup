import { describe, it, expect, beforeEach, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useStudentStore } from '@/stores/studentStore'
import type { StudentGradeResult, StudentListItem } from '@/types/studentGrade'

vi.mock('@/services/apiService', () => ({
  default: {
    getStudentList: vi.fn(),
    getStudentGrades: vi.fn(),
    getAvailableYears: vi.fn(),
    importData: vi.fn(),
  },
}))

import apiService from '@/services/apiService'

const mockStudents: StudentListItem[] = [
  { lastName: 'Dupont', firstName: 'Jean' },
  { lastName: 'Martin', firstName: 'Marie' },
  { lastName: 'Bernard', firstName: 'Pierre' },
]

const mockGrades: StudentGradeResult[] = [
  {
    studentName: 'Dupont',
    studentFirstName: 'Jean',
    ues: [
      {
        ueCode: 'SAE001',
        ueLabel: 'SAE 1.1',
        ueStatus: 'valid',
        subjects: [
          {
            label: 'Math',
            note: 18,
            evaluations: [{ label: 'Exam', note: 18 }],
          },
        ],
      },
    ],
  },
  {
    studentName: 'Martin',
    studentFirstName: 'Marie',
    ues: [
      {
        ueCode: 'SAE001',
        ueLabel: 'SAE 1.1',
        ueStatus: 'invalid',
        subjects: [
          {
            label: 'Math',
            note: 8,
            evaluations: [{ label: 'Exam', note: 8 }],
          },
        ],
      },
    ],
  },
  {
    studentName: 'Bernard',
    studentFirstName: 'Pierre',
    ues: [
      {
        ueCode: 'SAE001',
        ueLabel: 'SAE 1.1',
        ueStatus: 'pending',
        subjects: [
          {
            label: 'Math',
            note: null,
            evaluations: [{ label: 'Exam', note: null }],
          },
        ],
      },
    ],
  },
]

const mockYears = ['2025-2026', '2024-2025', '2023-2024']

describe('StudentStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('State Initialization', () => {
    it('should initialize with default values', () => {
      const store = useStudentStore()

      expect(store.students).toEqual([])
      expect(store.grades).toEqual([])
      expect(store.availableYears).toEqual([])
      expect(store.selectedStudent).toBeNull()
      expect(store.selectedYear).toBe('2025-2026')
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
    })

    it('should have currentStudentGrades as null initially', () => {
      const store = useStudentStore()
      expect(store.currentStudentGrades).toBeNull()
    })
  })

  describe('fetchStudents Action', () => {
    it('should fetch students successfully', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.getStudentList).mockResolvedValue(mockStudents)

      await store.fetchStudents('2025-2026')

      expect(store.students).toEqual(mockStudents)
      expect(store.error).toBeNull()
      expect(apiService.getStudentList).toHaveBeenCalledWith('2025-2026')
    })

    it('should fetch students without school year parameter', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.getStudentList).mockResolvedValue(mockStudents)

      await store.fetchStudents()

      expect(store.students).toEqual(mockStudents)
      expect(apiService.getStudentList).toHaveBeenCalledWith(undefined)
    })

    it('should handle error when fetching students fails', async () => {
      const store = useStudentStore()
      const errorMessage = 'Network error'
      vi.mocked(apiService.getStudentList).mockRejectedValue(
        new Error(errorMessage),
      )

      await store.fetchStudents('2025-2026')

      expect(store.students).toEqual([])
      expect(store.error).toBe('Erreur lors du chargement des étudiants')
    })

    it('should preserve existing students on error', async () => {
      const store = useStudentStore()
      store.students = [mockStudents[0]]
      vi.mocked(apiService.getStudentList).mockRejectedValue(
        new Error('Failed'),
      )

      await store.fetchStudents()

      expect(store.students).toEqual([mockStudents[0]])
    })
  })

  describe('fetchGrades Action', () => {
    it('should fetch grades with all parameters', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.getStudentGrades).mockResolvedValue(mockGrades)

      await store.fetchGrades('Dupont', 'Jean', '2025-2026')

      expect(store.grades).toEqual(mockGrades)
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
      expect(apiService.getStudentGrades).toHaveBeenCalledWith(
        'Dupont',
        'Jean',
        '2025-2026',
      )
    })

    it('should fetch grades without parameters', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.getStudentGrades).mockResolvedValue(mockGrades)

      await store.fetchGrades()

      expect(store.grades).toEqual(mockGrades)
      expect(apiService.getStudentGrades).toHaveBeenCalledWith(
        undefined,
        undefined,
        undefined,
      )
    })

    it('should set loading to true during fetch', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.getStudentGrades).mockImplementation(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve(mockGrades), 100)
          }),
      )

      const promise = store.fetchGrades()
      expect(store.loading).toBe(true)

      await promise
      expect(store.loading).toBe(false)
    })

    it('should set loading to false after fetch completes', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.getStudentGrades).mockResolvedValue(mockGrades)

      await store.fetchGrades()

      expect(store.loading).toBe(false)
    })

    it('should clear error on successful fetch', async () => {
      const store = useStudentStore()
      store.error = 'Previous error'
      vi.mocked(apiService.getStudentGrades).mockResolvedValue(mockGrades)

      await store.fetchGrades()

      expect(store.error).toBeNull()
    })

    it('should handle error when fetching grades fails', async () => {
      const store = useStudentStore()
      const errorMessage = 'API error'
      vi.mocked(apiService.getStudentGrades).mockRejectedValue(
        new Error(errorMessage),
      )

      await store.fetchGrades()

      expect(store.grades).toEqual([])
      expect(store.error).toBe('Erreur lors du chargement des notes')
      expect(store.loading).toBe(false)
    })

    it('should set loading to false even on error', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.getStudentGrades).mockRejectedValue(
        new Error('Failed'),
      )

      await store.fetchGrades()

      expect(store.loading).toBe(false)
    })
  })

  describe('fetchYears Action', () => {
    it('should fetch available years successfully', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.getAvailableYears).mockResolvedValue(mockYears)

      await store.fetchYears()

      expect(store.availableYears).toEqual(mockYears)
      expect(apiService.getAvailableYears).toHaveBeenCalled()
    })

    it('should set selectedYear to first available year if not included', async () => {
      const store = useStudentStore()
      store.selectedYear = '2022-2023'
      vi.mocked(apiService.getAvailableYears).mockResolvedValue(mockYears)

      await store.fetchYears()

      expect(store.selectedYear).toBe('2025-2026')
    })

    it('should keep selectedYear if it is in available years', async () => {
      const store = useStudentStore()
      store.selectedYear = '2024-2025'
      vi.mocked(apiService.getAvailableYears).mockResolvedValue(mockYears)

      await store.fetchYears()

      expect(store.selectedYear).toBe('2024-2025')
    })

    it('should handle error when fetching years fails', async () => {
      const store = useStudentStore()
      const initialYear = store.selectedYear
      vi.mocked(apiService.getAvailableYears).mockRejectedValue(
        new Error('Failed'),
      )

      await store.fetchYears()

      expect(store.availableYears).toEqual([])
      expect(store.selectedYear).toBe(initialYear)
    })

    it('should not update selectedYear on empty years array', async () => {
      const store = useStudentStore()
      store.selectedYear = '2025-2026'
      vi.mocked(apiService.getAvailableYears).mockResolvedValue([])

      await store.fetchYears()

      expect(store.selectedYear).toBe('2025-2026')
    })
  })

  describe('selectStudent Action', () => {
    it('should select a student', () => {
      const store = useStudentStore()
      const student = mockStudents[0]

      store.selectStudent(student)

      expect(store.selectedStudent).toEqual(student)
    })

    it('should replace previously selected student', () => {
      const store = useStudentStore()
      store.selectStudent(mockStudents[0])
      expect(store.selectedStudent).toEqual(mockStudents[0])

      store.selectStudent(mockStudents[1])

      expect(store.selectedStudent).toEqual(mockStudents[1])
    })

    it('should handle selecting the same student twice', () => {
      const store = useStudentStore()
      const student = mockStudents[0]

      store.selectStudent(student)
      store.selectStudent(student)

      expect(store.selectedStudent).toEqual(student)
    })
  })

  describe('importData Action', () => {
    it('should import data successfully', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.importData).mockResolvedValue({
        message: 'Import successful',
        students_imported: 2,
      })
      vi.mocked(apiService.getStudentGrades).mockResolvedValue(mockGrades)
      vi.mocked(apiService.getStudentList).mockResolvedValue(mockStudents)

      const result = await store.importData('data.xlsx', 0, '2025-2026')

      expect(result).toEqual({ message: 'Import successful', students_imported: 2 })
      expect(store.loading).toBe(false)
      expect(store.error).toBeNull()
      expect(apiService.importData).toHaveBeenCalledWith(
        'data.xlsx',
        0,
        '2025-2026',
      )
      expect(apiService.getStudentGrades).toHaveBeenCalled()
      expect(apiService.getStudentList).toHaveBeenCalled()
    })

    it('should import data with default parameters', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.importData).mockResolvedValue({
        message: 'Import successful',
        students_imported: 2,
      })
      vi.mocked(apiService.getStudentGrades).mockResolvedValue([])
      vi.mocked(apiService.getStudentList).mockResolvedValue([])

      await store.importData('data.xlsx')

      expect(apiService.importData).toHaveBeenCalledWith(
        'data.xlsx',
        0,
        '2025-2026',
      )
    })

    it('should set loading to true during import', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.importData).mockImplementation(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve({ message: 'Import successful', students_imported: 2 }), 100)
          }),
      )
      vi.mocked(apiService.getStudentGrades).mockResolvedValue([])
      vi.mocked(apiService.getStudentList).mockResolvedValue([])

      const promise = store.importData('data.xlsx')
      expect(store.loading).toBe(true)

      await promise
      expect(store.loading).toBe(false)
    })

    it('should clear error on successful import', async () => {
      const store = useStudentStore()
      store.error = 'Previous error'
      vi.mocked(apiService.importData).mockResolvedValue({
        message: 'Import successful',
        students_imported: 2,
      })
      vi.mocked(apiService.getStudentGrades).mockResolvedValue([])
      vi.mocked(apiService.getStudentList).mockResolvedValue([])

      await store.importData('data.xlsx')

      expect(store.error).toBeNull()
    })

    it('should handle error when import fails', async () => {
      const store = useStudentStore()
      const error = new Error('Import failed')
      vi.mocked(apiService.importData).mockRejectedValue(error)

      await expect(store.importData('data.xlsx')).rejects.toThrow(
        'Import failed',
      )

      expect(store.error).toBe("Erreur lors de l'import")
      expect(store.loading).toBe(false)
    })

    it('should throw error and set error message', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.importData).mockRejectedValue(
        new Error('Validation error'),
      )

      try {
        await store.importData('invalid.xlsx')
      } catch {}

      expect(store.error).toBe("Erreur lors de l'import")
    })
  })

  describe('currentStudentGrades Computed Property', () => {
    it('should return null when no grades are loaded', () => {
      const store = useStudentStore()

      expect(store.currentStudentGrades).toBeNull()
    })

    it('should return third student by default when no student is selected', () => {
      const store = useStudentStore()
      store.grades = mockGrades

      expect(store.currentStudentGrades).toEqual(mockGrades[2])
    })

    it('should return selected student grades when student is selected', () => {
      const store = useStudentStore()
      store.grades = mockGrades
      store.selectStudent(mockStudents[0])

      expect(store.currentStudentGrades).toEqual(mockGrades[0])
    })

    it('should return correct student grades for second student', () => {
      const store = useStudentStore()
      store.grades = mockGrades
      store.selectStudent(mockStudents[1])

      expect(store.currentStudentGrades).toEqual(mockGrades[1])
    })

    it('should return null if selected student not found in grades', () => {
      const store = useStudentStore()
      store.grades = mockGrades
      store.selectStudent({ lastName: 'Unknown', firstName: 'Person' })

      expect(store.currentStudentGrades).toBeNull()
    })

    it('should update when grades change', () => {
      const store = useStudentStore()
      store.grades = [mockGrades[0]]
      store.selectStudent(mockStudents[0])

      expect(store.currentStudentGrades).toEqual(mockGrades[0])

      store.grades = mockGrades
      expect(store.currentStudentGrades).toEqual(mockGrades[0])
    })

    it('should update when selected student changes', () => {
      const store = useStudentStore()
      store.grades = mockGrades

      store.selectStudent(mockStudents[0])
      expect(store.currentStudentGrades).toEqual(mockGrades[0])

      store.selectStudent(mockStudents[1])
      expect(store.currentStudentGrades).toEqual(mockGrades[1])
    })

    it('should handle empty grades array', () => {
      const store = useStudentStore()
      store.grades = []
      store.selectStudent(mockStudents[0])

      expect(store.currentStudentGrades).toBeNull()
    })
  })

  describe('Integration Tests', () => {
    it('should handle complete workflow: fetch years, students, and grades', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.getAvailableYears).mockResolvedValue(mockYears)
      vi.mocked(apiService.getStudentList).mockResolvedValue(mockStudents)
      vi.mocked(apiService.getStudentGrades).mockResolvedValue(mockGrades)

      await store.fetchYears()
      expect(store.availableYears).toEqual(mockYears)

      await store.fetchStudents(store.selectedYear)
      expect(store.students).toEqual(mockStudents)

      await store.fetchGrades(undefined, undefined, store.selectedYear)
      expect(store.grades).toEqual(mockGrades)

      store.selectStudent(mockStudents[0])
      expect(store.currentStudentGrades).toEqual(mockGrades[0])
    })

    it('should switch between students seamlessly', async () => {
      const store = useStudentStore()
      store.grades = mockGrades

      store.selectStudent(mockStudents[0])
      expect(store.currentStudentGrades?.studentName).toBe('Dupont')

      store.selectStudent(mockStudents[1])
      expect(store.currentStudentGrades?.studentName).toBe('Martin')

      store.selectStudent(mockStudents[2])
      expect(store.currentStudentGrades?.studentName).toBe('Bernard')
    })

    it('should handle selected year change and re-fetch grades', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.getStudentGrades).mockResolvedValue(mockGrades)

      store.selectedYear = '2024-2025'
      await store.fetchGrades(undefined, undefined, store.selectedYear)

      expect(apiService.getStudentGrades).toHaveBeenCalledWith(
        undefined,
        undefined,
        '2024-2025',
      )
      expect(store.grades).toEqual(mockGrades)
    })

    it('should clear error on successful grade fetch after failure', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.getStudentGrades).mockRejectedValueOnce(
        new Error('Failed'),
      )

      await store.fetchGrades()
      expect(store.error).toBe('Erreur lors du chargement des notes')

      vi.mocked(apiService.getStudentGrades).mockResolvedValueOnce(mockGrades)
      await store.fetchGrades()
      expect(store.error).toBeNull()
    })

    it('should maintain state through multiple operations', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.getAvailableYears).mockResolvedValue(mockYears)
      vi.mocked(apiService.getStudentList).mockResolvedValue(mockStudents)
      vi.mocked(apiService.getStudentGrades).mockResolvedValue(mockGrades)

      await store.fetchYears()
      const yearBefore = store.selectedYear

      await store.fetchStudents()
      expect(store.selectedYear).toBe(yearBefore)

      store.selectStudent(mockStudents[0])
      await store.fetchGrades()
      expect(store.selectedStudent).toEqual(mockStudents[0])
    })
  })

  describe('Error States', () => {
    it('should not modify students on fetch error', async () => {
      const store = useStudentStore()
      store.students = mockStudents
      vi.mocked(apiService.getStudentList).mockRejectedValue(
        new Error('Failed'),
      )

      await store.fetchStudents()

      expect(store.students).toEqual(mockStudents)
    })

    it('should not modify grades on fetch error', async () => {
      const store = useStudentStore()
      store.grades = mockGrades
      vi.mocked(apiService.getStudentGrades).mockRejectedValue(
        new Error('Failed'),
      )

      await store.fetchGrades()

      expect(store.grades).toEqual(mockGrades)
    })

    it('should handle multiple consecutive errors', async () => {
      const store = useStudentStore()
      vi.mocked(apiService.getStudentList).mockRejectedValue(
        new Error('Error 1'),
      )

      await store.fetchStudents()
      expect(store.error).toBe('Erreur lors du chargement des étudiants')

      vi.mocked(apiService.getStudentGrades).mockRejectedValue(
        new Error('Error 2'),
      )
      await store.fetchGrades()
      expect(store.error).toBe('Erreur lors du chargement des notes')
    })
  })
})
