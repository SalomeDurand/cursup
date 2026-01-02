<script setup lang="ts">
import {ref, watch} from 'vue';
import Edit from '~icons/material-symbols/edit-square'
import Delete from '~icons/material-symbols/delete-outline'
import AccessModal from "@/views/admin/modal/AccessModal.vue";
const showPasswordModal = ref(false);

const props = defineProps({
  data: {type: Array, required: true},
});

const headers = [
  {label: 'Utilisateur', key: 'user'},
  {label: 'Rôles', key: 'role'},
  {label: 'Status', key: 'status'},
  {label: 'Dernier accès', key: 'lastAccess'},
  {label: 'Actions', key: 'actions'}
];

const localData = ref([]);

const initializeData = (data) => {
  localData.value = data.map(item => ({
    ...item,
  }));
};

watch(() => props.data, (newData) => {
  initializeData(newData);
}, {immediate: true});

</script>

<template>
  <div class="w-full border border-gray-border">
    <table class="w-full text-left rounded-sm">
      <thead>
      <tr class="border-b border-gray-border bg-white">
        <th v-for="header in headers" :key="header.key"
            class="px-6 py-4 text-sm font-semibold uppercase">
          {{ header.label }}
        </th>
      </tr>
      </thead>

      <tbody class="divide-y divide-gray-border">
      <template v-for="(user, index) in localData" :key="index">
        <tr>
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
                @click="showPasswordModal = true"
                class="p-2 text-gray-primary-text hover:text-blue-primary rounded-full"
              >
                <Edit />
              </button>

              <AccessModal
                v-if="showPasswordModal"
                @fermeture-popup="showPasswordModal = false"
              />
              <button
                class="p-2 text-gray-primary-text hover:text-red-primary rounded-full">
                <Delete/>
              </button>
            </div>
          </td>
        </tr>
      </template>
      </tbody>
    </table>
  </div>
</template>
