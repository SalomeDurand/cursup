<script setup lang="ts">
import { ref, computed } from 'vue';
import Add from '~icons/material-symbols/add'
import Close from '~icons/material-symbols/close'
import KeyboardArrowDown from '~icons/material-symbols/keyboard-arrow-down'

const roles = ref([
  { name: "Administrateur", accesses: ["Paramètres globaux", "Accès au données", "Gestion des utilisateurs"] },
  { name: "Étudiant", accesses: ["Accès profil étudiant", "Accès au note", "Accès au parcours", "Campagnes"] },
  { name: "Responsable pédagogique", accesses: ["Vue ensemble étudiants", "Gestion des campagnes"] },
  { name: "Secrétariat pédagogique", accesses: ["Import/export Apogée", "Import/export entreprise", "Mise à jour dossiers"] },
  { name: "Responsable parcours", accesses: ["Vue ensemble étudiants", "Gestion des campagnes"] },
  { name: "Professeur", accesses: ["Vue ensemble étudiants", "Gestion des campagnes"] },
]);

const selectedRoleName = ref(roles.value[1].name);

const selectedRole = computed(() => {
  return roles.value.find(r => r.name === selectedRoleName.value) || roles.value[0];
});

const emit = defineEmits(['fermeture-popup']);

function closeModal() {
  emit('fermeture-popup', false);
}

function removeAccess(index: number) {
  selectedRole.value.accesses.splice(index, 1);
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-4">
    <div class="relative bg-white w-full max-w-5xl rounded-xl p-6 md:p-8 flex flex-col md:flex-row gap-8 max-h-[700px]">
      <div class="flex-1 border border-gray-border rounded-xl p-6 bg-white overflow-y-auto">
        <h2 class="text-xl font-bold mb-6">Gestion des rôles et accès</h2>
        <label class="text-[12px] font-bold block mb-2 uppercase">Sélectionner un rôle</label>
        <div class="relative mb-8">
          <select
            v-model="selectedRoleName"
            class="w-full border border-gray-border rounded-xl p-3 focus:border-blue-primary"
          >
            <option v-for="role in roles" :key="role.name" :value="role.name">
              {{ role.name }}
            </option>
          <KeyboardArrowDown/>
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
        <button class="bg-blue-secondary text-blue-primary px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-blue-primary hover:text-white">
          <Add/>
          Ajouter un accès
        </button>
        <div class="mt-10 flex justify-center">
          <button @click="closeModal" class="bg-blue-primary text-white px-14 py-3.5 rounded-xl hover:bg-blue-700">
            Mise à jour du rôle
          </button>
        </div>
      </div>
      <div class="w-full md:w-80 flex flex-col border border-gray-border rounded-xl bg-white overflow-hidden">
        <div class="p-6 pb-4 bg-white">
          <h3 class="font-bold flex items-center gap-2 text-sm uppercase">
            <span class="w-1.5 h-5 bg-blue-primary rounded-full"></span>
            Liste des rôles
          </h3>
        </div>
        <div class="flex-1 overflow-y-auto p-6">
          <div class="space-y-8">
            <div v-for="role in roles" :key="role.name">
              <p class="text-[12px] uppercase mb-1" :class="selectedRoleName === role.name ? 'text-blue-primary' : 'text-black'">
                {{ role.name }}
              </p>
              <ul class="space-y-1.5 border-l-2 border-gray-border ml-1 pl-4">
                <li v-for="access in role.accesses" :key="access" class="text-[12px] flex items-center gap-2">
                  <span class="w-1 h-1 rounded-full"></span>
                  {{ access }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>
