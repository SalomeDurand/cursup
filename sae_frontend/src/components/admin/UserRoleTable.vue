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

const STORAGE_KEY = 'admin_users_storage';
const localData = ref<User[]>([]);

watch(localData, (newVal) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newVal));
}, { deep: true });

watch(() => props.data, (newData) => {
  const saved = localStorage.getItem(STORAGE_KEY);
  const currentLocal = saved ? JSON.parse(saved) : [];
  const updatedData = newData.map(parentUser => {
    const localVersion = currentLocal.find((u: User) => u.email === parentUser.email);
    return localVersion ? { ...parentUser, ...localVersion } : { ...parentUser };
  });

  localData.value = updatedData;
}, { immediate: true, deep: true });

const showRoleModal = ref(false);
const showAccessModal = ref(false);
const selectedUser = ref<User | null>(null);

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
    showRoleModal.value = false;
  }
};

const filteredData = computed(() => {
  let result = [...localData.value];
  if (props.selectedRole) {
    result = result.filter(user => user.roles.includes(props.selectedRole));
  }
  return result.sort((a, b) => a.name.localeCompare(b.name));
});

const pageSize = 5;
const currentPage = ref(1);

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredData.value.length / pageSize))
);

const paginatedData = computed(() => {
  const startIndex = (currentPage.value - 1) * pageSize;
  return filteredData.value.slice(startIndex, startIndex + pageSize);
});

watch(() => props.selectedRole, () => {
  currentPage.value = 1;
});

watch(totalPages, (value) => {
  if (currentPage.value > value) {
    currentPage.value = value;
  }
});

const deleteRow = (email: string) => {
  if (confirm(`Supprimer l'accès de l'utilisateur ${email} ?`)) {
    localData.value = localData.value.filter(u => u.email !== email);
  }
};

const goToPreviousPage = () => {
  if (currentPage.value > 1) {
    currentPage.value -= 1;
  }
};

const goToNextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value += 1;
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
    <table class="w-full text-left table-auto border-collapse"
           aria-label="Liste des utilisateurs avec leurs rôles">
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
      <tr v-for="user in paginatedData" :key="user.email">
        <td class="px-6 py-4">
          <div class="flex items-center gap-4">
            <div class="w-10 h-10 border rounded-full flex-shrink-0 flex items-center justify-center text-blue-primary font-bold">
              {{ user.name.charAt(0) }}
            </div>
            <div class="flex flex-col">
              <span class="font-semibold text-gray-primary-text">{{ user.name }}</span>
              <span class="text-sm text-gray-primary-text">{{ user.email }}</span>
            </div>
          </div>
        </td>
        <td class="px-6 py-4">
          <div class="flex items-center -space-x-2">
            <div v-for="(role, idx) in user.roles?.slice(0, 3)" :key="idx"
                 class="w-8 h-8 rounded-full border-2 border-white bg-white flex items-center justify-center text-[10px] font-bold text-gray-primary-text"
                 :title="getRoleLabel(role)">
              {{ getRoleLabel(role).substring(0, 2) }}
            </div>
            <div v-if="user.roles.length > 3"
                 class="w-8 h-8 rounded-full border-2 bg-black border-white  text-white flex items-center justify-center text-[10px] font-bold">
              +{{ user.roles.length - 3 }}
            </div>

            <button @click="openRoleModal(user)"
                    class="ml-4 w-8 h-8 rounded-full border border-dashed border-gray-border flex items-center justify-center text-gray-primary-text hover:bg-black hover:text-white transition-all">
              <span class="text-lg leading-none">+</span>
            </button>
          </div>
        </td>
        <td class="px-6 py-4">
            <span :class="['px-3 py-1 rounded-md text-sm font-medium inline-block', user.status === 'Actif' ? 'bg-green-secondary text-green-primary' : 'bg-orange-light text-orange-primary']">
              {{ user.status }}
            </span>
        </td>
        <td class="px-6 py-4 text-gray-primary-text text-sm italic">{{ user.lastAccess }}</td>
        <td class="px-6 py-4">
          <div class="flex items-center justify-end gap-2">
            <button @click="openRoleModal(user)" class="p-2 text-gray-primary-text hover:text-blue-primary rounded-full" title="Modifier les rôles">
              <Edit />
            </button>
            <button @click="deleteRow(user.email)" class="p-2 text-gray-primary-text hover:text-red-primary rounded-full" title="Supprimer l'utilisateur">
              <Delete/>
            </button>
          </div>
        </td>
      </tr>
      <tr v-if="filteredData.length === 0">
        <td colspan="5" class="px-6 py-10 text-center">
          Aucun utilisateur trouvé pour ce rôle.
        </td>
      </tr>
      </tbody>
    </table>

    <div
      v-if="filteredData.length > pageSize"
      class="flex items-center justify-center gap-3 py-4"
    >
      <button
        type="button"
        @click="goToPreviousPage"
        :disabled="currentPage === 1"
        :class="[
          'px-3 py-2 rounded border text-sm transition-colors',
          currentPage === 1
            ? 'border-gray-200 text-gray-400 cursor-not-allowed'
            : 'border-gray-300 text-gray-700 hover:bg-gray-50'
        ]"
      >
        Precedent
      </button>

      <span class="text-sm text-gray-600">
        Page {{ currentPage }} sur {{ totalPages }}
      </span>

      <button
        type="button"
        @click="goToNextPage"
        :disabled="currentPage === totalPages"
        :class="[
          'px-3 py-2 rounded border text-sm transition-colors',
          currentPage === totalPages
            ? 'border-gray-200 text-gray-400 cursor-not-allowed'
            : 'border-gray-300 text-gray-700 hover:bg-gray-50'
        ]"
      >
        Suivant
      </button>
    </div>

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
