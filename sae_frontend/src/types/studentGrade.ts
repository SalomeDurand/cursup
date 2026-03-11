export interface EvaluationGrade {
  label: string
  note: number | null
}

export interface SubjectGrade {
  label: string
  note: number | null
  evaluations: EvaluationGrade[]
}

export interface UEGrade {
  ueCode: string
  ueLabel: string
  ueStatus: 'valid' | 'invalid' | 'pending'
  subjects: SubjectGrade[]
}

export interface StudentGradeResult {
  studentName: string
  studentFirstName: string
  ues: UEGrade[]
}

export interface StudentListItem {
  lastName: string
  firstName: string
}
