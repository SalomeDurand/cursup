import { ref } from 'vue'

export const formatDateFR = (date: string | Date) => {
  if (!date) return ''
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}

export const difficultyFilter = ref<'all' | 'enDifficulte' | 'normal'>('all')

export const mentionClass = (mention: string) => {
  switch (mention.toLowerCase()) {
    case 'très bien':
      return 'bg-green-secondary text-green-primary'
    case 'bien':
      return 'bg-blue-secondary text-blue-primary'
    case 'assez bien':
      return 'bg-yellow-secondary text-yellow-primary'
    default:
      return 'bg-gray-100 text-gray-600'
  }
}
