<script setup lang="ts">
import UserRoleTable from "@/components/admin/UserRoleTable.vue";
import {ref} from "vue";

const myData = [
  {
    name: 'John Doe',
    email: 'john.doe@univ.fr',
    roles: ['teacher', 'admin'],
    status: 'Actif',
    lastAccess: '22/09/2025'
  },
  {
    name: 'Alice Martin',
    email: 'alice.martin@univ.fr',
    roles: ['student'],
    status: 'Actif',
    lastAccess: '15/02/2026'
  },
  {
    name: 'Robert Durand',
    email: 'r.durand@univ.fr',
    roles: ['teacher'],
    status: 'Inactif',
    lastAccess: '10/01/2025'
  },
  {
    name: 'Sophie Lefebvre',
    email: 's.lefebvre@univ.fr',
    roles: ['admin'],
    status: 'Actif',
    lastAccess: '26/02/2026'
  },
  {
    name: 'Marc Morel',
    email: 'marc.morel@univ.fr',
    roles: ['student', 'admin'],
    status: 'Actif',
    lastAccess: '05/12/2025'
  },
  {
    name: 'Léa Bernard',
    email: 'lea.bernard@univ.fr',
    roles: ['teacher', 'admin'],
    status: 'Actif',
    lastAccess: '20/02/2026'
  },
  {
    name: 'Thomas Petit',
    email: 't.petit@univ.fr',
    roles: ['student'],
    status: 'Inactif',
    lastAccess: '30/11/2024'
  }
];

const chosenRole = ref("");

defineExpose({chosenRole})
</script>

<template>
  <div class="p-6 flex flex-col gap-6 min-h-screen">

    <div class="flex items-center justify-between">
      <h1 class="text-xl font-bold ">Accès</h1>

      <select v-model="chosenRole" class="border border-gray-border rounded-lg px-3 py-1.5 text-sm outline-none bg-white shadow-sm">
        <option value="">Tous les rôles</option>
        <option value="admin">Administrateur</option>
        <option value="student">Etudiant</option>
        <option value="teacher">Professeur</option>
        <option value="educational_manager">Responsable pédagogique</option>
        <option value="academic_secretariat">Secrétariat pédagogique</option>
        <option value="management">Direction</option>
      </select>
    </div>

    <div class="w-full overflow-x-auto">
      <div class="min-w-[800px]">
        <UserRoleTable :data="myData" :selected-role="chosenRole"/>
      </div>
    </div>
  </div>
</template>
