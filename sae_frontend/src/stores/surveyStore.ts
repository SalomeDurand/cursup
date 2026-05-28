import { defineStore } from 'pinia'
import { ref } from 'vue'
import { type Student } from '@/types/student.ts'

export type Question = {
  id: number
  type: string
  label: string
  required: boolean
  options?: string[]
}

export type Survey = {
  id?: number
  title: string
  description: string
  questions: Question[]
  targetGroup: string
  createdAt?: Date
}

export type SurveyAnswerValue =
  | string
  | number
  | string[]
  | null

export type Answer = {
  surveyId: number
  studentId: number
  answers: Record<number, SurveyAnswerValue>
  submittedAt: Date
}

const students = ref<Student[]>([])

function getStudents() {
  return students.value
}

const initialSurveyCreatedAt = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)

const defaultSeedSurvey: Survey = {
  id: 1000,
  title: "Enquête de satisfaction des services étudiants",
  description:
    "Aidez-nous à améliorer l'expérience étudiante en répondant à cette enquête rapide.",
  targetGroup: 'all',
  createdAt: initialSurveyCreatedAt,
  questions: [
    {
      id: 1,
      type: 'radio',
      label: "Comment évaluez-vous l'accompagnement pédagogique ?",
      required: true,
      options: ['Très bien', 'Bien', 'Moyen', 'À améliorer'],
    },
    {
      id: 2,
      type: 'textarea',
      label: 'Que pouvons-nous améliorer pour vous aider ?',
      required: false,
    },
  ],
}

export const useSurveyStore = defineStore('surveys', () => {
  const surveys = ref<Survey[]>([])
  const answers = ref<Answer[]>([])

  function ensureSeededSurvey() {
    if (!surveys.value.some((survey) => survey.id === defaultSeedSurvey.id)) {
      surveys.value.unshift(defaultSeedSurvey)
    }
  }

  function saveSurvey(survey: Survey) {
    if (survey.id) {
      surveys.value = surveys.value.map(c =>
        c.id === survey.id
          ? { ...survey, createdAt: c.createdAt ?? new Date() }
          : c
      )
    } else {
      surveys.value.push({ ...survey, id: Date.now(), createdAt: new Date() })
    }
  }

  function deleteSurvey(id: number) {
    surveys.value = surveys.value.filter(c => c.id !== id)
  }

  function submitAnswers(answer: Answer) {
    answers.value.push(answer)
  }

  function getAnswersForSurvey(id: number) {
    return answers.value.filter(a => a.surveyId === id)
  }

  function getPendingSurveyReminders(studentId: number) {
    ensureSeededSurvey()
    const now = Date.now()
    return surveys.value
      .filter((survey) => survey.id != null)
      .map((survey) => {
        const hasAnswered = answers.value.some(
          (answer) =>
            answer.surveyId === survey.id &&
            answer.studentId === studentId,
        )

        if (hasAnswered || !survey.createdAt) {
          return null
        }

        const createdAt = new Date(survey.createdAt).getTime()
        const days = Math.floor((now - createdAt) / (1000 * 60 * 60 * 24))

        if (days >= 30) {
          return {
            survey,
            reminder:
              "Vous n'avez toujours pas répondu à ce questionnaire depuis plus d'un mois.",
          }
        }

        if (days >= 14) {
          return {
            survey,
            reminder:
              "Vous n'avez toujours pas répondu à ce questionnaire depuis plus de 2 semaines.",
          }
        }

        return null
      })
      .filter((item): item is { survey: Survey; reminder: string } => item !== null)
  }

  return {
    surveys,
    answers,
    saveSurvey,
    deleteSurvey,
    submitAnswers,
    getAnswersForSurvey,
    getPendingSurveyReminders,
    ensureSeededSurvey,
    getStudents,
  }
}, {
  persist: true
})

