<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import Check from '~icons/material-symbols/check-rounded'
import Progress from '~icons/material-symbols/progress-activity'
import Delete from '~icons/material-symbols/scan-delete'
import Warning from '~icons/material-symbols/warning-rounded'
import Pending from '~icons/material-symbols/pending-actions-rounded'
import Sort from '~icons/material-symbols/unfold-more-rounded'
import ChevronRight from '~icons/material-symbols/chevron-right-rounded'
import ArrowUp from '~icons/material-symbols/keyboard-arrow-up-rounded'
import ArrowDown from '~icons/material-symbols/keyboard-arrow-down-rounded'
import type { Item } from '@/stores/ticketsStore.ts'
import axios from 'axios'
import { API_BASE_URL } from '@/services/apiService'

interface Header {
  key: string
  label: string
  sortable?: boolean
}

const props = defineProps<{
  data: Item[]
  headers: Header[]
}>()

const localData = ref<Item[]>([])
const sortKey = ref<string>('')
const sortOrder = ref<'asc' | 'desc'>('asc')

const STORAGE_KEY = 'tickets_data_storage'

const initializeData = (data: Item[]) => {
  const saved = localStorage.getItem(STORAGE_KEY)
  const parsedSaved: Item[] = saved ? JSON.parse(saved) : []
  localData.value = data.map((newItem) => {
    const currentItem = localData.value.find((l) => l.id === newItem.id)
    const savedItem = parsedSaved.find((s) => s.id === newItem.id)

    return {
      ...newItem,
      detailVisible: currentItem?.detailVisible ?? savedItem?.detailVisible ?? false,
    }
  })
}

watch(
  () => props.data,
  (newData) => {
    if (newData) {
      initializeData(newData)
    }
  },
  { immediate: true, deep: true },
)

watch(
  localData,
  (newVal) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newVal))
  },
  { deep: true },
)

const handleSort = (key: string) => {
  if (sortKey.value === key) {
    if (sortOrder.value === 'asc') {
      sortOrder.value = 'desc'
    } else {
      sortOrder.value = 'asc'
    }
  } else {
    sortKey.value = key
    sortOrder.value = 'asc'
  }
}

const sortedData = computed(() => {
  const result = [...localData.value]

  if (sortKey.value === '') {
    return result
  }

  result.sort((a, b) => {
    const valueA = a[sortKey.value as keyof Item]
    const valueB = b[sortKey.value as keyof Item]

    const valA = valueA as string | number
    const valB = valueB as string | number

    if (sortOrder.value === 'asc') {
      if (valA < valB) {
        return -1
      } else if (valA > valB) {
        return 1
      } else {
        return 0
      }
    } else if (valA < valB) {
      return 1
    } else if (valA > valB) {
      return -1
    } else {
      return 0
    }
  })

  return result
})

const pageSize = 10;
const currentPage = ref(1);

const totalPages = computed(() =>
  Math.max(1, Math.ceil(sortedData.value.length / pageSize))
);

const paginatedData = computed(() => {
  const startIndex = (currentPage.value - 1) * pageSize;
  return sortedData.value.slice(startIndex, startIndex + pageSize);
});

watch(totalPages, (value) => {
  if (currentPage.value > value) {
    currentPage.value = value;
  }
});

const getStatusConfig = (status: Item['status']) => {
  switch (status) {
    case 'Résolu':
      return { container: 'bg-green-50 text-green-primary', icon: Check, spin: false }
    case 'Avertissement':
      return { container: 'bg-orange-50 text-orange-primary', icon: Warning, spin: false }
    case 'En attente':
      return { container: 'bg-red-50 text-red-primary', icon: Pending, spin: false }
    case 'En cours':
    default:
      return { container: 'bg-blue-50 text-blue-primary', icon: Progress, spin: true }
  }
}

const toggleDetails = (id: number | string) => {
  const item = localData.value.find((i) => i.id === id)
  if (item) {
    item.detailVisible = !item.detailVisible
  }
}

const updateStatus = (id: number | string, newStatus: Item['status']) => {
  const item = localData.value.find((i) => i.id === id)
  if (item) {
    item.status = newStatus
  }
}

const deleteItem = async (id: number | string) => {
  if (confirm('Supprimer ce ticket ?')) {
    try {
      await axios.delete(`${API_BASE_URL}/tickets/${id}`, { withCredentials: true })
      localData.value = localData.value.filter((i) => i.id != id)
    } catch (error) {
      console.error('Erreur lors de la suppression du ticket :', error)
      alert('Une erreur est survenue lors de la suppression.')
    }
  }
}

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
  localData,
  toggleDetails,
})
</script>

