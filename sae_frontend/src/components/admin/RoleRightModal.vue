<script setup lang="ts">
import { ref } from 'vue'
import ModalComponent from '@/components/common/ModalComponent.vue'
import Shield from '~icons/material-symbols/shield-person-outline'

interface User {
  name: string;
  email: string;
  roles: string[];
}

const props = defineProps<{
  user: User | null
}>()

const emit = defineEmits(['close', 'update'])

const roleDefinitions = [
  { id: 'admin', label: 'Administrateur', desc: 'Gestion totale' },
  { id: 'director', label: 'Directeur', desc: 'Pilotage stratégique' },
  { id: 'head teacher', label: 'Resp. pédagogique', desc: 'Gestion des programmes' },
  { id: 'teacher', label: 'Enseignant', desc: 'Cours et évaluations' },
  { id: 'secretariat', label: 'Secrétariat', desc: 'Suivi administratif' },
  { id: 'student', label: 'Étudiant', desc: 'Accès apprenant' },
  { id: 'alumni', label: 'Alumni', desc: 'Réseau anciens' },
];

const selectedRoles = ref<string[]>(props.user ? [...props.user.roles] : [])

function toggleRole(roleId: string) {
  const index = selectedRoles.value.indexOf(roleId)
  if (index === -1) {
    selectedRoles.value.push(roleId)
  } else {
    selectedRoles.value.splice(index, 1)
  }
}

function saveChanges() {
  emit('update', selectedRoles.value)
  emit('close')
}
</script>

<template>
  <ModalComponent :isOpen="true" size="md" @close="$emit('close')">
    <template #header>
      <div class="flex items-center gap-3">
        <Shield class="w-6 h-6 text-blue-primary"/>
        <div>
          <h2 class="text-lg font-bold">Gestion des accès</h2>
          <p class="text-xs text-gray-primary-text">{{ user?.name }}</p>
        </div>
      </div>
    </template>

    <div class="py-2">
      <p class="text-[11px] font-bold uppercase text-gray-primary-text mb-3">Sélectionnez les rôles</p>

      <div class="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        <div
          v-for="role in roleDefinitions"
          :key="role.id"
          @click="toggleRole(role.id)"
          :class="[
            'flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all',
            selectedRoles.includes(role.id)
              ? 'border-blue-primary'
              : 'border-gray-border bg-white hover:bg-white'
          ]"
        >
          <div class="flex flex-col">
            <span class="text-sm font-bold" :class="selectedRoles.includes(role.id) ? 'text-blue-primary' : 'text-gray-primary-text'">
              {{ role.label }}
            </span>
            <span class="text-[11px] text-gray-primary-text">{{ role.desc }}</span>
          </div>

          <div
            class="w-5 h-5 rounded border flex items-center justify-center transition-colors"
            :class="selectedRoles.includes(role.id) ? 'bg-blue-primary border-blue-primary' : 'border-gray-border'"
          >
            <div v-if="selectedRoles.includes(role.id)" class="w-1.5 h-3 border-r-2 border-b-2 border-white rotate-45 mb-1"></div>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex justify-end gap-3 w-full">
        <button @click="$emit('close')" class="px-6 py-2.5 rounded-xl text-sm  border border-gray-border hover:bg-gray-white">
          Annuler
        </button>
        <button
          @click="saveChanges"
          class="bg-blue-primary text-white px-8 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 shadow-lg  transition-all active:scale-95"
        >
          Enregistrer ({{ selectedRoles.length }})
        </button>
      </div>
    </template>
  </ModalComponent>
</template>
