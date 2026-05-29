<script setup lang="ts">
/**
 * Collapsible accordion item displaying a label with either a grade or a project status.
 * Expands on click to reveal slotted content.
 */
defineOptions({
  name: 'ResultDropDown',
})
import { ref, computed } from 'vue'
import ChevronRight from '~icons/material-symbols/chevron-right'

const props = defineProps({
  /**
   * Label displayed in the accordion header.
   */
  label: {
    type: String,
    required: true,
  },
  /**
   * Numeric grade displayed as "X/20". Mutually exclusive with `status`.
   */
  note: {
    type: Number,
    required: false,
  },
  /**
   * Project status displayed in the accordion header. Mutually exclusive with `note`.
   * @values Validé, En cours, Non commencé
   */
  status: {
    type: String,
    required: false,
  },
  /**
   * Tailwind text color class manually applied to the grade value.
   * Overrides the automatic color computed from the grade.
   * @default text-gray-primary-text
   */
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
        <span
          v-if="mode === 'note'"
          class="text-sm font-medium"
          :class="getNoteColor(props.note as number)"
        >
          {{ props.note }}/20
        </span>
        <span
          v-else
          class="text-sm font-medium"
          :class="getProjectStatusColor(props.status as ProjetStatus)"
        >
          {{ status }}
        </span>
        <ChevronRight
          class="w-4 h-4 text-gray-primary-text transition-transform"
          :class="{ 'rotate-90': isOpen }"
        />
      </div>
    </button>
    <!-- @slot default - Content revealed when the accordion is expanded -->
    <div v-if="isOpen" class="mt-2 pl-4 flex flex-wrap gap-y-2 gap-x-4">
      <slot></slot>
    </div>
  </div>
</template>
