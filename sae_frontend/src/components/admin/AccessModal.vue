<script setup lang="ts">
import { ref, computed } from 'vue'
import ModalComponent from '@/components/common/ModalComponent.vue'
import Add from '~icons/material-symbols/add'
import Close from '~icons/material-symbols/close'
import Shield from '~icons/material-symbols/shield-person-outline'

const roles = ref([
  { name: "admin", accesses: ["Paramètres globaux", "Accès au données", "Gestion des utilisateurs"] },
  { name: "student", accesses: ["Accès profil étudiant", "Accès au note", "Accès au parcours", "Campagnes"] },
  { name: "head teacher", accesses: ["Vue ensemble étudiants", "Gestion des campagnes"] },
  { name: "secretariat", accesses: ["Import/export Apogée", "Import/export entreprise", "Mise à jour dossiers"] },
  { name: "teacher", accesses: ["Vue ensemble étudiants", "Gestion des campagnes"] },
])

const selectedRoleName = ref(roles.value[1].name)

const isOpen = ref(true)

const selectedRole = computed(() => {
  return roles.value.find(r => r.name === selectedRoleName.value) ?? roles.value[0]
})

const emit = defineEmits(['close'])

function closeModal() {
  isOpen.value = false
  emit('close', false)
}

function removeAccess(index: number) {
  selectedRole.value.accesses.splice(index, 1)
}

const roleLabels: Record<string, string> = {
  admin: 'Administrateur',
  student: 'Étudiant',
  teacher: 'Enseignant',
  alumni: 'Alumni',
  'head teacher': 'Responsable pédagogique',
  director: 'Directeur',
  secretariat: 'Secrétariat'
};

const getRoleLabel = (role: string): string => {
  return roleLabels[role] || role;
};
</script>

<template>
  <ModalComponent
    :isOpen="isOpen"
    size="xxxxl"
    @close="closeModal"
  >
    <template #header>
      <div class="flex items-center gap-3">
        <Shield class="w-6 h-6"/>
        <h2 class="text-xl font-bold">Gestion des rôles et accès</h2>
      </div>
    </template>

    <div class="flex flex-col md:flex-row gap-8">

      <div class="flex-1 border border-gray-border rounded-xl p-6 bg-white overflow-y-auto max-h-[500px]">
        <label class="text-[12px] font-bold block mb-2 uppercase">Sélectionner un rôle</label>
        <div class="relative mb-8">
          <select
            v-model="selectedRoleName"
            class="w-full border border-gray-border rounded-xl p-3 focus:border-blue-primary appearance-none bg-white"
          >
            <option v-for="role in roles" :key="role.name" :value="role.name">
              {{ getRoleLabel(role.name) }}
            </option>
          </select>
        </div>

        <div class="space-y-2 mb-8">
          <div class="flex justify-between text-[12px] uppercase text-gray-primary-text px-2 mb-2">
            <span>Accès autorisés</span>
            <span>Action</span>
          </div>
          <div v-for="(access, index) in selectedRole.accesses" :key="access"
               class="flex justify-between items-center px-3 py-2.5 rounded-xl border border-transparent hover:border-gray-border">
            <span class="text-sm">{{ access }}</span>
            <button @click="removeAccess(index)" class="w-7 h-7 rounded-full border border-gray-border flex items-center justify-center text-gray-primary-text hover:text-red-primary hover:bg-red-secondary">
              <Close class="w-4 h-4" />
            </button>
          </div>
        </div>

        <button class="bg-blue-secondary text-blue-primary px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-blue-primary hover:text-white transition-colors">
          <Add class="w-4 h-4"/>
          Ajouter un accès
        </button>
      </div>

      <div class="w-full md:w-80 flex flex-col border border-gray-border rounded-xl bg-white overflow-hidden max-h-[500px]">
        <div class="p-6 pb-4 bg-white border-b border-gray-border">
          <h3 class="font-bold flex items-center gap-2 text-sm uppercase">
            <span class="w-1.5 h-5 bg-blue-primary rounded-full"></span>
            Liste des rôles
          </h3>
        </div>
        <div class="flex-1 overflow-y-auto p-6">
          <div class="space-y-8">
            <div v-for="role in roles" :key="role.name">
              <p class="text-[12px] uppercase mb-1 font-bold"
                 :class="selectedRoleName === role.name ? 'text-blue-primary' : 'text-black'">
                {{ getRoleLabel(role.name) }}
              </p>
              <ul class="space-y-1.5 border-l-2 border-gray-border ml-1 pl-4">
                <li v-for="access in role.accesses" :key="access" class="text-[11px] text-gray-primary-text">
                  • {{ access }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex justify-center w-full">
        <button
          @click="closeModal"
          class="bg-blue-primary text-white px-16 py-3 rounded-xl hover:bg-blue-700 transition-shadow shadow-lg shadow-blue-200"
        >
          Mise à jour du rôle
        </button>
      </div>
    </template>
  </ModalComponent>
</template>
