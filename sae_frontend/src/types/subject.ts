import type { Evaluation } from '@/types/evaluation.ts'

export interface Subject {
  label: string
  note?: number | null
  evaluations: Evaluation[]
}
