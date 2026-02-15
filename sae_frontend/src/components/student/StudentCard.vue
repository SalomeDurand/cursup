<script setup lang="ts">
import Alerts from '~icons/material-symbols/warning-rounded'
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const props = defineProps({
  variant: String, //'banner' or 'sidebar'
  selectedCard: Number,
  type: String, // 'student', 'groups', 'subject'
  inDifficulty: Boolean,
  subjectLabel: {
    type: String,
    default: undefined
  },
})

const isSelected = defineModel<boolean>()

const emit = defineEmits<{
  (e: 'select-subject', label: string): void
}>()

const handleClick = () => {
  if (props.variant !== 'banner') {
    isSelected.value = true
    if (props.type === 'subject' && props.subjectLabel) {
      emit('select-subject', props.subjectLabel)
    }
    return
  }

  if (props.type === 'student') {
    router.push({
      path: '/headteacher/students/' + props.selectedCard
    })
  }
}

const typeMap = computed<
  Record<
    string,
    {
      hasAvatar: boolean
      label: string
      detailLabel: string
      details: string
    }
  >
>(() => ({
  student: {
    hasAvatar: true,
    label: 'Jean Dupond',
    detailLabel: 'Cursus TBD',
    details:
      props.variant === 'banner'
        ? `Numéro étudiant : ${props.selectedCard}`
        : 'Moyenne : to compute',
  },
  groups: {
    hasAvatar: false,
    label: 'R3-G2',
    detailLabel: 'Cursus TBD',
    details: '21 élèves',
  },
  subject: {
    hasAvatar: false,
    label: props.subjectLabel || 'Mathématiques',
    detailLabel: 'Groupes TBD',
    details: 'Étudiants : 21',
  },
}))

const currentConfig = computed(() => typeMap.value[props.type || 'student'])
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
        : 'mx-4 my-1 max-w-[284px] min-w-[224px] flex flex-col cursor-pointer p-2 gap-4',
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
      <p class="text-sm whitespace-nowrap">Moyenne : to compute</p>
      <div
        v-if="inDifficulty"
        class="mt-2 w-8 h-8 rounded-md flex items-center justify-center bg-red-secondary"
      >
        <Alerts class="text-red-primary" />
      </div>
    </div>
  </div>
</template>
