import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import apiService from '@/services/apiService'
import { useUserStore } from './userStore'
import type { StudentGradeResult, StudentListItem } from '@/types/studentGrade'

export const useStudentStore = defineStore('student', () => {
  const students = ref<StudentListItem[]>([])
  const grades = ref<StudentGradeResult[]>([])
  const availableYears = ref<string[]>([])
  const selectedStudent = ref<StudentListItem | null>(null)
  const selectedYear = ref<string>('2025-2026')
  const loading = ref(false)
  const error = ref<string | null>(null)

  const currentStudentGrades = computed<StudentGradeResult | null>(() => {
    if (!grades.value || grades.value.length === 0) return null

    if (selectedStudent.value) {
      return grades.value.find(
        (g) =>
          g.studentName === selectedStudent.value?.lastName &&
          g.studentFirstName === selectedStudent.value?.firstName,
      ) ?? null
    }

    return grades.value[grades.value.length - 1] ?? null
  })

  async function fetchStudents(schoolYear?: string) {
    try {
      students.value = await apiService.getStudentList(schoolYear)
    } catch (e) {
      error.value = 'Erreur lors du chargement des étudiants'
      console.error(e)
    }
  }

  async function fetchGrades(
  lastName?: string,
  firstName?: string,
  schoolYear?: string,
) {
  loading.value = true
  error.value = null
  try {
    const userStore = useUserStore()

    if (userStore.email) {
      const result = await apiService.getMyGrades(userStore.email, schoolYear)
      grades.value = result ? [result] : []
    } else if (lastName && firstName) {
      grades.value = await apiService.getStudentGrades(lastName, firstName, schoolYear)
    } else {
      grades.value = await apiService.getStudentGrades(undefined, undefined, schoolYear)
    }
  } catch (e) {
    error.value = 'Erreur lors du chargement des notes'
    console.error(e)
  } finally {
    loading.value = false
  }
}

  async function fetchYears() {
    try {
      availableYears.value = await apiService.getAvailableYears()
      if (
        availableYears.value.length > 0 &&
        !availableYears.value.includes(selectedYear.value)
      ) {
        selectedYear.value = availableYears.value[0]
      }
    } catch (e) {
      console.error(e)
    }
  }

  async function importData(
    filePath: string,
    headerRow: number = 0,
    schoolYear: string = '2025-2026',
  ) {
    loading.value = true
    error.value = null
    try {
      const result = await apiService.importData(filePath, headerRow, schoolYear)
      await fetchGrades()
      await fetchStudents()
      return result
    } catch (e) {
      error.value = "Erreur lors de l'import"
      console.error(e)
      throw e
    } finally {
      loading.value = false
    }
  }

  function selectStudent(student: StudentListItem) {
    selectedStudent.value = student
  }

  return {
    students,
    grades,
    availableYears,
    selectedStudent,
    selectedYear,
    loading,
    error,
    currentStudentGrades,
    fetchStudents,
    fetchGrades,
    fetchYears,
    importData,
    selectStudent,
  }
})
