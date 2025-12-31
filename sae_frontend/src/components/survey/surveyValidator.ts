import * as v from 'valibot'
import type { Survey, SurveyAnswerValue } from '@/stores/surveyStore'

type QuestionSchema = v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>

export function createSurveySchema(survey: Survey) {
  const shape: Record<string, QuestionSchema> = {}

  survey.questions.forEach((q) => {
    const key = String(q.id)

    switch (q.type) {
      case 'text':
      case 'textarea':
        shape[key] = q.required
          ? v.pipe(
            v.union([v.string(), v.null()]),
            v.transform((val) => val ?? ''),
            v.minLength(1, 'Cette question est obligatoire')
          )
          : v.optional(v.union([v.string(), v.null()]))
        break

      case 'number':
        shape[key] = q.required
          ? v.pipe(
            v.union([v.number(), v.null()]),
            v.check(
              (val) => val !== null && !isNaN(val),
              'Cette question est obligatoire'
            )
          )
          : v.optional(v.union([v.number(), v.null()]))
        break

      case 'radio':
        shape[key] = q.required
          ? v.pipe(
            v.union([v.string(), v.null()]),
            v.transform((val) => val ?? ''),
            v.minLength(1, 'Veuillez sélectionner une option')
          )
          : v.optional(v.union([v.string(), v.null()]))
        break

      case 'checkbox':
        shape[key] = q.required
          ? v.pipe(
            v.union([v.array(v.string()), v.null()]),
            v.transform((val) => val ?? []),
            v.minLength(1, 'Veuillez sélectionner au moins une option')
          )
          : v.optional(v.union([v.array(v.string()), v.null()]))
        break

      default:
        shape[key] = v.optional(v.string())
    }
  })

  return v.object(shape)
}

export function validateSurveyAnswers(
  survey: Survey,
  answers: Record<number | string, SurveyAnswerValue>
) {
  const schema = createSurveySchema(survey)

  const answersStringKeys: Record<string, SurveyAnswerValue> = {}
  Object.entries(answers).forEach(([key, value]) => {
    answersStringKeys[String(key)] = value
  })

  return v.safeParse(schema, answersStringKeys)
}

export function formatValidationErrors(issues: v.BaseIssue<unknown>[]) {
  const errors: Record<number, string> = {}

  issues.forEach((issue) => {
    if (issue.path && issue.path.length > 0) {
      const key = Number(issue.path[0].key)
      errors[key] = issue.message
    }
  })

  return errors
}
