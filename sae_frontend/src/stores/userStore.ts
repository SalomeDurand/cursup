import { defineStore } from 'pinia'
import { ref } from 'vue'
import { jwtDecode } from 'jwt-decode'

interface TokenPayload {
  email?: string;
  id?: number;
  roles?: string[];
}

export const useUserStore = defineStore('user', () => {
  const role = ref<string | null>(null)
  const id = ref<number | null>(null)
  const email = ref<string | null>(null)

  function login(token: string) {
    try {
      localStorage.setItem('token', token)

      const decoded = jwtDecode<TokenPayload>(token)

      email.value = decoded.email ?? null

      if (Array.isArray(decoded.roles) && decoded.roles.length > 0) {
        role.value = decoded.roles[0]
      } else {
        role.value = null
      }

      id.value = decoded.id ?? null

    } catch (error) {
      console.error("Erreur de décodage du token", error)
      logout()
    }
  }

  const savedToken = localStorage.getItem('token')
  if (savedToken) {
    login(savedToken)
  }

  function setUser(r: string | null, userId: number | null) {
    role.value = r
    id.value = userId
  }

  function logout() {
    role.value = null
    id.value = null
    email.value = null
    localStorage.removeItem('token')
  }

  return { role, id, email, setUser, logout, login }
})
