<script setup lang="ts">
import { ref } from 'vue'
import ModalComponent from '@/components/common/ModalComponent.vue'
import Add from '~icons/material-symbols/add'
import Close from '~icons/material-symbols/close'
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

const roleLabels: Record<string, string> = {
  admin: 'Administrateur',
  student: 'Étudiant',
  teacher: 'Enseignant',
  alumni: 'Alumni',
  'head teacher': 'Responsable pédagogique',
  director: 'Directeur',
  secretariat: 'Secrétariat pédagogique'
};

const getRoleLabel = (role: string): string => {
  return roleLabels[role] || role;
};

const userRoles = ref<string[]>(props.user ? [...props.user.roles] : [])
const newRoleSelection = ref('')

function addRole() {
  if (newRoleSelection.value && !userRoles.value.includes(newRoleSelection.value)) {
    userRoles.value.push(newRoleSelection.value)
    newRoleSelection.value = ''
  }
}

function removeRole(index: number) {
  userRoles.value.splice(index, 1)
}

function saveChanges() {
  emit('update', userRoles.value)
  emit('close')
}
</script>

<template>
  <ModalComponent
    :isOpen="true"
    size="md"
    @close="$emit('close')"
  >
    <template #header>
      <div class="flex items-center gap-3">
        <Shield class="w-6 h-6 text-blue-primary"/>
        <div>
          <h2 class="text-lg font-bold">Rôles de l'utilisateur</h2>
          <p class="text-xs text-gray-primary-text">{{ user?.name }}</p>
        </div>
      </div>
    </template>

    <div class="space-y-6 py-2">
      <div>
        <label class="text-[11px] font-bold block mb-2 uppercase text-gray-500">Ajouter un nouveau rôle</label>
        <div class="flex gap-2">
          <select
            v-model="newRoleSelection"
            class="flex-1 border border-gray-border rounded-xl p-2.5 text-sm focus:border-blue-primary outline-none bg-white"
          >
            <option value="" disabled>Choisir un rôle...</option>

            <option
              v-for="(label, key) in roleLabels"
              :key="key"
              :value="key"
              :disabled="userRoles.includes(String(key))"
            >
              {{ label }}
            </option>
          </select>
          <button
            @click="addRole"
            :disabled="!newRoleSelection"
            class="bg-blue-secondary text-blue-primary p-2.5 rounded-xl hover:bg-blue-primary hover:text-white transition-colors disabled:opacity-50"
          >
            <Add class="w-5 h-5"/>
          </button>
        </div>
      </div>

      <div>
        <label class="text-[11px] font-bold block mb-2 uppercase text-gray-500">Rôles attribués ({{ userRoles.length }})</label>
        <div class="space-y-2 max-h-[250px] overflow-y-auto pr-1">
          <div v-if="userRoles.length === 0" class="text-center py-8 border-2 border-dashed border-gray-100 rounded-xl text-gray-400 text-sm">
            Aucun rôle attribué
          </div>
          <div
            v-for="(role, index) in userRoles"
            :key="role"
            class="flex justify-between items-center px-4 py-3 rounded-xl border border-gray-border bg-gray-50/50"
          >
            <span class="text-sm font-medium">{{ getRoleLabel(role) }}</span>

            <button
              @click="removeRole(index)"
              class="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-red-primary hover:bg-red-50 transition-colors"
            >
              <Close class="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex justify-end gap-3 w-full">
        <button
          @click="$emit('close')"
          class="px-6 py-2.5 rounded-xl text-sm font-bold border border-gray-border hover:bg-gray-50"
        >
          Annuler
        </button>
        <button
          @click="saveChanges"
          class="bg-blue-primary text-white px-8 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition-shadow shadow-lg shadow-blue-200"
        >
          Enregistrer
        </button>
      </div>
    </template>
  </ModalComponent>
</template>
