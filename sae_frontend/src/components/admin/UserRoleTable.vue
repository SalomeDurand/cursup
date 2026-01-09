<script setup lang="ts">
import { ref, watch } from 'vue';
import Edit from '~icons/material-symbols/edit-square'
import Delete from '~icons/material-symbols/delete-outline'
import AccessModal from "@/components/admin/AccessModal.vue";

interface User {
  name: string;
  email: string;
  role: string;
  status: string;
  lastAccess: string;
}

const props = defineProps<{
  data: User[]
}>();

const headers = [
  {label: 'Utilisateur', key: 'user'},
  {label: 'Rôles', key: 'role'},
  {label: 'Status', key: 'status'},
  {label: 'Dernier accès', key: 'lastAccess'},
  {label: 'Actions', key: 'actions'}
];

const localData = ref<User[]>([]);
const showAccessModal = ref(false);
const selectedUser = ref<User | null>(null);

const initializeData = (data: User[]) => {
  localData.value = data.map(item => ({
    ...item,
  }));
};

const openAccessModal = (user: User) => {
  selectedUser.value = user;
  showAccessModal.value = true;
};

watch(() => props.data, (newData) => {
  initializeData(newData);
}, {immediate: true});

defineExpose({
  localData,
  showAccessModal,
  selectedUser
});
</script>

<template>
  <div class="flex flex-col border border-gray-border rounded-xl bg-white">
    <table class="w-full text-left table-auto border-collapse">
      <thead>
      <tr class="border-b border-gray-border">
        <th v-for="header in headers" :key="header.key"
            class="px-6 py-4 text-sm font-semibold uppercase">
          {{ header.label }}
        </th>
      </tr>
      </thead>

      <tbody class="divide-y divide-gray-border">
      <tr v-for="(user, index) in localData" :key="index">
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
          {{ user.role }}
        </td>

        <td class="px-6 py-4">
          <span
            :class="[
              'px-3 py-1 rounded-md text-sm font-medium inline-block',
              user.status === 'Actif' ? 'bg-green-secondary text-green-primary' : 'bg-orange-light text-orange-primary'
            ]"
          >
            {{ user.status }}
          </span>
        </td>

        <td class="px-6 py-4 text-gray-primary-text">
          {{ user.lastAccess }}
        </td>

        <td class="px-6 py-4">
          <div class="flex items-center justify-end gap-2">
            <button
              @click="openAccessModal(user)"
              class="p-2 text-gray-primary-text hover:text-blue-primary rounded-full"
            >
              <Edit />
            </button>

            <button
              class="p-2 text-gray-primary-text hover:text-red-primary rounded-full">
              <Delete/>
            </button>
          </div>
        </td>
      </tr>
      </tbody>
    </table>

    <AccessModal
      v-if="showAccessModal"
      :user="selectedUser"
      @close="showAccessModal = false"
    />
  </div>
</template>
