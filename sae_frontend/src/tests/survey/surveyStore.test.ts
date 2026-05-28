import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useSurveyStore, type Answer } from '@/stores/surveyStore'

const mockAnswer: Answer = {
  surveyId: 1000,
  studentId: 1,
  answers: { 1: 'Très bien', 2: 'Rien à signaler' },
  submittedAt: new Date(),
}

describe('surveyStore', () => {
  let surveyStore: ReturnType<typeof useSurveyStore>

  beforeEach(() => {
    setActivePinia(createPinia())
    surveyStore = useSurveyStore()
    surveyStore.ensureSeededSurvey()
    surveyStore.answers = []
  })

  it('includes a seeded survey with a createdAt date 15 days in the past', () => {
    expect(surveyStore.surveys.length).toBeGreaterThan(0)
    const seededSurvey = surveyStore.surveys.find((survey) => survey.id === 1000)
    expect(seededSurvey).toBeDefined()
    expect(seededSurvey?.createdAt).toBeInstanceOf(Date)
    const daysOld = Math.floor((Date.now() - seededSurvey!.createdAt!.getTime()) / (1000 * 60 * 60 * 24))
    expect(daysOld).toBeGreaterThanOrEqual(14)
    expect(daysOld).toBeLessThanOrEqual(16)
  })

  it('returns a reminder for an unanswered survey older than 14 days', () => {
    const reminders = surveyStore.getPendingSurveyReminders(1)
    expect(reminders.length).toBeGreaterThan(0)
    expect(reminders[0].reminder).toContain('plus de 2 semaines')
  })

  it('re-injects the seeded survey when the persisted surveys list is empty', () => {
    surveyStore.surveys = []
    surveyStore.ensureSeededSurvey()

    const seededSurvey = surveyStore.surveys.find((survey) => survey.id === 1000)
    expect(seededSurvey).toBeDefined()
    expect(seededSurvey?.title).toContain('Enquête de satisfaction')
  })

  it('does not return a reminder when the student has already answered the survey', () => {
    surveyStore.submitAnswers(mockAnswer)
    const reminders = surveyStore.getPendingSurveyReminders(1)
    expect(reminders).toEqual([])
  })
})
