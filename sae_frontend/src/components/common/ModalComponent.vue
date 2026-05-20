<script setup lang="ts">
/**
 * Generic modal component with backdrop, keyboard (Escape) support,
 * body scroll lock, and configurable size. Rendered via Teleport to the document body.
 */
defineOptions({
  name: 'ModalComponent',
})
import { watch, onMounted, onUnmounted } from 'vue'

type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'xxxxl'

interface Props {
  /**
   * Controls whether the modal is visible.
   */
  isOpen: boolean
  /**
   * Maximum width of the modal panel.
   * @values sm, md, lg, xl, xxxxl
   * @default md
   */
  size?: ModalSize
  /**
   * Whether clicking the backdrop closes the modal.
   * @default true
   */
  closeOnBackdrop?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  closeOnBackdrop: true,
})

const emit = defineEmits<{
  /**
   * Emitted when the modal is closed (backdrop click, Escape key, or close button).
   */
  close: []
}>()

const sizeClasses: Record<ModalSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  xxxxl: 'max-w-4xl',
}

const closeModal = () => {
  emit('close')
}

const handleBackdropClick = () => {
  if (props.closeOnBackdrop) {
    closeModal()
  }
}

const handleEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && props.isOpen) {
    closeModal()
  }
}

// Locks body scroll while the modal is open
watch(
  () => props.isOpen,
  (newValue) => {
    document.body.style.overflow = newValue ? 'hidden' : ''
  },
)

onMounted(() => {
  document.addEventListener('keydown', handleEscape)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleEscape)
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition ease-out duration-200"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition ease-in duration-150"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        @click="handleBackdropClick"
      >
        <Transition
          enter-active-class="transition ease-out duration-200"
          enter-from-class="opacity-0 scale-95"
          enter-to-class="opacity-100 scale-100"
          leave-active-class="transition ease-in duration-150"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="opacity-0 scale-95"
        >
          <div
            v-if="isOpen"
            :class="['bg-gray-light-bg rounded-lg shadow-xl w-full', sizeClasses[props.size]]"
            @click.stop
          >
            <!-- @slot header - Modal header content, displayed alongside the close button -->
            <slot name="header" />
            <div v-if="$slots.header" class="flex items-center justify-between p-6 border-b">
              <slot name="header" />
              <button
                @click="closeModal"
                class="text-gray-primary-text hover:text-gray-secondary-text transition-colors"
                aria-label="Fermer"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div class="p-6">
              <!-- @slot default - Main body content of the modal -->
              <slot name="default" />
            </div>
            <div
              v-if="$slots.footer"
              class="flex items-center justify-center gap-3 p-6 border-t bg-gray-light-bg rounded-b-lg"
            >
              <!-- @slot footer - Optional footer content, centered with a top border -->
              <slot name="footer" />
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>
