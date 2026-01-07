import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { router } from './router'
import './assets/base.css'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import App from './App.vue'

createApp(App)
  .use(createPinia().use(piniaPluginPersistedstate))
  .use(router)
  .mount('#app')
