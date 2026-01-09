<script setup lang="ts">
import { ref, computed } from 'vue'
import ModalComponent from '@/components/common/ModalComponent.vue'
import Key from '~icons/material-symbols/key-vertical-outline'

export interface PasswordConfig {
  length: number
  uppercase: boolean
  lowercase: boolean
  numbers: boolean
  specialChars: boolean
}

interface Props {
  initialConfig?: PasswordConfig
}

const props = withDefaults(defineProps<Props>(), {
  initialConfig: () => ({
    length: 12,
    uppercase: true,
    lowercase: true,
    numbers: true,
    specialChars: true
  })
})

const emit = defineEmits<{
  close: []
  confirm: [config: PasswordConfig]
}>()

const isOpen = ref(true)

const passConfig = ref<PasswordConfig>({ ...props.initialConfig })

const isConfigValid = computed(() => {
  return passConfig.value.uppercase ||
    passConfig.value.lowercase ||
    passConfig.value.numbers ||
    passConfig.value.specialChars
})

function closeModal() {
  isOpen.value = false
  emit('close')
}

function confirmConfig() {
  if (!isConfigValid.value) return

  emit('confirm', { ...passConfig.value })
  closeModal()
}

const passOpt = [
  { id: 'uppercase' as const, label: 'Lettres majuscules', sub: 'A-Z' },
  { id: 'lowercase' as const, label: 'Lettres minuscules', sub: 'a-z' },
  { id: 'numbers' as const, label: 'Chiffres', sub: '0-9' },
  { id: 'specialChars' as const, label: 'Caractères spéciaux', sub: '!@#$%^&*' }
]

defineExpose({
  passConfig,
  isConfigValid,
  isOpen
})
</script>

<template>
  <ModalComponent
    :isOpen="isOpen"
    size="md"
    @close="closeModal"
  >
    <template #header>
      <div class="flex items-center gap-3">
        <Key class="w-6 h-6"/>
        <h2 class="text-xl font-bold">Configuration du mot de passe</h2>
      </div>
    </template>

    <div class="mb-10">
      <p class="text-sm font-bold mb-6">Nombre de caractères</p>

      <div class="flex items-center gap-4">
        <input
          type="range"
          v-model.number="passConfig.length"
          min="8"
          max="50"
          class="flex-grow h-1.5 bg-gray-200 rounded-xl appearance-none cursor-pointer"
          aria-label="Longueur du mot de passe"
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
      <p class="text-sm font-bold mb-2">Types de caractères</p>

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
            :aria-label="opt.label"
          />
          <div
            class="w-11 h-6 rounded-full bg-gray-300 peer-checked:bg-blue-primary
            after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full
            after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"
          />
        </label>
      </div>

      <p
        v-if="!isConfigValid"
        class="text-sm text-red-500 mt-2"
      >
        Veuillez sélectionner au moins un type de caractère
      </p>
    </div>

    <template #footer>
      <button
        @click="confirmConfig"
        :disabled="!isConfigValid"
        class="bg-blue-primary text-white px-16 py-3 rounded-xl hover:bg-blue-700
               transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed disabled:hover:bg-gray-300"
      >
        Mettre à jour
      </button>
    </template>
  </ModalComponent>
</template>
