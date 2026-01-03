<script setup lang="ts">
import { ref } from 'vue'
import Visibility from '~icons/material-symbols/visibility'
import VisibilityOff from '~icons/material-symbols/visibility-off'

const isPasswordVisible = ref(false)

const togglePasswordVisibility = () => {
  isPasswordVisible.value = !isPasswordVisible.value
}
</script>

<template>
  <div class="relative min-h-screen flex items-center justify-center bg-gray-light-bg">
    <img class="absolute top-4 left-4 w-64 h-64" src="../../assets/logo_wite.png" /> <!-- change src with logo_black -->

    <div class="flex flex-col gap-4 w-[350px] p-6 rounded-lg shadow-md bg-white ">

      <label><slot name="first_label">E-mail</slot></label>
      <input class="w-full bg-transparent border border-gray-light-bg rounded-md px-3 py-2 transition duration-300 focus:outline-none focus:border-gray-primary-text hover:border-gray-primary-text shadow-sm"/>

      <label><slot name="second_label">Mot de passe</slot></label>
      <div class="relative">
        <input 
          :type="isPasswordVisible ? 'text' : 'password'"
          class="w-full bg-transparent border border-gray-light-bg rounded-md px-3 py-2 pr-10 transition duration-300 focus:outline-none focus:border-gray-primary-text hover:border-gray-primary-text shadow-sm"
        />
        <component 
          :is="isPasswordVisible ? VisibilityOff : Visibility" 
          class="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-primary-text cursor-pointer" 
          @click="togglePasswordVisibility"
        />
      </div>

      <label href="#" class="text-sm text-blue-primary mt-1 text-center cursor-pointer">
        <slot name="password_lost">Mot de passe oublié</slot>
      </label>

      <button class="mt-2 bg-blue-secondary text-white py-2 rounded-md focus:bg-blue-primary hover:bg-blue-primary transition">
        <slot name="button">Se connecter</slot>
      </button>

    </div>
  </div>
</template>
<!-- To call this View for login and can changer slot to turn into change passeword or email:
 <LoginForm> <template v-slot:first_label>E-mail</template> <template v-slot:second_label>Mot de passe</template><template v-slot:password_lost>Mot de passe oublié</template><template v-slot:button>Se connecter</template> </LoginForm> 
-->