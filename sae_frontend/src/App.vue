<script setup lang="ts">
import { ref } from 'vue'
import ModalComponent from './components/common/ModalComponent.vue'

const isModalOpen = ref(false)

const openModal = () => {
  isModalOpen.value = true
}

const closeModal = () => {
  isModalOpen.value = false
}
</script>

<template>
  <button @click="openModal" class="px-4 py-2 bg-blue-500 text-white rounded">
    Ouvrir la modal
  </button>

  <ModalComponent :is-open="isModalOpen" @close="closeModal" size="lg">
    <template #header>
      <h2 class="text-xl font-semibold">Titre de la modal</h2>
    </template>

    <p>Contenu de la modal</p>

    <template #footer>
      <button @click="closeModal" class="px-4 py-2 border rounded">
        Annuler
      </button>
      <button class="px-4 py-2 bg-blue-500 text-white rounded">
        Confirmer
      </button>
    </template>
  </ModalComponent>
</template>
