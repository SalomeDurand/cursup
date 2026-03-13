<script setup lang="ts">
import { onMounted, ref } from 'vue'
import TicketTable from '@/components/admin/TicketTable.vue'
import Progress from '~icons/material-symbols/progress-activity'
import Tickets from '~icons/material-symbols/sticky-note-2-rounded'
import Check from '~icons/material-symbols/check-rounded'
import Warning from '~icons/material-symbols/warning'
import QuickInfoCard from '@/components/QuickInfoCard.vue'
import { useTicketStore } from '@/stores/ticketsStore.ts'
import { storeToRefs } from 'pinia'

const store = useTicketStore()
const { tickets } = storeToRefs(store)

onMounted(() => {
  store.fetchTickets()
})

const tableHeaders = ref([
  { key: 'id', label: 'ID', sortable: true },
  { key: 'objet', label: 'Objet', sortable: true },
  { key: 'demandeur', label: 'Demandeur', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'priorite', label: 'Priorité', sortable: true },
  { key: 'assigne', label: 'Assigné à', sortable: true },
])
</script>

<template>
  <div class="p-4 md:p-8 min-h-screen space-y-6">
    <div class="flex flex-wrap md:flex-nowrap gap-4">
      <QuickInfoCard
        class="flex-1"
        title="Nombre de tickets"
        data="28"
        :icon="Tickets"
        color="blue"
      />
      <QuickInfoCard
        class="flex-1"
        title="Tickets ouverts"
        data="98"
        :icon="Warning"
        color="yellow"
      />
      <QuickInfoCard
        class="flex-1"
        title="Tickets en cours"
        data="67"
        :icon="Progress"
        color="blue"
      />
      <QuickInfoCard
        class="flex-1"
        title="Résolu aujourd’hui"
        data="4000"
        :icon="Check"
        color="green"
      />
    </div>

    <h1 class="font-bold text-xl p-2">Liste des tickets</h1>

    <div class="w-full">
      <TicketTable :data="tickets" :headers="tableHeaders" />
    </div>
  </div>
</template>
