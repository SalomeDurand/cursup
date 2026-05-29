<script setup lang="ts">
/**
 * User settings page displaying personal information, a support ticket form,
 * and a link to the legal notices modal.
 */
defineOptions({
  name: 'SettingsView',
})
import { ref, computed } from 'vue'
import DropDown from './dropDown.vue'
import Visibility from '~icons/material-symbols/visibility'
import VisibilityOff from '~icons/material-symbols/visibility-off'
import { type Item, useTicketStore } from '@/stores/ticketsStore'
import { useToast } from 'vue-toastification'
import LegalNoticeModal from '@/components/LegalNoticeModal.vue'
import { useUserStore } from '@/stores/userStore'

const ticketStore = useTicketStore()
const toast = useToast()
const userStore = useUserStore()

const isEmailVisible = ref(false)

const maskedEmail = computed(() => {
  const email = userStore.email ?? ''
  const [local = '', domain = ''] = email.split('@')

  if (!local || !domain) return ''

  const maskedLocal = local[0] + '*'.repeat(Math.max(0, local.length - 1))
  const maskedDomain = domain[0] + '*'.repeat(Math.max(0, domain.length - 1))
  return `${maskedLocal}@${maskedDomain}`
})

const displayedEmail = computed(() => {
  return isEmailVisible.value ? (userStore.email ?? '') : maskedEmail.value
})

const toggleEmailVisibility = () => {
  isEmailVisible.value = !isEmailVisible.value
}

const ticketForm = ref({
  nom: '',
  prenom: '',
  objet: '',
  demande: '',
})

const objetOptions = [{ label: 'Demande de modification' }, { label: 'Autre' }]
const errorMessage = ref('')

const submitTicket = async () => {
  errorMessage.value = ''

  if (
    !ticketForm.value.nom.trim() ||
    !ticketForm.value.prenom.trim() ||
    !ticketForm.value.objet.trim() ||
    !ticketForm.value.demande.trim()
  ) {
    errorMessage.value = 'Veuillez remplir tous les champs avant de soumettre le ticket'
    return
  }

  const newTicket: Omit<Item, 'id'> = {
    objet: ticketForm.value.objet,
    demandeur: `${ticketForm.value.nom} ${ticketForm.value.prenom}`,
    status: 'En attente',
    priorite: 'Normale',
    assigne: 'Non assigné',
    description: ticketForm.value.demande,
  }

  try {
    await ticketStore.addTicket(newTicket)
    toast.success(`Ticket "${ticketForm.value.objet}" envoyé.`)
    ticketForm.value = { nom: '', prenom: '', objet: '', demande: '' }
  } catch {
    toast.error("Erreur lors de l'envoi du ticket")
  }
}

const showAccessModal = ref(false)

const openLegalNoticeModal = () => {
  showAccessModal.value = true
}
</script>

