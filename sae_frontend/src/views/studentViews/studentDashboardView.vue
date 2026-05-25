<script setup lang="ts">
import { type Component, computed, ref, watch } from 'vue'
import { useToast, POSITION } from 'vue-toastification'
import CheckCircle from '~icons/material-symbols/check-circle'
import Cancel from '~icons/material-symbols/cancel'
import HourglassEmpty from '~icons/material-symbols/hourglass-empty'

const ueStatusData = [
  { label: 'S5 UE1 - Programmation', status: 'invalid' },
  { label: 'S5 UE2 - Base de données', status: 'valid' },
  { label: 'S5 UE1 - Réseaux', status: 'pending' }
]

const recentAnnotations = [
  {
    author: 'Mme. Dufour - Management S5',
    content: 'Blabla une annotation sur un projet',
    type: 'positive'
  },
  {
    author: 'M. Dubois - Angular S5',
    content: 'Blabla une annotation',
    type: 'negative'
  }
]

const recentCampaigns = [
  {
    title: 'Campagne balbla',
    description: 'Blabla une campagne de bla bal blabalbla bla bla'
  },
  {
    title: 'Autre Campagne',
    description: 'Blabla une Campagne blabla'
  }
]

const recentGrades = [
  { note: 15, subject: 'Autre balbla' },
  { note: 6, subject: 'Mathématiques' },
  { note: 10, subject: 'Autre' }
]

const getStatusIcon = (status: string): Component => {
  if (status === 'valid') return CheckCircle
  if (status === 'invalid') return Cancel
  return HourglassEmpty
}

const getStatusColor = (status: string): string => {
  if (status === 'valid') return 'text-green-primary'
  if (status === 'invalid') return 'text-red-primary'
  return 'text-orange-primary'
}

const getNoteColor = (note: number): string => {
  if (note < 10) return 'text-red-primary'
  if (note === 10) return 'text-orange-primary'
  return 'text-green-primary'
}

import { useSurveyStore } from '@/stores/surveyStore'
import { useUserStore } from '@/stores/userStore'

const surveyStore = useSurveyStore()
const userStore = useUserStore()
const toast = useToast()
const reminderPopupShown = ref(false)

const surveyReminders = computed(() => {
  if (!userStore.id) return []
  return surveyStore.getPendingSurveyReminders(userStore.id)
})

watch(
  surveyReminders,
  (reminders) => {
    if (!reminderPopupShown.value && reminders.length > 0) {
      reminderPopupShown.value = true
      const firstReminder = reminders[0]
      toast.warning(
        `Rappel : ${firstReminder.reminder} Répondez au questionnaire « ${firstReminder.survey.title} ».`,
        {
          timeout: 8000,
          position: POSITION.TOP_RIGHT,
        }
      )
    }
  },
  { immediate: true }
)

const getAnnotationBorderColor = (type: string): string => {
  if (type === 'positive') return 'border-green-primary'
  if (type === 'negative') return 'border-red-primary'
  return 'border-blue-primary'
}

const getAnnotationBgColor = (type: string): string => {
  if (type === 'positive') return 'bg-green-secondary'
  if (type === 'negative') return 'bg-red-secondary'
  return 'bg-blue-secondary'
}

defineExpose({
  ueStatusData,
  recentAnnotations,
  recentCampaigns,
  recentGrades,
  getStatusIcon,
  getStatusColor,
  getNoteColor,
  getAnnotationBorderColor,
  getAnnotationBgColor,
})
</script>

<template>
  <div class="p-6 bg-gray-light-bg min-h-screen">
    <div class="grid grid-cols-1 custom-md:grid-cols-2 gap-6">

      <div v-if="surveyReminders.length > 0" class="bg-yellow-50 rounded-lg p-4 border border-yellow-200 col-span-1 custom-md:col-span-2">
        <h2 class="text-lg font-semibold mb-3">Rappels de questionnaire</h2>
        <div class="space-y-3">
          <div
            v-for="item in surveyReminders"
            :key="item.survey.id"
            class="bg-yellow-100 rounded-lg p-3 border border-yellow-200"
          >
            <p class="text-sm font-semibold text-yellow-900">{{ item.survey.title }}</p>
            <p class="text-sm text-yellow-800">{{ item.reminder }}</p>
            <router-link
              to="/student/surveys"
              class="inline-block mt-2 text-sm text-blue-primary hover:underline"
            >
              Répondre au questionnaire ↗
            </router-link>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg p-4">
        <h2 class="text-lg font-semibold mb-4">Statut des UE en cours</h2>
        <div class="space-y-3">
          <div
            v-for="(ue, index) in ueStatusData"
            :key="index"
            class="flex items-center gap-2"
          >
            <component
              :is="getStatusIcon(ue.status)"
              :class="getStatusColor(ue.status)"
              class="w-5 h-5"
            />
            <span class="text-sm text-gray-secondary-text">{{ ue.label }}</span>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg p-4">
        <h2 class="text-lg font-semibold mb-4">Annotations récentes</h2>
        <div class="space-y-3">
          <div
            v-for="(annotation, index) in recentAnnotations"
            :key="index"
            class="border-l-4 p-3 rounded-sm"
            :class="[getAnnotationBorderColor(annotation.type), getAnnotationBgColor(annotation.type)]"
          >
            <p class="text-sm text-gray-secondary-text">{{ annotation.author }}</p>
            <p class="text-sm text-gray-primary-text">{{ annotation.content }}</p>
          </div>
        </div>
        <router-link to="/student/results?tab=1" class="inline-block mt-4 text-sm text-blue-primary hover:underline">
          Voir toutes les annotations ↗
        </router-link>
      </div>

      <div class="bg-white rounded-lg p-4">
        <h2 class="text-lg font-semibold mb-4">Dernières campagnes</h2>
        <div class="space-y-3">
          <div
            v-for="(campaign, index) in recentCampaigns"
            :key="index"
            class="border-l-4 border-blue-primary bg-blue-secondary p-3 rounded-sm"
          >
            <p class="text-sm font-medium text-gray-secondary-text">{{ campaign.title }}</p>
            <p class="text-sm text-gray-primary-text">{{ campaign.description }}</p>
          </div>
        </div>
        <router-link to="/student/surveys" class="inline-block mt-4 text-sm text-blue-primary hover:underline">
          Voir toutes les campagnes ↗
        </router-link>
      </div>

      <div class="bg-white rounded-lg p-4">
        <h2 class="text-lg font-semibold mb-4">Dernières notes</h2>
        <div class="space-y-3">
          <div
            v-for="(grade, index) in recentGrades"
            :key="index"
            class="flex items-center gap-4"
          >
            <span class="text-sm font-semibold" :class="getNoteColor(grade.note)">
              {{ grade.note.toString().padStart(2, '0') }}/20
            </span>
            <span class="text-sm text-gray-secondary-text">{{ grade.subject }}</span>
          </div>
        </div>
        <router-link to="/student/results" class="inline-block mt-4 text-sm text-blue-primary hover:underline">
          Voir toutes les notes ↗
        </router-link>
      </div>

    </div>
  </div>
</template>
