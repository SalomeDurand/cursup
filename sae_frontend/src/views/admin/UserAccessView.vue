<script setup lang="ts">
import UserRoleTable from "@/components/admin/UserRoleTable.vue";
import {ref} from "vue";

const myData = [
  {
    name: 'John Doe',
    email: 'john.doe@univ.fr',
    roles:  ['teacher', 'admin'],
    status: 'Actif',
    lastAccess: '22/09/2025'
  },
  {
    name: 'Jean Mongo',
    email: 'jean.mongo@univ.fr',
    roles:  ['student', 'admin'],
    status: 'Inactif',
    lastAccess: '22/09/2025'
  },
  {
    name: 'Jean Mongo',
    email: 'jean.mongo@univ.fr',
    roles:  ['teacher', 'admin'],
    status: 'Inactif',
    lastAccess: '22/09/2025'
  },
  {
    name: 'Jean Mongo',
    email: 'jean.mongo@univ.fr',
    roles: ['teacher'],
    status: 'Inactif',
    lastAccess: '22/09/2025'
  },
  {
    name: 'Jean Mongo',
    email: 'jean.mongo@univ.fr',
    roles: ['teacher', 'admin'],
    status: 'Inactif',
    lastAccess: '22/09/2025'
  },
  {
    name: 'Jean Mongo',
    email: 'jean.mongo@univ.fr',
    roles:  ['teacher', 'admin'],
    status: 'Inactif',
    lastAccess: '22/09/2025'
  },
  {
    name: 'Jean Mongo',
    email: 'jean.mongo@univ.fr',
    roles:  ['teacher', 'admin'],
    status: 'Inactif',
    lastAccess: '22/09/2025'
  },
];

const chosenRole = ref("");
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

    <div class="w-full">
      <UserRoleTable :data="myData" :selected-role="chosenRole"/>
    </div>
  </div>
</template>
