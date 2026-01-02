<script setup lang="ts">
import ShieldIcon from '~icons/material-symbols/shield-lock-outline'
import SettingsIcon from '~icons/material-symbols/settings-accessibility'
import DatabaseIcon from '~icons/material-symbols/database'
import PasswordModal from "@/views/admin/modal/PasswordModal.vue";
import {ref} from "vue";

const showPasswordModal = ref(false);
</script>

<template>
  <div class="w-full p-8 flex flex-col gap-8">
    <div
      class="w-full p-6 bg-white rounded-xl border border-gray-border flex flex-col gap-5">
      <div class="flex items-center gap-2 mb-2">
        <ShieldIcon class="text-2xl text-gray-primary-text"/>
        <h2 class="font-bold text-xl">Sécurité</h2>
      </div>

      <div class="flex items-center justify-between w-full">
        <span>Durée d’inactivité avant déconnexion</span>
        <select
          class="border border-gray-border rounded-lg px-3 py-2 bg-white w-48">
          <option>15 minutes</option>
          <option>30 minutes</option>
        </select>
      </div>

      <div class="flex items-center justify-between w-full">
        <span>Durée de conservation des journaux</span>
        <select
          class="border border-gray-border rounded-lg px-3 py-2 bg-white w-48">
          <option>3 mois</option>
          <option>6 mois</option>
        </select>
      </div>

      <div class="flex items-center justify-between w-full">
        <span>Caractéristiques des mots de passe</span>

        <button
          @click="showPasswordModal = true"
          class="bg-blue-primary hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm w-48"
        >
          Modification
        </button>
      </div>

      <PasswordModal
        v-if="showPasswordModal"
        @fermeture-popup="showPasswordModal = false"
      />

      <div class="flex items-center justify-between w-full">
        <span>Durée de validité d’un mot de passe</span>
        <select
          class="border border-gray-border rounded-lg px-3 py-2 bg-white w-48">
          <option>6 mois</option>
          <option>1 an</option>
        </select>
      </div>
    </div>

    <div
      class="w-full p-6 bg-white rounded-xl shadow-sm border border-gray-border flex flex-col gap-5">
      <div class="flex items-center gap-2 mb-2">
          <SettingsIcon class="text-2xl text-gray-primary-text"/>
          <h2 class="font-bold text-xl ">Contrôle d'accès</h2>
      </div>

      <div class="flex items-center justify-between w-full">
        <span>Nombre d’essais avant blocage</span>
        <input type="text" value="5"
               class="border border-gray-border rounded-lg px-3 py-2 w-48 text-center">
      </div>

      <div class="flex items-center justify-between w-full">
        <span>Temps de blocage après trop d’échecs</span>
        <input type="text" value="15min"
               class="border border-gray-border rounded-lg px-3 py-2 w-48 text-center">
      </div>

      <div class="flex items-center justify-between w-full">
        <span>Déconnexion de toutes les sessions</span>
        <button class="bg-blue-primary hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm w-48">
          Déconnexion
        </button>
      </div>

      <div class="flex items-center justify-between w-full">
        <span>Verrouillage global pour maintenance</span>
        <button class=" bg-blue-primary hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm w-48">
          Activation
        </button>
      </div>
    </div>

    <div
      class="w-full p-6 bg-white rounded-xl shadow-sm border border-gray-border flex flex-col gap-5">

      <div class="flex items-center gap-2 mb-2">
        <DatabaseIcon class="text-2xl text-gray-primary-text"/>
        <h2 class="font-bold text-xl ">Gestion des données</h2>
      </div>

      <div class="flex flex-wrap gap-12">
        <div class="flex flex-col gap-2">
          <label>Conservation des données</label>
          <select
            class="border border-gray-border rounded-lg px-3 py-2 bg-white">
            <option>5 ans</option>
            <option>10 ans</option>
          </select>
        </div>
        <div class="flex flex-col gap-2">
          <label>Temps entre chaque backup</label>
          <select
            class="border border-gray-border rounded-lg px-3 py-2 bg-white">
            <option>3 jours</option>
            <option>7 jours</option>
          </select>
        </div>
      </div>
    </div>

  </div>
</template>
