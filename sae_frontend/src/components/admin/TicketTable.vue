<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  data: Array,
  headers: Array
});

// État local dérivé des props (pour que le composant puisse gérer l'ouverture/fermeture)
const localData = ref([]);

// Initialisation des données locales à partir des props
const initializeData = (data) => {
  // Map les données reçues pour ajouter l'état `detailVisible`
  localData.value = data.map(item => ({
    ...item,
    // Nous devons ajouter l'état ici, car il est géré par l'enfant
    detailVisible: item.detailVisible || false
  }));
};

// Surveille la prop 'data' pour mettre à jour l'état local si elle change (hérité)
watch(() => props.data, (newData) => {
  initializeData(newData);
}, { immediate: true });

// --- Fonctions de Logique (identiques à l'exemple précédent) ---

const getStatusIconClass = (status) => {
  // ... (mêmes classes)
  switch (status) {
    case 'Résolu':
      return 'bg-green-500 rounded-full flex items-center justify-center text-white p-0.5';
    case 'Avertissement':
      return 'bg-yellow-500 rounded-lg flex items-center justify-center text-white';
    case 'En cours':
    case 'Critique':
      return 'text-blue-500 loading-icon';
    default:
      return '';
  }
};

const toggleDetails = (id) => {
  const item = localData.value.find(i => i.id === id);
  if (item) {
    item.detailVisible = !item.detailVisible;
  }
};
</script>
<template>
  <div class="overflow-x-auto bg-white rounded-xl shadow-2xl ring-1 ring-gray-100">
    <table class="min-w-full divide-y divide-gray-200">
      <thead class="bg-gray-50">
      <tr>
        <th v-for="header in headers" :key="header.key" scope="col"
            :class="[
                  'px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer transition duration-150 ease-in-out hover:bg-gray-100',
                  header.key === 'objet' ? 'min-w-[150px]' : ''
              ]">
          <div class="flex items-center" :class="{ 'justify-start': header.key !== 'action', 'justify-end': header.key === 'action' }">
            {{ header.label }}
            <svg v-if="header.sortable" class="ml-1 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4"></path>
            </svg>
          </div>
        </th>
      </tr>
      </thead>

      <tbody class="bg-white divide-y divide-gray-100">
      <template v-for="(item, index) in localData" :key="item.id + '-' + index">
        <tr class="hover:bg-blue-50/50 transition duration-100">
          <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{{ item.id }}</td>
          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ item.objet }}</td>
          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ item.demandeur }}</td>

          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
            <div class="flex items-center">
              <div :class="getStatusIconClass(item.status)" class="w-5 h-5 mr-2">
                <svg v-if="item.status === 'Résolu'" class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                <svg v-else-if="item.status === 'Avertissement'" class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
              </div>
              <span v-if="item.status !== 'Résolu' && item.status !== 'Avertissement'"></span>
              {{ item.status }}
            </div>
          </td>

          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ item.priorite }}</td>
          <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{{ item.assigne }}</td>

          <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-right">
            <div class="flex items-center justify-end space-x-2">
              <button title="Valider" class="text-green-600 hover:text-green-900 p-1 rounded-full hover:bg-gray-100 transition duration-150">...</button>
              <button title="Réglages" class="text-blue-500 hover:text-blue-700 p-1 rounded-full hover:bg-gray-100 transition duration-150">...</button>
              <button title="Éditer" class="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition duration-150">...</button>
              <button title="Détails" @click="toggleDetails(item.id)" class="text-orange-500 hover:text-orange-700 p-1 rounded-full hover:bg-gray-100 transition-transform duration-200"
                      :class="{ 'rotate-90': item.detailVisible }">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
              </button>
            </div>
          </td>
        </tr>

        <tr v-if="item.detailVisible" class="bg-gray-50 border-b border-gray-200">
          <td :colspan="headers.length" class="px-6 py-3">
            <div class="space-y-1 text-sm text-gray-700 pl-4 border-l-4 border-blue-400">
              <p v-if="item.description">
                <span class="font-semibold text-gray-600">Description:</span> {{ item.description }}
              </p>
              <p v-if="item.groupeMatiere">
                <span class="font-semibold text-gray-600">Groupe/matière:</span> {{ item.groupeMatiere }}
              </p>
            </div>
          </td>
        </tr>
      </template>
      </tbody>
    </table>
  </div>
</template>



