<script setup lang="ts">
import Alerts from '~icons/material-symbols/warning-rounded'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { Student } from '@/types/student'

const router = useRouter()

type SubjectData = {
  id: number
  label: string
  groupCount?: number
  studentCount?: number
}

type GroupData = {
  label: string
  detailLabel?: string
  studentCount?: number
  details?: string
}

const props = defineProps<{
  variant?: string // 'banner' or 'sidebar'
  selectedCard?: number
  type?: string // 'student', 'groups', 'subject'
  enDifficulte?: boolean
  subjectLabel?: string
  studentData?: Student
  subjectData?: SubjectData
  groupData?: GroupData
  basePath?: string
  clickable?: boolean
}>()

const isSelected = defineModel<boolean>()

const emit = defineEmits<{
  'select-subject': [label: string]
}>()

const handleClick = () => {
  if (props.variant === 'banner' && !props.clickable) {
    return
  }

  if (
    props.variant === 'banner' &&
    props.type === 'student' &&
    props.selectedCard !== undefined
  ) {
    router.push({
      path: (props.basePath ?? '') + props.selectedCard
    })
    return
  }

  if (props.variant !== 'banner') {
    isSelected.value = true
    if (props.type === 'subject' && props.subjectLabel) {
      emit('select-subject', props.subjectLabel)
    }
  }
}

const getAverageDisplay = () => {
  if (props.studentData?.average !== undefined) {
    return props.studentData.average.toFixed(1)
  }
  return 'N/A'
}

const typeMap = computed(() => {
  return {
    student: {
      hasAvatar: true,
      label: props.studentData?.name ?? 'Étudiant',
      detailLabel: props.studentData?.level ?? 'Cursus non défini',
      details:
        props.variant === 'banner'
          ? `Numéro étudiant : ${props.studentData?.studentNumber ?? 'N/A'}`
          : `Moyenne : ${getAverageDisplay()}`,
    },
    groups: {
      hasAvatar: false,
      label: props.groupData?.label ?? 'Groupe',
      detailLabel: props.groupData?.detailLabel ?? 'Cursus TBD',
      details: props.groupData?.details ?? (props.groupData?.studentCount !== undefined ? `${props.groupData.studentCount} élèves` : 'Étudiants : N/A'),
    },
    subject: {
      hasAvatar: false,
      label: props.subjectLabel ?? props.subjectData?.label ?? 'Matière',
      detailLabel: props.subjectData?.groupCount
        ? `${props.subjectData.groupCount} groupes`
        : 'Groupes TBD',
      details: props.subjectData?.studentCount
        ? `${props.subjectData.studentCount} étudiants`
        : 'Étudiants : N/A',
    },
  } as const
})

const currentConfig = computed(() => {
  const type = props.type ?? 'student'
  return typeMap.value[type as keyof typeof typeMap.value]
})

const displayAverage = computed(() => {
  if (props.type === 'student' && props.studentData?.average !== undefined) {
    return props.studentData.average.toFixed(1)
  }
  return 'N/A'
})

const displayInDifficulty = computed(() => {
  if (props.type === 'student' && props.studentData) {
    return props.studentData.enDifficulte
  }
  return props.enDifficulte
})

const cursorStyle = computed(() => {
  if (props.variant === 'banner' && !props.clickable) {
    return 'cursor-default'
  }
  if (props.variant === 'banner' || props.variant !== 'banner') {
    return 'cursor-pointer'
  }
  return 'cursor-default'
})
</script>

<template>
  <div
    @click="handleClick"
    class="my-1 bg-white items-start rounded-lg border transition-all"
    :class="[
      isSelected
        ? 'border-blue-primary ring-1 ring-blue-primary ring-opacity-100'
        : 'border-gray-border',
      props.variant === 'banner'
        ? 'flex flex-row items-start justify-between w-full p-3 h-fit'
        : 'mx-4 my-1 max-w-[284px] min-w-[224px] flex flex-col p-2 gap-4',
      cursorStyle,
    ]"
  >
    <div class="flex gap-2 items-start flex-1 min-w-0">
      <img
        v-if="currentConfig.hasAvatar"
        class="h-11 w-11 object-contain flex-shrink-0"
        src="https://images.squarespace-cdn.com/content/v1/54a5505fe4b0d132f64e0e9b/1541518210666-CFZH7CU134I9ALHU7T7P/Influenz-000000-Noir_animal.png"
        alt="Avatar"
      />
      <div class="flex flex-col gap-1 min-w-0 flex-1">
        <h3 class="text-base font-bold truncate">{{ currentConfig.label }}</h3>
        <p class="text-sm text-gray-secondary-text font-light truncate">
          {{ currentConfig.detailLabel }}
        </p>
        <p class="text-xs text-gray-secondary-text font-light truncate">
          {{ currentConfig.details }}
        </p>
      </div>
    </div>

    <div v-if="props.variant === 'banner'" class="flex flex-col items-end flex-shrink-0 ml-4">
      <p class="text-sm whitespace-nowrap">Moyenne : {{ displayAverage }}</p>
      <div
        v-if="displayInDifficulty"
        class="mt-2 w-8 h-8 rounded-md flex items-center justify-center bg-red-secondary"
      >
        <Alerts class="text-red-primary" />
      </div>
    </div>
  </div>
</template>
