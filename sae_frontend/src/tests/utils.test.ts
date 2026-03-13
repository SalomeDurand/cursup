import { describe, it, expect } from 'vitest'
import { formatDateFR, mentionClass, difficultyFilter } from '@/util'

describe('formatDateFR', () => {
  it('formats a date string to French format', () => {
    const result = formatDateFR('2024-05-10')
    expect(result).toContain('10')
    expect(result).toContain('2024')
  })

  it('formats a Date object', () => {
    const date = new Date('2024-05-10')
    const result = formatDateFR(date)
    expect(result).toContain('10')
    expect(result).toContain('2024')
  })

  it('returns empty string if no date', () => {
    const result = formatDateFR('')
    expect(result).toBe('')
  })
})

describe('mentionClass', () => {
  it('returns correct class for très bien', () => {
    expect(mentionClass('très bien')).toBe('bg-green-secondary text-green-primary')
  })

  it('returns correct class for bien', () => {
    expect(mentionClass('bien')).toBe('bg-blue-secondary text-blue-primary')
  })

  it('returns correct class for assez bien', () => {
    expect(mentionClass('assez bien')).toBe('bg-yellow-secondary text-yellow-primary')
  })

  it('returns default class for unknown mention', () => {
    expect(mentionClass('passable')).toBe('bg-gray-100 text-gray-600')
  })
})

describe('difficultyFilter', () => {
  it('has default value "all"', () => {
    expect(difficultyFilter.value).toBe('all')
  })
})
