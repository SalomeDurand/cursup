import { describe, it, expect } from 'vitest'
import * as v from 'valibot'
import type { Survey, SurveyAnswerValue } from '@/stores/surveyStore.ts'
import {
  createSurveySchema,
  normalizeAnswers,
  validateSurveyAnswers,
  formatValidationErrors,
  convertValidatedAnswers,
  validateSurveyCreation
} from '@/surveyValidator'

const sampleSurvey: Survey = {
  id: 1,
  title: 'Mon questionnaire',
  description: 'Description du questionnaire',
  targetGroup: 'Etudiants',
  questions: [
    { id: 1, label: 'Nom', type: 'text', required: true },
    { id: 2, label: 'Âge', type: 'number', required: true },
    { id: 3, label: 'Sexe', type: 'radio', required: true, options: ['Homme', 'Femme'] },
    { id: 4, label: 'Langues', type: 'checkbox', required: true, options: ['Français', 'Anglais'] },
    { id: 5, label: 'Commentaire', type: 'textarea', required: false },
  ],
}

describe('surveyValidator', () => {

  it('should create a Valibot schema for the survey', () => {
    const schema = createSurveySchema(sampleSurvey)
    expect(schema).toBeDefined()

    const normalizedAnswers = sampleSurvey.questions.reduce((acc, q) => {
      switch (q.type) {
        case 'text':
        case 'textarea':
          acc[String(q.id)] = 'Test'
          break
        case 'number':
          acc[String(q.id)] = 1
          break
        case 'radio':
          acc[String(q.id)] = q.options?.[0] ?? ''
          break
        case 'checkbox':
          acc[String(q.id)] = q.options?.slice(0, 1) ?? []
          break
        default:
          acc[String(q.id)] = ''
      }
      return acc
    }, {} as Record<string, unknown>)

    const result = v.safeParse(schema, normalizedAnswers)
    expect(result.success).toBe(true)
  })

  it('should normalize answers correctly', () => {
    const answers: Record<number, SurveyAnswerValue> = {
      1: null,
      2: null,
      3: 'Homme',
      4: [],
    }

    const normalized = normalizeAnswers(answers)
    expect(normalized[1]).toBe('')
    expect(normalized[2]).toBe('')
    expect(normalized[3]).toBe('Homme')
    expect(normalized[4]).toEqual([])
  })

  it('should validate correct survey answers', () => {
    const answers: Record<number, SurveyAnswerValue> = {
      1: 'Alice',
      2: 25,
      3: 'Femme',
      4: ['Français'],
      5: 'Test',
    }

    const result = validateSurveyAnswers(sampleSurvey, answers)
    expect(result.success).toBe(true)
  })

  it('should fail validation for missing required answers', () => {
    const answers: Record<number, SurveyAnswerValue> = {
      1: '',
      2: null,
      3: 'Autre',
      4: [],
    }

    const result = validateSurveyAnswers(sampleSurvey, answers)
    expect(result.success).toBe(false)

    const errors = formatValidationErrors(result.issues ?? [])
    expect(errors[1]).toBeDefined()
    expect(errors[2]).toBeDefined()
    expect(errors[3]).toBeDefined()
    expect(errors[4]).toBeDefined()
  })

  it('should convert validated answers keys to numbers', () => {
    const validatedData = { '1': 'Alice', '2': 30 }
    const converted = convertValidatedAnswers(validatedData)
    expect(converted[1]).toBe('Alice')
    expect(converted[2]).toBe(30)
  })

  it('should validate survey creation properly', () => {
    const { valid, errors } = validateSurveyCreation(sampleSurvey)
    expect(valid).toBe(true)
    expect(errors).toHaveLength(0)
  })

  it('should detect survey creation errors', () => {
    const badSurvey: Survey = {
      id: 2,
      title: '',
      description: '',
      targetGroup: 'Etudiants',
      questions: [
        { id: 1, label: '', type: 'radio', required: true, options: ['Option1'] },
        { id: 2, label: 'Question sans options', type: 'checkbox', required: true, options: [] },
      ],
    }

    const { valid, errors } = validateSurveyCreation(badSurvey)
    expect(valid).toBe(false)
    expect(errors).toContain('Le titre du questionnaire est obligatoire')
    expect(errors.some(e => e.includes('Question 1'))).toBe(true)
    expect(errors.some(e => e.includes('Question 2'))).toBe(true)
  })

})
