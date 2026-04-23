<script setup lang="ts">
import ShieldIcon from '~icons/material-symbols/shield-lock-outline'
import SettingsIcon from '~icons/material-symbols/settings-accessibility'
import DatabaseIcon from '~icons/material-symbols/database'
import { ref, watch, onMounted } from "vue";
import PasswordModal from "@/components/admin/PasswordModal.vue";

const showPasswordModal = ref(false);
const showToast = ref(false);
const toastMessage = ref("");

const defaultSettings = {
  inactivity: "15 minutes",
  logRetention: "3 mois",
  pwdValidity: "6 m",
  maxAttempts: "5",
  lockoutTime: "15min",
  dataRetention: "5 ans",
  backupInterval: "3 jours",
  isMaintenance: false
};

const form = ref({ ...defaultSettings });

onMounted(() => {
  const saved = localStorage.getItem('admin_settings');
  if (saved) {
    form.value = JSON.parse(saved);
  }
});

watch(form, (newVal) => {
  localStorage.setItem('admin_settings', JSON.stringify(newVal));
}, { deep: true });

const triggerToast = (msg: string) => {
  toastMessage.value = msg;
  showToast.value = true;
  setTimeout(() => showToast.value = false, 2500);
};

const handleLogoutAll = () => {
  if(confirm("Confirmer la déconnexion de toutes les sessions actives ?")) {
    triggerToast("Toutes les sessions ont été fermées.");
  }
};

const resetSettings = () => {
  if(confirm("Réinitialiser tous les paramètres ?")) {
    form.value = { ...defaultSettings };
    triggerToast("Paramètres réinitialisés");
  }
};

defineExpose({
  form,
  showPasswordModal,
  showToast,
  toastMessage,
  triggerToast,
  resetSettings,
  handleLogoutAll,
})
</script>

<template>
  <div class="w-full p-8 flex flex-col gap-8 relative bg-white min-h-screen">
    <Transition name="fade">
      <div v-if="showToast" class="fixed top-8 right-8 bg-gray-900 text-white px-6 py-3 rounded-lg shadow-2xl z-50 border border-gray-700 flex items-center gap-2">
        <div class="w-2 h-2 bg-green-primary rounded-full animate-pulse"></div>
        {{ toastMessage }}
      </div>
    </Transition>

    <div class="w-full p-6 bg-white rounded-xl border border-gray-border flex flex-col gap-5 shadow-sm">
      <div class="flex items-center justify-between mb-2">
        <div class="flex items-center gap-2">
          <ShieldIcon class="text-2xl text-gray-primary-text"/>
          <h2 class="font-bold text-xl">Sécurité</h2>
        </div>
        <button @click="resetSettings" class="text-xs text-gray-primary-text hover:text-red-primary transition-colors">
          Réinitialiser par défaut
        </button>
      </div>

      <div class="flex flex-col items-start justify-between w-full custom-md:flex-row custom-md:items-center gap-2">
        <span>Durée d’inactivité avant déconnexion</span>
        <select v-model="form.inactivity" class="border border-gray-border rounded-lg px-3 py-2 bg-white w-48 outline-none focus:border-blue-500">
          <option>15 minutes</option>
          <option>30 minutes</option>
          <option>1 heure</option>
        </select>
      </div>

      <div class="flex flex-col items-start justify-between w-full custom-md:flex-row custom-md:items-center gap-2">
        <span>Durée de conservation des journaux</span>
        <select v-model="form.logRetention" class="border border-gray-border rounded-lg px-3 py-2 bg-white w-48 outline-none focus:border-blue-500">
          <option>3 mois</option>
          <option>6 mois</option>
          <option>1 an</option>
        </select>
      </div>

      <div class="flex flex-col items-start justify-between w-full custom-md:flex-row custom-md:items-center gap-2">
        <span>Caractéristiques des mots de passe</span>
        <button @click="showPasswordModal = true" class="bg-blue-primary hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm w-48 transition-all active:scale-95">
          Modification
        </button>
        <PasswordModal v-if="showPasswordModal" @close="showPasswordModal = false" />
      </div>

      <div class="flex flex-col items-start justify-between w-full custom-md:flex-row custom-md:items-center gap-2">
        <span>Durée de validité d’un mot de passe</span>
        <select v-model="form.pwdValidity" class="border border-gray-border rounded-lg px-3 py-2 bg-white w-48 outline-none focus:border-blue-500">
          <option>6 mois</option>
          <option>1 an</option>
        </select>
      </div>
    </div>

    <div class="w-full p-6 bg-white rounded-xl shadow-sm border border-gray-border flex flex-col gap-5">
      <div class="flex items-center gap-2 mb-2">
        <SettingsIcon class="text-2xl text-gray-primary-text"/>
        <h2 class="font-bold text-xl ">Contrôle d'accès</h2>
      </div>

      <div class="flex flex-col items-start justify-between w-full custom-md:flex-row custom-md:items-center gap-2">
        <span>Nombre d’essais avant blocage</span>
        <input type="text" v-model="form.maxAttempts"
               class="border border-gray-border rounded-lg px-3 py-2 w-48 text-center focus:ring-2 focus:ring-blue-100 outline-none">
      </div>

      <div class="flex flex-col items-start justify-between w-full custom-md:flex-row custom-md:items-center gap-2">
        <span>Temps de blocage après trop d’échecs</span>
        <input type="text" v-model="form.lockoutTime"
               class="border border-gray-border rounded-lg px-3 py-2 w-48 text-center focus:ring-2 focus:ring-blue-100 outline-none">
      </div>

      <div class="flex flex-col items-start justify-between w-full custom-md:flex-row custom-md:items-center gap-2">
        <span>Déconnexion de toutes les sessions</span>
        <button @click="handleLogoutAll" class="bg-blue-primary hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm w-48 transition-all active:scale-95">
          Déconnexion
        </button>
      </div>

      <div class="flex flex-col items-start justify-between w-full custom-md:flex-row custom-md:items-center gap-2">
        <span>Verrouillage global pour maintenance</span>
        <button
          @click="form.isMaintenance = !form.isMaintenance"
          :class="form.isMaintenance ? 'bg-red-primary shadow-inner' : 'bg-blue-primary'"
          class="text-white px-6 py-2 rounded-lg text-sm w-48 transition-all duration-300"
        >
          {{ form.isMaintenance ? 'Désactiver' : 'Activation' }}
        </button>
      </div>
    </div>

    <div class="w-full p-6 bg-white rounded-xl shadow-sm border border-gray-border flex flex-col gap-5">
      <div class="flex items-center gap-2 mb-2">
        <DatabaseIcon class="text-2xl text-gray-primary-text"/>
        <h2 class="font-bold text-xl ">Gestion des données</h2>
      </div>

      <div class="flex flex-wrap gap-12">
        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium text-gray-primary-text">Conservation des données</label>
          <select v-model="form.dataRetention" class="border border-gray-border rounded-lg px-3 py-2 bg-white w-48 outline-none focus:border-blue-500">
            <option>5 ans</option>
            <option>10 ans</option>
          </select>
        </div>
        <div class="flex flex-col gap-2">
          <label class="text-sm font-medium text-gray-primary-text">Temps entre chaque backup</label>
          <select v-model="form.backupInterval" class="border border-gray-border rounded-lg px-3 py-2 bg-white w-48 outline-none focus:border-blue-500">
            <option>3 jours</option>
            <option>7 jours</option>
          </select>
        </div>
      </div>
    </div>
  </div>
</template>
