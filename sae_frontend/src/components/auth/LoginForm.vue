<script setup lang="ts">
import { ref } from 'vue'
import axios from 'axios'
import Visibility from '~icons/material-symbols/visibility'
import VisibilityOff from '~icons/material-symbols/visibility-off'
import { useRouter } from "vue-router"
import { useUserStore } from "@/stores/userStore.ts"

const props = defineProps({
  mode: {
    type: String as () => 'login' | 'changePassword' | 'changeEmail',
    default: 'login'
  }
})

const email = ref('')
const confirmEmail = ref('')
const password = ref('')
const confirmPassword = ref('')
const isPasswordVisible = ref(false)
const isConfirmPasswordVisible = ref(false)
const errorMessage = ref('')

const userStore = useUserStore()
const router = useRouter()

const togglePasswordVisibility = () => {
  isPasswordVisible.value = !isPasswordVisible.value
}

const toggleConfirmPasswordVisibility = () => {
  isConfirmPasswordVisible.value = !isConfirmPasswordVisible.value
}

const handleLogin = async () => {
  const formData = new FormData()
  formData.append("username", email.value)
  formData.append("password", password.value)

  try {
    const response = await axios.post("https://localhost:8000/api/auth/login", formData, { withCredentials: true })
  } catch(e) {
    console.log(e)
  }

  try {
    const response = await axios.post("https://api.clem0213.com/api/auth/login", formData, { withCredentials: true })
  } catch(e) {
    console.log(e)
  }
  
  userStore.login(response.data.access_token)

  const roles = userStore.roles

  if (roles.includes("director")) {
    router.push('/director/dashboard')
  } else if (roles.includes("headteacher")) {
    router.push('/headteacher/dashboard')
  } else if (roles.includes("teacher")) {
    router.push('/teacher/students')
  } else if (roles.includes("secretariat")) {
    router.push('/secretariat/dashboard')
  } else if (roles.includes("student")) {
    router.push('/student/dashboard')
  } else if (roles.includes("alumni")) {
    router.push('/alumni/dashboard')
  } else if (roles.includes("admin")) {
    router.push('/admin/dashboard')
  } else {
    router.push('/404')
  }
}

const handleChangePassword = async () => {
  console.log("change password")
}

const handleChangeEmail = async () => {
  console.log("change email")
}

const handleSubmit = () => {
  if (props.mode === 'changePassword') {
    handleChangePassword()
  } else if (props.mode === 'changeEmail') {
    handleChangeEmail()
  } else {
    handleLogin()
  }
}
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-gray-light-bg p-4 gap-6">
    <img class="w-40 h-40" src="../../assets/logo_black.png" alt="logo"/>

    <div class="flex flex-col gap-4 w-full max-w-[350px] p-6 rounded-lg shadow-md bg-white">
      <p v-if="errorMessage" class="text-red-primary text-sm text-center">{{ errorMessage }}</p>

      <template v-if="mode === 'login' || mode === 'changeEmail'">
        <label>{{ mode === 'changeEmail' ? 'Nouvelle adresse e-mail' : 'E-mail' }}</label>
        <input v-model="email" type="email" class="w-full bg-transparent border border-gray-light-bg rounded-md px-3 py-2 transition duration-300 focus:outline-none focus:border-gray-primary-text hover:border-gray-primary-text shadow-sm"/>
      </template>

      <template v-if="mode === 'changeEmail'">
        <label>Confirmer l'adresse e-mail</label>
        <input v-model="confirmEmail" type="email" class="w-full bg-transparent border border-gray-light-bg rounded-md px-3 py-2 transition duration-300 focus:outline-none focus:border-gray-primary-text hover:border-gray-primary-text shadow-sm"/>
      </template>

      <template v-if="mode === 'login' || mode === 'changePassword'">
        <label>{{ mode === 'changePassword' ? 'Nouveau mot de passe' : 'Mot de passe' }}</label>
        <div class="relative">
          <input v-model="password"
            :type="isPasswordVisible ? 'text' : 'password'"
            class="w-full bg-transparent border border-gray-light-bg rounded-md px-3 py-2 pr-10 transition duration-300 focus:outline-none focus:border-gray-primary-text hover:border-gray-primary-text shadow-sm"
          />
          <component
            :is="isPasswordVisible ? VisibilityOff : Visibility"
            class="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-primary-text cursor-pointer"
            @click="togglePasswordVisibility"
          />
        </div>
      </template>

      <template v-if="mode === 'changePassword'">
        <label>Confirmer le mot de passe</label>
        <div class="relative">
          <input v-model="confirmPassword"
            :type="isConfirmPasswordVisible ? 'text' : 'password'"
            class="w-full bg-transparent border border-gray-light-bg rounded-md px-3 py-2 pr-10 transition duration-300 focus:outline-none focus:border-gray-primary-text hover:border-gray-primary-text shadow-sm"
          />
          <component
            :is="isConfirmPasswordVisible ? VisibilityOff : Visibility"
            class="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-primary-text cursor-pointer"
            @click="toggleConfirmPasswordVisibility"
          />
        </div>
      </template>

      <router-link v-if="mode === 'login'" to="/changePassword" class="text-sm text-blue-primary mt-1 text-center cursor-pointer">
        Mot de passe oublié
      </router-link>

      <button @click="handleSubmit" class="mt-2 bg-blue-secondary text-white py-2 rounded-md focus:bg-blue-primary hover:bg-blue-primary transition">
        {{ mode === 'changePassword' ? 'Changer le mot de passe' : mode === 'changeEmail' ? 'Changer l\'adresse e-mail' : 'Se connecter' }}
      </button>
    </div>
  </div>
</template>
