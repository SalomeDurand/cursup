<script setup lang="ts">
import { ref, computed } from 'vue'
import ChevronRight from '~icons/material-symbols/chevron-right'

const props = defineProps({
  label: {
    type: String,
    required: true,
  },
  note: {
    type: Number,
    required: false,
  },
  status: {
    type: String,
    required: false,
  },
  noteColor: {
    type: String,
    default: 'text-gray-primary-text',
  },
})

const mode = computed<'note' | 'status' | 'none'>(() => {
  if (props.note !== undefined) return 'note'
  if (props.status !== undefined) return 'status'
  return 'none'
})

const isOpen = ref(false)

const toggleAccordion = () => {
  isOpen.value = !isOpen.value
}

const getNoteColor = (note: number): string => {
  if (note < 10) return 'text-red-primary'
  if (note === 10) return 'text-orange-primary'
  return 'text-green-primary'
}

type ProjetStatus = 'Validé' | 'En cours' | 'Non commencé'

const getProjectStatusColor = (status: ProjetStatus): string => {
  switch (status) {
    case 'Validé':
      return 'text-green-primary'
    case 'En cours':
      return 'text-orange-primary'
    case 'Non commencé':
      return 'text-gray-secondary-text'
    default:
      return 'text-gray-secondary-text'
  }
}
</script>

<template>
  <div class="w-full">
    <button
      @click="toggleAccordion"
      class="w-full flex items-center justify-between px-4 py-3 bg-gray-light-bg hover:bg-blue-secondary text-left rounded-md"
    >
      <span class="text-sm text-gray-secondary-text">{{ props.label }}</span>
      <div class="flex items-center gap-3">
        <span v-if="mode === 'note'" class="text-sm font-medium" :class="getNoteColor(props.note as number)"
          >{{ props.note }}/20</span
        >
        <span v-else class="text-sm font-medium" :class="getProjectStatusColor(props.status as ProjetStatus)">
          {{ status }}
        </span>
        <ChevronRight
          class="w-4 h-4 text-gray-primary-text transition-transform"
          :class="{ 'rotate-90': isOpen }"
        />
      </div>
    </button>

    <div v-if="isOpen" class="mt-2 pl-4 flex flex-wrap gap-y-2 gap-x-4">
      <slot></slot>
    </div>
  </div>
</template>
