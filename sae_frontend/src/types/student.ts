import type { Subject } from '@/types/subject.ts'

export interface Student {
  id: number
  name: string,
  studentNumber: string
  subjects?: Subject[]
  group: string
  level: string
  average?: number
  enDifficulte?: boolean
}
