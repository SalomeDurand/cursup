<script setup lang="ts">
/**
 * Multi-mode authentication form (login, password change, email change).
 */
defineOptions({
  name: 'LoginForm',
})
import { ref } from 'vue'
import axios from 'axios'
import Visibility from '~icons/material-symbols/visibility'
import VisibilityOff from '~icons/material-symbols/visibility-off'
import GitLab from '~icons/material-icon-theme/gitlab'
import { useToast, POSITION } from 'vue-toastification'
import { useSurveyStore } from '@/stores/surveyStore.ts'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/userStore.ts'

interface Props {
  /**
   * Defines the form's display mode.
   * @values login, changePassword, changeEmail
   */
  mode?: 'login' | 'changePassword' | 'changeEmail'
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'login',
})

const email = ref('')
const confirmEmail = ref('')
const password = ref('')
const confirmPassword = ref('')
const isPasswordVisible = ref(false)
const isConfirmPasswordVisible = ref(false)
const errorMessage = ref('')

const userStore = useUserStore()
const surveyStore = useSurveyStore()
const toast = useToast()
const router = useRouter()

const togglePasswordVisibility = () => {
  isPasswordVisible.value = !isPasswordVisible.value
}

const toggleConfirmPasswordVisibility = () => {
  isConfirmPasswordVisible.value = !isConfirmPasswordVisible.value
}

const handleLogin = async () => {
  try {
    const formData = new FormData()
    formData.append('username', email.value)
    formData.append('password', password.value)

    const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/login`, formData)
    userStore.login(response.data.access_token)

    if (userStore.roles.includes('student')) {
      const reminders = surveyStore.getPendingSurveyReminders(userStore.id ?? -1)
      if (reminders.length > 0) {
        const firstReminder = reminders[0]
        toast.warning(
          `Rappel : ${firstReminder.reminder} Répondez au questionnaire « ${firstReminder.survey.title} ».`,
          {
            timeout: 8000,
            position: POSITION.TOP_RIGHT,
          }
        )
      }
    }

    if (userStore.roles.includes('admin')) {
      router.push('/admin/dashboard')
    } else if (userStore.roles.includes('student')) {
      router.push('/student/dashboard')
    } else if (userStore.roles.includes('director')) {
      router.push('/director/dashboard')
    } else if (userStore.roles.includes('secretariat')) {
      router.push('/secretariat/dashboard')
    } else if (userStore.roles.includes('teacher')) {
      router.push('/teacher/students')
    } else if (userStore.roles.includes('alumni')) {
      router.push('/alumni/dashboard')
    } else if (userStore.roles.includes('headteacher')) {
      router.push('/headteacher/dashboard')
    } else {
      router.push('/404')
    }
  } catch (error) {
    errorMessage.value = 'Identifiants invalides ou erreur serveur.'
    console.error(error)
  }
}

const handleChangePassword = async () => {}

const handleChangeEmail = async () => {}

const handleSubmit = () => {
  if (props.mode === 'changePassword') {
    handleChangePassword()
  } else if (props.mode === 'changeEmail') {
    handleChangeEmail()
  } else {
    handleLogin()
  }
}

const gitlabCas = () => {
  window.location.href = `${import.meta.env.VITE_API_URL}/gitlab/`
}
</script>

<template>
  <!-- @slot login - Content injected before the form -->
  <slot name="login" />
  <div class="relative min-h-screen flex items-center justify-center bg-gray-light-bg">
    <img class="absolute top-4 left-4 w-64 h-64" src="../../assets/logo_black.png" alt="logo" />

    <div class="flex flex-col gap-4 w-[350px] p-6 rounded-lg shadow-md bg-white">
      <p v-if="errorMessage" class="text-red-primary text-sm text-center">{{ errorMessage }}</p>

      <template v-if="mode === 'login' || mode === 'changeEmail'">
        <label>{{ mode === 'changeEmail' ? 'Nouvelle adresse e-mail' : 'E-mail' }}</label>
        <input
          v-model="email"
          type="email"
          class="w-full bg-transparent border border-gray-light-bg rounded-md px-3 py-2 transition duration-300 focus:outline-none focus:border-gray-primary-text hover:border-gray-primary-text shadow-sm"
        />
      </template>

      <template v-if="mode === 'changeEmail'">
        <label>Confirmer l'adresse e-mail</label>
        <input
          v-model="confirmEmail"
          type="email"
          class="w-full bg-transparent border border-gray-light-bg rounded-md px-3 py-2 transition duration-300 focus:outline-none focus:border-gray-primary-text hover:border-gray-primary-text shadow-sm"
        />
      </template>

      <template v-if="mode === 'login' || mode === 'changePassword'">
        <label>{{ mode === 'changePassword' ? 'Nouveau mot de passe' : 'Mot de passe' }}</label>
        <div class="relative">
          <input
            v-model="password"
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
      <!-- @slot change_password - Content injected into the change password block  -->
      <slot name="change_password" />
      <template v-if="mode === 'changePassword'">
        <label>Confirmer le mot de passe</label>
        <div class="relative">
          <input
            v-model="confirmPassword"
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

      <router-link
        v-if="mode === 'login'"
        to="/changePassword"
        class="text-sm text-blue-primary mt-1 text-center cursor-pointer"
      >
        Mot de passe oublié
      </router-link>

      <button
        @click="handleSubmit"
        class="mt-2 bg-blue-secondary text-white py-2 rounded-md focus:bg-blue-primary hover:bg-blue-primary transition"
      >
        {{
          mode === 'changePassword'
            ? 'Changer le mot de passe'
            : mode === 'changeEmail'
              ? "Changer l'adresse e-mail"
              : 'Se connecter'
        }}
      </button>
      <!-- @slot gitlab - Content injected before the GitLab button  -->
      <slot name="gitlab" />
      <div class="flex items-center my-4">
        <div class="flex-grow border-t border-gray-200"></div>

        <span class="px-3 text-xs font-semibold uppercase tracking-widest text-gray-400"> ou </span>

        <div class="flex-grow border-t border-gray-200"></div>
      </div>
      <button
        type="button"
        @click="gitlabCas"
        class="mt-4 flex items-center justify-center gap-3 w-full bg-black hover:bg-gray-700 text-white py-2.5 rounded-md transition-all duration-200 shadow-sm font-medium"
      >
        <GitLab class="w-5 h-5" />
        <span>Continuer avec GitLab</span>
      </button>
    </div>
  </div>
</template>
