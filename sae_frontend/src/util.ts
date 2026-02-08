import { ref } from 'vue'

export const formatDateFR = (date: string | Date) => {
  if (!date) return ''
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(date))
}

export const difficultyFilter = ref<'all' | 'inDifficulty' | 'normal'>('all')
