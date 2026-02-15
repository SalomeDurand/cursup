import type { Subject } from '@/types/subject.ts'

export interface Student {
  id: number
  name: string,
  subjects?: Subject[]
  enDifficulte?: boolean
}
