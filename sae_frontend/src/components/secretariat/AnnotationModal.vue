<script setup lang="ts">
/**
 * Modal form for adding an annotation with a type (positive or negative) and a text content.
 */
defineOptions({
  name: 'AnnotationModal',
})
import { ref } from 'vue'
import ModalComponent from '@/components/common/ModalComponent.vue'

const { isOpen } = defineProps<{
  /**
   * Controls whether the modal is visible.
   */
  isOpen: boolean
}>()

const emit = defineEmits<{
  /**
   * Emitted when the modal is closed without saving.
   */
  (e: 'close'): void
  /**
   * Emitted when the form is submitted with a valid annotation.
   * @arg {{ type: string, label: string }} annotation - The annotation object to save.
   */
  (e: 'save', annotation: { type: string; label: string }): void
}>()

const newAnnotation = ref({
  type: 'positive',
  label: '',
})

function closeModal() {
  emit('close')
}

function submitForm() {
  if (newAnnotation.value.label.trim()) {
    emit('save', { ...newAnnotation.value })
    newAnnotation.value.label = ''
    closeModal()
  }
}
</script>

<template>
  <ModalComponent :isOpen="isOpen" size="md" @close="closeModal">
    <!-- @slot header - Modal title "Ajouter une annotation" -->
    <template #header>
      <h2 class="text-xl font-bold">Ajouter une annotation</h2>
    </template>

    <div class="space-y-4">
      <div>
        <label class="text-xs font-bold uppercase block mb-2">Type d'annotation</label>
        <select
          v-model="newAnnotation.type"
          class="w-full border border-gray-border rounded-xl p-3 bg-white focus:ring-2 focus:ring-blue-primary outline-none"
        >
          <option value="positive">Positif</option>
          <option value="warning">Négatif / Attention</option>
        </select>
      </div>
      <div>
        <label class="text-xs font-bold uppercase block mb-2">Contenu</label>
        <textarea
          v-model="newAnnotation.label"
          rows="4"
          class="w-full border border-gray-border rounded-xl p-3 focus:ring-2 focus:ring-blue-primary outline-none"
          placeholder="Saisissez votre note ici..."
        ></textarea>
      </div>
    </div>

    <!-- @slot footer - Cancel and save action buttons -->
    <template #footer>
      <div class="flex justify-end gap-3 w-full">
        <button @click="closeModal" class="px-6 py-2 rounded-lg border border-gray-border">
          Annuler
        </button>
        <button
          @click="submitForm"
          class="bg-blue-primary text-white px-6 py-2 rounded-lg hover:bg-blue-primary shadow-md"
        >
          Enregistrer
        </button>
      </div>
    </template>
  </ModalComponent>
</template>
