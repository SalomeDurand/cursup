import type { StudentGradeResult, StudentListItem } from '@/types/studentGrade'

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:8000'

export interface StudentData {
  'n° etudiant'?: string
  nom?: string
  prenom?: string
  email?: string
  bac?: string
  groupe?: string
  abs?: number | string
  [key: string]: unknown
}

export interface HealthResponse {
  status: string
}

export interface RootResponse {
  message: string
  docs?: string
}

export interface CompanyResource {
  external_student_id: number | null
  student_last_name: string
  student_first_name: string
  status: string
  company_name: string | null
  tutors: string | null
  start_date: string | null
  end_date: string | null
  education_level_id: number | null
  raw_payload_json: string
  fetched_at: string
}

export class ApiError extends Error {
  constructor(
    public status: number,
    public statusText: string,
    message: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`

  const defaultHeaders: HeadersInit = {
    'Content-Type': 'application/json',
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  }

  try {
    const response = await fetch(url, config)

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new ApiError(
        response.status,
        response.statusText,
        errorData.detail || `Erreur HTTP: ${response.status}`
      )
    }

    return await response.json()
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    throw new ApiError(0, 'Network Error', 'Impossible de contacter le serveur')
  }
}

export const apiService = {

  async healthCheck(): Promise<HealthResponse> {
    return fetchApi<HealthResponse>('/health')
  },

  async getRoot(): Promise<RootResponse> {
    return fetchApi<RootResponse>('/')
  },

  async get<T>(endpoint: string): Promise<T> {
    return fetchApi<T>(endpoint)
  },

  async getData(headerRow: number = 0): Promise<StudentData[]> {
    const params = new URLSearchParams()
    if (headerRow !== 0) {
      params.append('header_row', headerRow.toString())
    }
    const query = params.toString() ? `?${params.toString()}` : ''
    return fetchApi<StudentData[]>(`/api/data${query}`)
  },

  async importData(
    filePath: string,
    headerRow: number = 0,
    schoolYear: string = '2025-2026',
  ): Promise<{ message: string; students_imported: number }> {
    const params = new URLSearchParams({
      file_path: filePath,
      header_row: headerRow.toString(),
      school_year: schoolYear,
    })
    return fetchApi<{ message: string; students_imported: number }>(
      `/api/data/import?${params.toString()}`,
      { method: 'POST' },
    )
  },

  async getStudentGrades(
    lastName?: string,
    firstName?: string,
    schoolYear?: string,
  ): Promise<StudentGradeResult[]> {
    const params = new URLSearchParams()
    if (lastName) params.append('last_name', lastName)
    if (firstName) params.append('first_name', firstName)
    if (schoolYear) params.append('school_year', schoolYear)
    const query = params.toString() ? `?${params.toString()}` : ''
    return fetchApi<StudentGradeResult[]>(`/api/data/students/grades${query}`)
  },

  async getMyGrades(
    studentEmail: string,
    schoolYear?: string,
  ): Promise<StudentGradeResult> {
    const params = new URLSearchParams()
    if (studentEmail) params.append('student_email', studentEmail)
    if (schoolYear) params.append('school_year', schoolYear)
    const query = params.toString() ? `?${params.toString()}` : ''
    return fetchApi<StudentGradeResult>(`/api/student/me/grades${query}`)
  },

  async getStudentList(schoolYear?: string): Promise<StudentListItem[]> {
    const params = new URLSearchParams()
    if (schoolYear) params.append('school_year', schoolYear)
    const query = params.toString() ? `?${params.toString()}` : ''
    return fetchApi<StudentListItem[]>(`/api/data/students${query}`)
  },

  async getAvailableYears(): Promise<string[]> {
    return fetchApi<string[]>('/api/data/years')
  },

  async getCompanyResources(): Promise<CompanyResource[]> {
    return fetchApi<CompanyResource[]>('/api/data/company/resources')
  }
}

export default apiService
