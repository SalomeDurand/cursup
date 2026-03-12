<script setup lang="ts">
import { ref } from 'vue'
import ModalComponent from '@/components/common/ModalComponent.vue'

const { isOpen } = defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits(['close', 'save'])

const typeExport = ref({
  type: 'apogée',
})

function closeModal() {
  emit('close')
}

function submitExport(type : string) {
    emit('save', { type })
    closeModal()
}
</script>

<template>
  <ModalComponent :isOpen="isOpen" size="md" @close="closeModal">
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
