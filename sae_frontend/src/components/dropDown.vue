<script setup lang="ts">
/**
 * Custom dropdown select component supporting v-model binding
 * and exposing an internal API for parent control.
 */
defineOptions({
  name: 'DropDown',
})
import { ref, watch } from 'vue'
import ChevronRight from '~icons/material-symbols/chevron-right'

const props = defineProps({
  /**
   * List of selectable options.
   */
  options: {
    type: Array as () => { label: string }[],
    default: () => [],
  },
  /**
   * Placeholder text displayed when no option is selected.
   * @default Sélectionner
   */
  placeholder: {
    type: String,
    default: 'Sélectionner',
  },
  /**
   * Currently selected value, used for v-model binding.
   */
  modelValue: {
    type: String,
    default: null,
  },
})

const emit = defineEmits<{
  /**
   * Emitted when the selected value changes, used for v-model binding.
   * @arg {string} value - The label of the selected option.
   */
  (e: 'update:modelValue', value: string): void
  /**
   * Emitted when the user selects an option.
   * @arg {{ label: string }} option - The selected option object.
   */
  (e: 'select', option: { label: string }): void
}>()

/**
 * Indicates whether the dropdown menu is open.
 */
const isOpen = ref(false)

/**
 * Currently selected option.
 */
const selectedOption = ref<{ label: string } | null>(
  props.modelValue ? { label: props.modelValue } : null,
)

watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      selectedOption.value = { label: newVal }
    } else {
      selectedOption.value = null
    }
  },
)

/**
 * Opens or closes the dropdown menu.
 */
const toggleDropdown = () => {
  isOpen.value = !isOpen.value
}

/**
 * Selects an option and closes the dropdown menu.
 * @param option - Option selected by the user.
 */
const selectOption = (option: { label: string }) => {
  selectedOption.value = option
  isOpen.value = false
  emit('update:modelValue', option.label)
  emit('select', option)
}

/**
 * Exposes the component's internal API to enable control from the parent.
 */
defineExpose({
  isOpen,
  selectedOption,
  toggleDropdown,
  selectOption,
})
</script>

<template>
  <div class="relative inline-block text-right">
    <button
      @click="toggleDropdown"
      class="inline-flex items-center justify-between w-full rounded-md border border-gray-primary-text bg-white px-4 py-2 text-sm text-gray-secondary-text hover:bg-gray-light-bg"
    >
      <span>{{ selectedOption?.label || props.placeholder }}</span>
      <ChevronRight class="ml-2 text-gray-primary-text" :class="{ 'rotate-90': isOpen }" />
    </button>
    <div v-if="isOpen" class="absolute right-0 z-10 mt-2 w-full rounded-md bg-white shadow-lg">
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
