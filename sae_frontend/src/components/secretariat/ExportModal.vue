<script setup lang="ts">
/**
 * Modal form for selecting and confirming the type of data to export.
 */
defineOptions({
  name: 'ExportModal',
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
   * Emitted when the export type is confirmed.
   * @arg {{ type: string }} payload - The selected export type.
   */
  (e: 'save', payload: { type: string }): void
}>()

const typeExport = ref({
  type: 'apogée',
})

function closeModal() {
  emit('close')
}

function submitExport(type: string) {
  emit('save', { type })
  closeModal()
}
</script>

<template>
  <ModalComponent :isOpen="isOpen" size="md" @close="closeModal">
    <!-- @slot header - Modal title "Choix des données à exporter" -->
    <template #header>
      <h2 class="text-xl font-bold">Choix des données à exporter</h2>
    </template>

    <div class="space-y-4">
      <div>
        <label class="text-xs font-bold uppercase block mb-2">Type de données à exporter:</label>
        <select
          v-model="typeExport.type"
          class="w-full border border-gray-border rounded-xl p-3 bg-white focus:ring-2 focus:ring-blue-primary outline-none"
        >
          <option value="apogee">Apogée</option>
          <option value="company">Entreprise</option>
        </select>
      </div>
    </div>

    <!-- @slot footer - Cancel and confirm export action buttons -->
    <template #footer>
      <div class="flex justify-end gap-3 w-full">
        <button @click="closeModal" class="px-6 py-2 rounded-lg border border-gray-border">
          Annuler
        </button>
        <button
          @click="submitExport(typeExport.type)"
          class="bg-blue-primary text-white px-6 py-2 rounded-lg hover:bg-blue-primary shadow-md"
        >
          Enregistrer
        </button>
      </div>
    </template>
  </ModalComponent>
</template>
