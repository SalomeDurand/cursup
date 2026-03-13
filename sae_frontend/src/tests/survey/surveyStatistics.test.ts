import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { setActivePinia, createPinia } from 'pinia'
import SurveyStatistics from '@/components/survey/SurveyStatistics.vue'
import { useSurveyStore, type Survey, type SurveyAnswerValue } from '@/stores/surveyStore'
import type { Student } from '@/types/student'

const mockSurveys: Survey[] = [
  {
    id: 1,
    title: 'Sondage 1',
    description: 'Description 1',
    targetGroup: 'Groupe A',
    questions: [
      { id: 1, label: 'Nom', type: 'text', required: true },
      { id: 2, label: 'Âge', type: 'number', required: true },
      { id: 3, label: 'Sexe', type: 'radio', required: true, options: ['Homme', 'Femme'] },
      { id: 4, label: 'Langues', type: 'checkbox', required: false, options: ['Français', 'Anglais'] },
    ],
  },
]

const mockAnswers: {
  surveyId: number
  studentId: number
  answers: Record<number, SurveyAnswerValue>
  submittedAt: Date
}[] = [
  {
    surveyId: 1,
    studentId: 1,
    answers: { 1: 'Alice', 2: 25, 3: 'Femme', 4: ['Français'] },
    submittedAt: new Date(),
  },
  {
    surveyId: 1,
    studentId: 2,
    answers: { 1: 'Bob', 2: 30, 3: 'Homme', 4: ['Anglais'] },
    submittedAt: new Date(),
  },
]

const mockStudents: Student[] = [
  { id: 1, name: 'Alice', group: 'Groupe A', studentNumber:'', level:'' },
  { id: 2, name: 'Bob', group: 'Groupe A', studentNumber:'', level:''},
  { id: 3, name: 'Charlie', group: 'Groupe A', studentNumber:'', level:'' },
]

describe('SurveyStatistics.vue', () => {
  let surveyStore: ReturnType<typeof useSurveyStore>

  beforeEach(() => {
    setActivePinia(createPinia())
    surveyStore = useSurveyStore()
    surveyStore.surveys = [...mockSurveys]

    surveyStore.getAnswersForSurvey = vi.fn(() => mockAnswers)
    surveyStore.getStudents = vi.fn(() => mockStudents)
  })

  it('renders list of surveys', () => {
    const wrapper = mount(SurveyStatistics, { global: { stubs: ['router-link'] } })
    expect(wrapper.text()).toContain('Statistiques des questionnaires')
    expect(wrapper.text()).toContain('Sondage 1')
    expect(wrapper.text()).toContain('4 question(s)')
    expect(wrapper.text()).toContain('Groupe A')
  })

  it('updates selectedSurveyId when viewDetails is called', async () => {
    const wrapper = mount(SurveyStatistics, { global: { stubs: ['router-link'] } })
    await wrapper.vm.viewDetails(1)
    expect(wrapper.vm.selectedSurveyId).toBe(1)
  })

  it('computes correct stats for survey', async () => {
    const wrapper = mount(SurveyStatistics, { global: { stubs: ['router-link'] } })
    await wrapper.vm.viewDetails(1)
    const stats = wrapper.vm.stats!
    expect(stats.totalResponses).toBe(2)
    expect(stats.totalExpected).toBe(3)
    expect(stats.responseRate).toBe(Math.round((2 / 3) * 100))
    expect(stats.respondents.map((s) => s.name)).toEqual(['Alice', 'Bob'])
    expect(stats.nonRespondents.map((s) => s.name)).toEqual(['Charlie'])
  })

  it('computes questionStats correctly', async () => {
    const wrapper = mount(SurveyStatistics, { global: { stubs: ['router-link'] } })
    await wrapper.vm.viewDetails(1)
    const qs = wrapper.vm.questionStats!
    expect(qs.length).toBe(4)

    const textStat = qs.find((q) => q.type === 'text')!
    expect(textStat.totalAnswers).toBe(2)
    expect(textStat.responses).toEqual(['Alice', 'Bob'])

    const numberStat = qs.find((q) => q.type === 'number')!
    expect(numberStat.totalAnswers).toBe(2)
    expect(numberStat.average).toBe(((25 + 30) / 2).toFixed(2))

    const radioStat = qs.find((q) => q.type === 'radio')!
    expect(radioStat.totalAnswers).toBe(2)
    expect(radioStat.distribution).toEqual({ Femme: 1, Homme: 1 })

    const checkboxStat = qs.find((q) => q.type === 'checkbox')!
    expect(checkboxStat.totalAnswers).toBe(2)
    expect(checkboxStat.distribution).toEqual({ Français: 1, Anglais: 1 })
  })

  it('resets selectedSurveyId when backToList is called', async () => {
    const wrapper = mount(SurveyStatistics, { global: { stubs: ['router-link'] } })
    await wrapper.vm.viewDetails(1)
    expect(wrapper.vm.selectedSurveyId).toBe(1)
    wrapper.vm.backToList()
    expect(wrapper.vm.selectedSurveyId).toBeNull()
  })

  it('getResponseRateColor returns correct colors', () => {
    const wrapper = mount(SurveyStatistics, { global: { stubs: ['router-link'] } })
    expect(wrapper.vm.getResponseRateColor(80)).toBe('text-green-600')
    expect(wrapper.vm.getResponseRateColor(60)).toBe('text-orange-500')
    expect(wrapper.vm.getResponseRateColor(40)).toBe('text-red-500')
  })

  it('getGroupLabel works correctly', () => {
    const wrapper = mount(SurveyStatistics, { global: { stubs: ['router-link'] } })
    expect(wrapper.vm.getGroupLabel()).toBe('Tous les étudiants')
    expect(wrapper.vm.getGroupLabel('all')).toBe('Tous les étudiants')
    expect(wrapper.vm.getGroupLabel('Groupe B')).toBe('Groupe B')
  })
})
