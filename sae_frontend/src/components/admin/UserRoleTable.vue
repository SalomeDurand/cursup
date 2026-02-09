<script setup lang="ts">
import {computed, ref, watch} from 'vue';
import Edit from '~icons/material-symbols/edit-square'
import Delete from '~icons/material-symbols/delete-outline'
import RoleRightModal from "@/components/admin/RoleRightModal.vue";
import AccessModal from "@/components/admin/AccessModal.vue";

interface User {
  name: string;
  email: string;
  roles: string[];
  status: string;
  lastAccess: string;
}

const props = defineProps<{
  data: User[],
  selectedRole: string
}>();

const headers = [
  {label: 'Utilisateur', key: 'user'},
  {label: 'Rôles', key: 'role'},
  {label: 'Status', key: 'status'},
  {label: 'Dernier accès', key: 'lastAccess'},
  {label: 'Actions', key: 'actions'}
];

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

const localData = ref<User[]>([]);
const showRoleModal = ref(false);
const showAccessModal = ref(false);
const selectedUser = ref<User | null>(null);

const initializeData = (data: User[]) => {
  localData.value = data.map(item => ({ ...item }));
};

const openRoleModal = (user: User) => {
  selectedUser.value = user;
  showRoleModal.value = true;
};

const openAccessModal = () => {
  selectedUser.value = null;
  showAccessModal.value = true;
};

const handleRolesUpdate = (newRoles: string[]) => {
  if (!selectedUser.value) return;
  const index = localData.value.findIndex(u => u.email === selectedUser.value?.email);
  if (index !== -1) {
    localData.value[index] = { ...localData.value[index], roles: [...newRoles] };
  }
};

watch(() => props.data, (newData) => {
  initializeData(newData);
}, {immediate: true});


const filteredData = computed(() => {
  let result = [...localData.value];
  if (props.selectedRole) {
    result = result.filter(user => user.roles.includes(props.selectedRole));
  }
  return result.sort((a, b) => a.name.localeCompare(b.name));
});

const deleteRow = (index : number) => {
  const userToDelete = filteredData.value[index];
  const realIndex = localData.value.findIndex(u => u.email === userToDelete.email);
  if (realIndex !== -1) {
    localData.value.splice(realIndex, 1);
  }
};

defineExpose({
  showAccessModal,
  localData,
  selectedUser
})
</script>

<template>
  <div class="flex flex-col border border-gray-border rounded-xl bg-white">
    <table class="w-full text-left table-auto border-collapse">
      <thead>
      <tr class="border-b border-gray-border">
        <th v-for="header in headers" :key="header.key" class="px-6 py-4 text-sm font-semibold uppercase">
          <div class="flex items-center justify-between">
            {{ header.label }}
            <button
              v-if="header.key === 'actions'"
              @click="openAccessModal"
              class="p-2 text-gray-primary-text hover:text-blue-primary rounded-full"
            >
              <Edit/>
            </button>
          </div>
        </th>
      </tr>
      </thead>

      <tbody class="divide-y divide-gray-border">
      <tr v-for="(user, index) in filteredData" :key="index">
        <td class="px-6 py-4">
          <div class="flex items-center gap-4">
            <div class="w-10 h-10 bg-black rounded-full flex-shrink-0"></div>
            <div class="flex flex-col">
              <span class="font-semibold">{{ user.name }}</span>
              <span class="text-sm text-gray-primary-text">{{ user.email }}</span>
            </div>
          </div>
        </td>
        <td class="px-6 py-4">
          <div class="flex items-center -space-x-2">
            <div v-for="(role, idx) in user.roles?.slice(0, 3)" :key="idx"
                 class="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-gray-primary-text uppercase shadow-sm"
                 :title="getRoleLabel(role)">

              {{ getRoleLabel(role).substring(0, 2) }}

            </div>
            <div v-if="user.roles.length > 3"
                 class="w-8 h-8 rounded-full border-2 border-white  text-white flex items-center justify-center text-[10px] font-bold">
              +{{ user.roles.length - 3 }}
            </div>

            <button @click="openRoleModal(user)"
                    class="ml-4 w-8 h-8 rounded-full border border-dashed border-gray-border flex items-center justify-center text-gray-primary-text hover:border-blue-500 hover:text-blue-secondary">
              <span class="text-lg leading-none">+</span>
            </button>
          </div>
        </td>
        <td class="px-6 py-4">
            <span :class="['px-3 py-1 rounded-md text-sm font-medium inline-block', user.status === 'Actif' ? 'bg-green-secondary text-green-primary' : 'bg-orange-light text-orange-primary']">
              {{ user.status }}
            </span>
        </td>
        <td class="px-6 py-4 text-gray-primary-text">{{ user.lastAccess }}</td>
        <td class="px-6 py-4">
          <div class="flex items-center justify-end gap-2">
            <button @click="openRoleModal(user)" class="p-2 text-gray-primary-text hover:text-blue-primary rounded-full">
              <Edit />
            </button>
            <button @click="deleteRow(index)" class="p-2 text-gray-primary-text hover:text-red-primary rounded-full">
              <Delete/>
            </button>
          </div>
        </td>
      </tr>
      <tr v-if="filteredData.length === 0">
        <td colspan="5" class="px-6 py-10 text-center text-gray-500 italic">
          Aucun utilisateur trouvé pour ce rôle.
        </td>
      </tr>
      </tbody>
    </table>

    <RoleRightModal
      v-if="showRoleModal"
      :user="selectedUser"
      @close="showRoleModal = false"
      @update="handleRolesUpdate"
    />

    <AccessModal
      v-if="showAccessModal"
      :user="selectedUser"
      @close="showAccessModal = false"
      @update="handleRolesUpdate"
    />
  </div>
</template>
