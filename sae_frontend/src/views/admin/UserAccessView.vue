<script setup lang="ts">
import UserRoleTable from "@/components/admin/UserRoleTable.vue";
const myData = [
  { name: 'John Doe', email: 'john.doe@univ.fr', role: 'Administrateur', status: 'Actif', lastAccess: '22/09/2025' },
  { name: 'Jean Mongo', email: 'jean.mongo@univ.fr', role: 'Enseignant', status: 'Inactif', lastAccess: '22/09/2025' },
  { name: 'Jean Mongo', email: 'jean.mongo@univ.fr', role: 'Enseignant', status: 'Inactif', lastAccess: '22/09/2025' },
  { name: 'Jean Mongo', email: 'jean.mongo@univ.fr', role: 'Enseignant', status: 'Inactif', lastAccess: '22/09/2025' },
  { name: 'Jean Mongo', email: 'jean.mongo@univ.fr', role: 'Enseignant', status: 'Inactif', lastAccess: '22/09/2025' },
  { name: 'Jean Mongo', email: 'jean.mongo@univ.fr', role: 'Enseignant', status: 'Inactif', lastAccess: '22/09/2025' },
  { name: 'Jean Mongo', email: 'jean.mongo@univ.fr', role: 'Enseignant', status: 'Inactif', lastAccess: '22/09/2025' },
];
</script>

<template>
  <div class="flex items-center justify-between w-full p-8 bg-white">
    <h1 class="text-2xl font-bold text-gray-800">Accès</h1>

    <select class="border rounded p-2">
      <option value="admin">Administrateur</option>
      <option value="student">Etudiant</option>
      <option value="educational_manager">Responsable pédagogique</option>
      <option value="academic_secretariat">Secrétariat pédagogique</option>
      <option value="management">Direction</option>
    </select>
  </div>

  <div class="p-8 bg-gray-50 min-h-screen">
    <UserRoleTable :data="myData" />
  </div>
</template>
