<script setup lang="ts">
import { ref, watch } from 'vue'
import ChevronRight from '~icons/material-symbols/chevron-right'

/**
 * Composant de sélection déroulante (dropdown).
 *
 * Permet à l’utilisateur de sélectionner une option parmi une liste.
 * Utilisé notamment pour le choix d’un groupe, d’un semestre ou d’un statut.
 */

/**
 * Propriétés du composant.
 * #marckdown test
 * @prop options Liste des options affichées dans le menu déroulant
 * @prop placeholder Texte affiché lorsqu’aucune option n’est sélectionnée
 */
const props = defineProps({
  options: {
    type: Array as () => { label: string }[],
    default: () => []
  },
  placeholder: {
    type: String,
    default: 'Sélectionner'
  },
  modelValue: {
    type: String,
    default: null
  }
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'select', option: { label: string }): void
}>()

/**
 * Indique si le menu est ouvert.
 */
const isOpen = ref(false)

/**
 * Option actuellement sélectionnée.
 */
const selectedOption = ref<{ label: string } | null>(
  props.modelValue ? { label: props.modelValue } : null
)

watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    selectedOption.value = { label: newVal }
  } else {
    selectedOption.value = null
  }
})

/**
 * Ouvre ou ferme le menu déroulant.
 */
const toggleDropdown = () => {
  isOpen.value = !isOpen.value
}

/**
 * Sélectionne une option et ferme le menu.
 * @param option Option choisie par l’utilisateur
 */
const selectOption = (option: { label: string }) => {
  selectedOption.value = option
  isOpen.value = false
  emit('update:modelValue', option.label)
  emit('select', option)
}


/**
 * Exposition de l’API interne du composant
 * afin de permettre un contrôle depuis le parent.
 */
defineExpose({
  isOpen,
  selectedOption,
  toggleDropdown,
  selectOption,
})
</script>

<template>
  # Test de vitepress marckdown
  <div class="relative inline-block text-right">
    <button
      @click="toggleDropdown"
      class="inline-flex items-center justify-between w-full rounded-md border border-gray-primary-text bg-white px-4 py-2 text-sm text-gray-secondary-text hover:bg-gray-light-bg"
    >
      <span>{{ selectedOption?.label || props.placeholder }}</span>
      <ChevronRight class="ml-2 text-gray-primary-text" :class="{ 'rotate-90': isOpen }" />
    </button>

    <div
      v-if="isOpen"
      class="absolute right-0 z-10 mt-2 w-full rounded-md bg-white shadow-lg"
    >
      <div class="py-1">
        <button
          v-for="(option, index) in props.options"
          :key="index"
          @click="selectOption(option)"
          class="w-full text-left px-4 py-2 text-sm text-gray-secondary-text hover:bg-gray-light-bg"
          :class="{ 'bg-blue-secondary text-blue-primary': selectedOption?.label === option.label }"
        >
          {{ option.label }}
        </button>
      </div>
    </div>
  </div>
</template>
