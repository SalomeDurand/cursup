<script setup lang="ts">
import { ref } from 'vue'
import ModalComponent from '@/components/common/ModalComponent.vue'
import Key from '~icons/material-symbols/key-vertical-outline'

const emit = defineEmits<{
  (e: 'close', value: boolean): void
}>()

const isOpen = ref(true)

function closeModal() {
  isOpen.value = false
  emit('close', false)
}

const passConfig = ref({
  length: 12,
  uppercase: true,
  lowercase: true,
  numbers: true,
  specialChars: true
})

const passOpt = [
  { id: 'uppercase', label: 'Lettres majuscules', sub: 'A-Z' },
  { id: 'lowercase', label: 'Lettres minuscules', sub: 'a-z' },
  { id: 'numbers', label: 'Chiffres', sub: '0-9' },
  { id: 'specialChars', label: 'Caractères spéciaux', sub: '!@#$%^&*' }
] as const
</script>

<template>
  <ModalComponent
    :isOpen="isOpen"
    size="md"
    @close="closeModal"
  >
    <!-- HEADER -->
    <template #header>
      <div class="flex items-center gap-3">
        <Key class="w-6 h-6"/>
        <h2 class="text-xl font-bold">Configuration du mot de passe</h2>
      </div>
    </template>

    <!-- BODY -->
    <div class="mb-10">
      <p class="text-sm font-bold mb-6">Nombre de caractère</p>

      <div class="flex items-center gap-4">
        <input
          type="range"
          v-model="passConfig.length"
          min="8"
          max="50"
          class="flex-grow h-1.5 bg-gray-200 rounded-xl appearance-none cursor-pointer"
        />
        <span class="px-4 py-1 border border-gray-border rounded-xl text-sm font-bold bg-white">
          {{ passConfig.length }}
        </span>
      </div>

      <div class="flex justify-between text-[10px] text-gray-primary-text mt-2 font-bold px-1 uppercase">
        <span>Min 8</span>
        <span>Max 50</span>
      </div>
    </div>

    <div class="space-y-4">
      <p class="text-sm font-bold mb-2">Types de caractère</p>

      <div
        v-for="opt in passOpt"
        :key="opt.id"
        class="flex justify-between items-center p-3 border border-gray-border rounded-xl"
      >
        <div>
          <p>{{ opt.label }}</p>
          <p class="text-[12px] text-gray-primary-text">{{ opt.sub }}</p>
        </div>

        <label class="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            v-model="passConfig[opt.id]"
            class="sr-only peer"
          />
          <div
            class="w-11 h-6 rounded-full bg-gray-300 peer-checked:bg-blue-primary
            after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full
            after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"
          />
        </label>
      </div>
    </div>

    <!-- FOOTER -->
    <template #footer>
      <button
        @click="closeModal"
        class="bg-blue-primary text-white px-16 py-3 rounded-xl hover:bg-blue-700"
      >
        Mise à jour
      </button>
    </template>
  </ModalComponent>
</template>

