import type { Student } from './student'

export interface Group {
  id: number
  label: string
  students: Student[]
  stats?: {
    suivi: number
    enDifficulte: number
    tauxReussite: string
    annotations: number
  }
}
