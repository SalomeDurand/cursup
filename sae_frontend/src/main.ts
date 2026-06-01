import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { router } from './router'
import './assets/base.css'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import App from './App.vue'
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'
import { useSurveyStore } from './stores/surveyStore.ts'
import { useUserStore } from './stores/userStore.ts'

const app = createApp(App)

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)
app.use(pinia)

const surveyStore = useSurveyStore()
surveyStore.ensureSeededSurvey()

const userStore = useUserStore()
const urlParams = new URLSearchParams(window.location.search)
const token = urlParams.get('token')

if (token) {
  userStore.login(token)
  const cleanUrl = window.location.origin + window.location.pathname
  window.history.replaceState({}, document.title, cleanUrl)
}

app.use(Toast, {
  position: 'top-right',
  timeout: 3000,
  closeOnClick: true,
  pauseOnHover: true,
})

app.use(router)

app.mount('#app')
