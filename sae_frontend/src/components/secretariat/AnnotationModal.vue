<script setup lang="ts">
import { ref } from 'vue'
import ModalComponent from '@/components/common/ModalComponent.vue'

const { isOpen } = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits(['close', 'save'])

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
