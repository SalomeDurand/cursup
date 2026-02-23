type ProjetStatus = 'Validé' | 'En cours' | 'Non commencé'

export interface Projet {
  label: string
  status: ProjetStatus
  description: string
  dueDate: string
  note?: number
  niveau: string
}
