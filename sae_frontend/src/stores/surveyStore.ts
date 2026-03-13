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

export const useSurveyStore = defineStore('surveys', () => {
  const surveys = ref<Survey[]>([])
  const answers = ref<Answer[]>([])

  function saveSurvey(survey: Survey) {
    if (survey.id) {
      surveys.value = surveys.value.map(c =>
        c.id === survey.id ? survey : c
      )
    } else {
      surveys.value.push({ ...survey, id: Date.now() })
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

  return {
    surveys,
    answers,
    saveSurvey,
    deleteSurvey,
    submitAnswers,
    getAnswersForSurvey,
    getStudents
  }
}, {
  persist: true
})

