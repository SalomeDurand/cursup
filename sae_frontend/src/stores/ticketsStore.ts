import { defineStore } from 'pinia'
import { ref } from 'vue'
import { API_BASE_URL } from '@/services/apiService'

export interface Item {
  id: number | string;
  objet: string;
  demandeur: string;
  status: 'Résolu' | 'Avertissement' | 'En attente' | 'En cours';
  priorite: string;
  assigne: string;
  description?: string;
  groupeMatiere?: string;
  detailVisible?: boolean;
}

export const useTicketStore = defineStore('ticket', () => {
  const tickets = ref<Item[]>([])

  async function fetchTickets() {
    const res = await fetch(`${API_BASE_URL}/tickets`)
    if (!res.ok) throw new Error("Error API tickets")
    const data: Item[] = await res.json()
    tickets.value = data
  }

  async function addTicket(ticket: Omit<Item, 'id'>) {
    const res = await fetch(`${API_BASE_URL}/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ticket)
    })
    if (!res.ok) throw new Error("Error adding ticket")
    const newTicket: Item = await res.json()
    tickets.value.push(newTicket)
  }

  async function deleteTicket(id: number) {
    const res = await fetch(`${API_BASE_URL}/tickets/${id}`, {
      method: 'DELETE'
    })
    if (!res.ok) throw new Error("Error deleting ticket")
    tickets.value = tickets.value.filter(t => t.id !== id)
  }

  return { tickets, fetchTickets, addTicket, deleteTicket }
})