<template>
  <div class="flex-1 overflow-auto bg-gray-light-bg p-6">
    <!-- @slot title - Page title, defaults to "Mes paramètres" -->
    <slot name="title">
      <h1 class="text-xl font-semibold mb-6">Mes paramètres</h1>
    </slot>

    <div class="flex flex-col custom-md:flex-row gap-6">
      <!-- @slot userInfo - Read-only user information card (name, birthdate, email, password) -->
      <slot name="userInfo">
        <div class="bg-white rounded-lg p-6 flex-1">
          <h2 class="text-base font-medium mb-4">Mes informations</h2>

          <div class="flex gap-4 mb-4">
            <div class="flex-1">
              <label class="text-sm text-gray-secondary-text">Nom</label>
              <input
                type="text"
                v-model="userStore.lastName"
                disabled
                class="w-full mt-1 px-3 py-2 bg-gray-light-bg rounded-md text-sm text-gray-secondary-text"
              />
            </div>
            <div class="flex-1">
              <label class="text-sm text-gray-secondary-text">Prénom</label>
              <input
                type="text"
                v-model="userStore.firstName"
                disabled
                class="w-full mt-1 px-3 py-2 bg-gray-light-bg rounded-md text-sm text-gray-secondary-text"
              />
            </div>
          </div>

          <div class="mb-4">
            <label class="text-sm text-gray-secondary-text">Date de naissance</label>
            <input
              type="text"
              v-model="userStore.birthDate"
              disabled
              class="w-full mt-1 px-3 py-2 bg-gray-light-bg rounded-md text-sm text-gray-secondary-text"
            />
          </div>

          <div class="mb-4">
            <label class="text-sm text-gray-secondary-text">E-mail</label>
            <div class="flex items-center gap-2">
              <input
                type="text"
                :value="displayedEmail"
                disabled
                class="flex-1 mt-1 px-3 py-2 bg-gray-light-bg rounded-md text-sm text-gray-secondary-text"
              />
              <component
                :is="isEmailVisible ? VisibilityOff : Visibility"
                class="w-5 h-5 text-gray-primary-text cursor-pointer"
                @click="toggleEmailVisibility"
              />
            </div>
            <a href="#" class="text-xs text-blue-primary hover:underline"
              >Modifier votre e-mail ↗</a
            >
          </div>

          <div class="mb-4">
            <label class="text-sm text-gray-secondary-text">Mot de passe</label>
            <input
              type="password"
              :value="'****************'"
              disabled
              class="w-full mt-1 px-3 py-2 bg-gray-light-bg rounded-md text-sm text-gray-secondary-text"
            />
            <a href="#" class="text-xs text-blue-primary hover:underline"
              >Modifier votre mot de passe ↗</a
            >
          </div>
        </div>
      </slot>

      <!-- @slot ticketForm - Support ticket submission form -->
      <slot name="ticketForm">
        <div class="bg-white rounded-lg p-6 flex-1">
          <h2 class="text-base font-medium mb-4">Demande de ticket</h2>

          <div class="flex gap-4 mb-4">
            <div class="flex-1">
              <label class="text-sm text-gray-secondary-text">Nom</label>
              <input
                type="text"
                v-model="ticketForm.nom"
                class="w-full mt-1 px-3 py-2 border border-gray-border rounded-md text-sm"
              />
            </div>
            <div class="flex-1">
              <label class="text-sm text-gray-secondary-text">Prénom</label>
              <input
                type="text"
                v-model="ticketForm.prenom"
                class="w-full mt-1 px-3 py-2 border border-gray-border rounded-md text-sm"
              />
            </div>
          </div>

          <div class="mb-4">
            <label class="text-sm text-gray-secondary-text">Objet</label>
            <div class="mt-1">
              <DropDown
                :options="objetOptions"
                placeholder="Sélectionner un objet"
                @select="(value) => (ticketForm.objet = value.label)"
              />
            </div>
          </div>

          <div class="mb-4">
            <label class="text-sm text-gray-secondary-text">Demande</label>
            <textarea
              v-model="ticketForm.demande"
              rows="4"
              class="w-full mt-1 px-3 py-2 border border-gray-border rounded-md text-sm resize-none"
            ></textarea>
          </div>

          <button
            @click="submitTicket"
            class="px-4 py-2 bg-blue-primary text-white rounded-md text-sm hover:bg-blue-dark transition-colors"
          >
            Envoyer
          </button>

          <p v-if="errorMessage" class="text-red-600 text-sm mt-2">{{ errorMessage }}</p>
        </div>
      </slot>
    </div>

    <!-- @slot footer - Footer area, defaults to the legal notices link -->
    <slot name="footer">
      <a
        href="#"
        @click.prevent="openLegalNoticeModal"
        class="inline-block mt-6 text-sm text-blue-primary hover:underline"
      >
        Voir les mentions légales de l'application ↗
      </a>
    </slot>

    <LegalNoticeModal v-if="showAccessModal" @close="showAccessModal = false" />
  </div>
</template>