<template>
  <div class="w-full border border-gray-border rounded-xl bg-white overflow-hidden">
    <table class="w-full text-left table-auto border-collapse" aria-label="Liste des tickets">
      <thead>
        <tr class="border-b border-gray-border">
          <th
            v-for="h in headers"
            :key="h.key"
            class="py-4 text-sm font-semibold uppercase whitespace-nowrap"
            :class="{ 'pl-6 pr-10 w-24': h.key === 'id', 'px-4': h.key !== 'id' }"
          >
            <div class="flex items-center gap-1">
              {{ h.label }}
              <template v-if="h.sortable">
                <div v-if="sortKey !== h.key" @click="handleSort(h.key)" class="cursor-pointer">
                  <Sort class="text-base" />
                </div>
                <div
                  v-else
                  @click="handleSort(h.key)"
                  class="flex flex-col -space-y-2 cursor-pointer"
                >
                  <ArrowUp
                    class="text-base"
                    :class="sortOrder === 'asc' ? 'text-blue-primary' : 'text-gray-primary-text'"
                  />
                  <ArrowDown
                    class="text-base"
                    :class="sortOrder === 'desc' ? 'text-blue-primary' : 'text-gray-primary-text'"
                  />
                </div>
              </template>
            </div>
          </th>
          <th class="px-2 py-4 text-sm font-semibold uppercase whitespace-nowrap">Action</th>
        </tr>
      </thead>

      <tbody class="divide-y divide-gray-border">
      <template v-for="item in paginatedData" :key="item.id">
        <tr class="cursor-pointer">
          <td class="pl-6 pr-10 py-4 font-medium text-sm whitespace-nowrap">
            #{{ item.id }}
          </td>
          <td class="px-4 py-4 min-w-[170px] max-w-[250px]">
            {{ item.objet }}
          </td>
          <td class="px-4 py-4 min-w-[150px] max-w-[250px]">
            {{ item.demandeur }}
          </td>
          <td class="px-4 py-4 whitespace-nowrap">
              <span
                :class="[
                  'inline-flex items-center gap-1.5 px-9 py-1 rounded-md text-sm font-medium',
                  getStatusConfig(item.status).container,
                ]"
              >
                <component
                  :is="getStatusConfig(item.status).icon"
                  :class="['text-lg', { 'animate-spin': getStatusConfig(item.status).spin }]"
                />
                {{ item.status }}
              </span>
            </td>
            <td class="px-4 py-4 whitespace-nowrap">{{ item.priorite }}</td>
            <td class="px-4 py-4 whitespace-nowrap">{{ item.assigne }}</td>
            <td class="px-6 py-4 text-right">
              <div class="flex items-center justify-end gap-1">
                <button
                  @click.stop="updateStatus(item.id, 'Résolu')"
                  type="button"
                  class="p-1.5"
                  :class="
                    item.status === 'Résolu'
                      ? 'text-green-primary'
                      : 'text-gray-primary-text hover:text-green-primary'
                  "
                >
                  <Check />
                </button>

                <button
                  @click.stop="updateStatus(item.id, 'En cours')"
                  type="button"
                  class="p-1.5"
                  :class="
                    item.status === 'En cours'
                      ? 'text-blue-primary animate-spin'
                      : 'text-gray-primary-text hover:text-blue-primary'
                  "
                >
                  <Progress />
                </button>

                <button
                  @click.stop="updateStatus(item.id, 'En attente')"
                  type="button"
                  class="p-1.5"
                  :class="
                    item.status === 'En attente'
                      ? 'text-red-primary'
                      : 'text-gray-primary-text hover:text-red-primary'
                  "
                >
                  <Pending />
                </button>

                <button
                  @click.stop="deleteItem(item.id)"
                  type="button"
                  class="p-1.5 text-gray-primary-text hover:text-red-primary"
                >
                  <Delete />
                </button>
                <button
                  @click.stop="toggleDetails(item.id)"
                  class="p-1.5 text-gray-primary-text hover:text-orange-primary"
                  :class="{ 'rotate-90 text-orange-primary': item.detailVisible }"
                >
                  <ChevronRight class="text-xl" />
                </button>
              </div>
            </td>
          </tr>

          <tr v-if="item.detailVisible" class="bg-gray-100">
            <td :colspan="headers.length + 1" class="px-6 py-6 border-l-4 border-gray-border">
              <div class="flex flex-col gap-2 pl-4">
                <p v-if="item.description" class="text-sm">
                  <span class="font-semibold">Description:</span>
                  {{ item.description }}
                </p>
                <p v-if="item.groupeMatiere" class="text-sm">
                  <span class="font-semibold">Matière:</span>
                  {{ item.groupeMatiere }}
                </p>
              </div>
            </td>
          </tr>
        </template>
      </tbody>
    </table>

    <div
      v-if="sortedData.length > pageSize"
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
  </div>
</template>
