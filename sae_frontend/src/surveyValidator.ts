import * as v from 'valibot'
import type { Question, Survey, SurveyAnswerValue } from '@/stores/surveyStore.ts'

type QuestionSchema = v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>

const schemaForText = (required: boolean) =>
  required
    ? v.pipe(v.string('Cette question doit être du texte'), v.minLength(1, 'Cette question est obligatoire'))
    : v.optional(v.string(), '')

const schemaForNumber = (required: boolean) =>
  required
    ? v.pipe(v.number('Cette question doit être un nombre'), v.minValue(0, 'Veuillez entrer un nombre valide'))
    : v.optional(v.number())

const schemaForRadio = (required: boolean, options?: string[]) =>
  required
    ? v.pipe(
      v.string('Veuillez sélectionner une option'),
      v.minLength(1, 'Veuillez sélectionner une option'),
      v.custom((val) => options?.includes(val as string) ?? true, 'Option invalide')
    )
    : v.optional(v.string())

const schemaForCheckbox = (required: boolean, options?: string[]) =>
  required
    ? v.pipe(
      v.array(v.string(), 'Veuillez sélectionner au moins une option'),
      v.minLength(1, 'Veuillez sélectionner au moins une option'),
      v.custom((val) => !options || (val as string[]).every(o => options.includes(o)), 'Options invalides')
    )
    : v.optional(v.array(v.string()), [])

export function createSurveySchema(survey: Survey) {
  const shape: Record<string, QuestionSchema> = {}

  survey.questions.forEach((q) => {
    const key = String(q.id)
    switch (q.type) {
      case 'text':
      case 'textarea': shape[key] = schemaForText(q.required);              break
      case 'number':   shape[key] = schemaForNumber(q.required);            break
      case 'radio':    shape[key] = schemaForRadio(q.required, q.options);  break
      case 'checkbox': shape[key] = schemaForCheckbox(q.required, q.options); break
      default:         shape[key] = v.optional(v.string())
    }
  })

  return v.object(shape)
}

export function normalizeAnswers(
  answers: Record<number | string, SurveyAnswerValue>
): Record<string, SurveyAnswerValue> {
  const normalized: Record<string, SurveyAnswerValue> = {}

  Object.entries(answers).forEach(([key, value]) => {
    const stringKey = String(key)

    if (value === null || value === undefined) {
      normalized[stringKey] = ''
    } else if (Array.isArray(value) && value.length === 0) {
      normalized[stringKey] = []
    } else {
      normalized[stringKey] = value
    }
  })

  return normalized
}

export function validateSurveyAnswers(
  survey: Survey,
  answers: Record<number | string, SurveyAnswerValue>
) {
  const schema = createSurveySchema(survey)

  const normalizedAnswers = normalizeAnswers(answers)

  survey.questions.forEach((q) => {
    const key = String(q.id)
    if (!(key in normalizedAnswers)) {
      switch (q.type) {
        case 'checkbox':
          normalizedAnswers[key] = []
          break
        case 'number':
          normalizedAnswers[key] = null
          break
        default:
          normalizedAnswers[key] = ''
      }
    }
  })

  const result = v.safeParse(schema, normalizedAnswers)

  if (!result.success) {
    console.log('Validation failed:', result.issues)
  } else {
    console.log('Validation passed')
  }

  return result
}

export function formatValidationErrors(issues: v.BaseIssue<unknown>[]) {
  const errors: Record<number, string> = {}

  issues.forEach((issue) => {
    if (issue.path && issue.path.length > 0) {
      const key = issue.path[0].key
      const numKey = typeof key === 'string' ? parseInt(key, 10) : Number(key)

      if (!isNaN(numKey)) {
        errors[numKey] = issue.message
      }
    }
  })

  return errors
}

export function convertValidatedAnswers(
  validatedData: Record<string, unknown>
): Record<number, SurveyAnswerValue> {
  const converted: Record<number, SurveyAnswerValue> = {}

  Object.entries(validatedData).forEach(([key, value]) => {
    const numKey = Number(key)
    if (!isNaN(numKey)) {
      converted[numKey] = value as SurveyAnswerValue
    }
  })

  return converted
}

const validateSurveyTitle = (survey: Survey, errors: string[]) => {
  if (!survey.title || survey.title.trim().length === 0)
    errors.push('Le titre du questionnaire est obligatoire')
}

const validateSurveyQuestions = (survey: Survey, errors: string[]) => {
  if (!survey.questions || survey.questions.length === 0)
    errors.push('Le questionnaire doit contenir au moins une question')
}

const validateQuestionOptions = (q: Question, index: number, errors: string[]) => {
  if (!q.options || q.options.length === 0) {
    errors.push(`Question ${index + 1} : Les options sont obligatoires pour ce type de question`)
  } else if (q.options.length < 2) {
    errors.push(`Question ${index + 1} : Au moins 2 options sont nécessaires`)
  }

  const emptyOptions = q.options?.filter(opt => !opt || opt.trim().length === 0) ?? []
  if (emptyOptions.length > 0)
    errors.push(`Question ${index + 1} : Toutes les options doivent avoir un texte`)
}

const validateQuestion = (q: Question, index: number, errors: string[]) => {
  if (!q.label || q.label.trim().length === 0)
    errors.push(`Question ${index + 1} : Le libellé est obligatoire`)

  if (!q.type)
    errors.push(`Question ${index + 1} : Le type de question est obligatoire`)

  if (q.type === 'radio' || q.type === 'checkbox')
    validateQuestionOptions(q, index, errors)
}

export function validateSurveyCreation(survey: Survey): { valid: boolean; errors: string[] } {
  const errors: string[] = []

  validateSurveyTitle(survey, errors)
  validateSurveyQuestions(survey, errors)
  survey.questions?.forEach((q, i) => validateQuestion(q, i, errors))

  return { valid: errors.length === 0, errors }
}
