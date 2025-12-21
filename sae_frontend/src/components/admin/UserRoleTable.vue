<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  data: { type: Array, required: true },
});

const headers = [
  { label: 'Utilisateur', key: 'user' },
  { label: 'Rôles', key: 'role' },
  { label: 'Status', key: 'status' },
  { label: 'Dernier accès', key: 'lastAccess' },
  { label: 'Actions', key: 'actions' }
];

const localData = ref([]);

const initializeData = (data) => {
  localData.value = data.map(item => ({
    ...item,
    detailVisible: item.detailVisible || false
  }));
};

watch(() => props.data, (newData) => {
  initializeData(newData);
}, { immediate: true });

</script>

<template>
  <div class="w-full shadow-sm  border-gray-100">
    <table class="w-full text-left">
      <thead>
      <tr class="border-b border-gray-100 bg-white">
        <th v-for="header in headers" :key="header.key"
            class="px-6 py-4 text-sm font-semibold text-gray-900 uppercase tracking-wider">
          {{ header.label }}
        </th>
      </tr>
      </thead>

      <tbody class="divide-y divide-gray-50">
      <template v-for="(user, index) in localData" :key="index">
        <tr class="hover:bg-gray-50/50 transition-colors group">
          <td class="px-6 py-4">
            <div class="flex items-center gap-4">
              <div class="w-10 h-10 bg-black rounded-full flex-shrink-0"></div>
              <div class="flex flex-col">
                <span class="font-semibold text-gray-900">{{ user.name }}</span>
                <span class="text-sm text-gray-500">{{ user.email }}</span>
              </div>
            </div>
          </td>

          <td class="px-6 py-4 text-gray-600 italic">
            {{ user.role }}
          </td>

          <td class="px-6 py-4">
              <span
                :class="[
                  'px-3 py-1 rounded-md text-sm font-medium inline-block',
                  user.status === 'Actif' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-orange-600'
                ]"
              >
                {{ user.status }}
              </span>
          </td>

          <td class="px-6 py-4 text-gray-500">
            {{ user.lastAccess }}
          </td>

          <td class="px-6 py-4">
            <div class="flex items-center justify-end gap-2">
              <button @click="toggleDetails(index)" class="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
              <button class="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-all">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </td>
        </tr>
      </template>
      </tbody>
    </table>
  </div>
</template>
