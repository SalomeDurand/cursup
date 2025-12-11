<script setup lang="ts"></script>

<template>
  <div class="relative min-h-screen flex items-center justify-center bg-white">
    <img class="absolute top-4 left-4 w-64 h-64" src="../../assets/logo_wite.png" /> <!-- change src with logo_black -->

    <div class="flex flex-col gap-4 w-[350px] p-6 rounded-lg shadow-md bg-white ">

      <label><slot name="first_label">E-mailTest</slot></label>
      <input class="w-full bg-transparent border border-gray-light-bg rounded-md px-3 py-2 transition duration-300 focus:outline-none focus:border-gray-primary-text hover:border-gray-primary-text shadow-sm"/>

      <label><slot name="second_label">Mot de passe</slot></label>
      <input class="w-full bg-transparent border border-gray-light-bg rounded-md px-3 py-2 transition duration-300 focus:outline-none focus:border-gray-primary-text hover:border-gray-primary-text shadow-sm"/>

      <label class="text-sm text-blue-primary mt-1 text-center cursor-pointer">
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