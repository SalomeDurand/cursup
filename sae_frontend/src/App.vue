<script setup lang="ts">
  import LoginForm from './components/auth/LoginForm.vue';  
</script>

<template>
  <LoginForm> <template v-slot:first_label>E-mail</template> <template v-slot:second_label>Mot de passe</template><template v-slot:password_lost>Mot de passe oublié</template><template v-slot:button>Se connecter</template> </LoginForm>
</template>