import { defineStore } from 'pinia'
import { ref } from 'vue'
import { jwtDecode } from 'jwt-decode'

interface TokenPayload {
  sub?: string
  id?: number
  roles?: string[]
}

export const useUserStore = defineStore('user', () => {
  const roles = ref<string[]>([])
  const id = ref<number | null>(null)

  const email = ref<string | null>(null)

  const firstName = ref<string | null>(null)
  const lastName = ref<string | null>(null)
  const birthDate = ref<string | null>(null)

  function login(token: string) {
    try {
      localStorage.setItem('token', token)

      const decoded = jwtDecode<TokenPayload>(token)

      email.value = decoded.sub ?? null
      roles.value = Array.isArray(decoded.roles)
        ? decoded.roles
        : []

      id.value = decoded.id ?? null

      fetchUserInfo()

    } catch (error) {
      console.error('Erreur de décodage du token', error)
      logout()
    }
  }

  async function fetchUserInfo() {
    try {
      const token = localStorage.getItem('token')

      if (!token) return

      const API_BASE_URL =
        import.meta.env.VITE_API_URL || 'https://localhost:8000'

      const response = await fetch(
        `${API_BASE_URL}/api/users/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      )

      if (!response.ok) return

      const data = await response.json()

      firstName.value = data.first_name ?? null
      lastName.value = data.last_name ?? null
      birthDate.value = data.birth_date ?? null
      email.value = data.email ?? email.value

    } catch (e) {
      console.error(e)
    }
  }

  function hasAnyRole(required: string[]): boolean {
    return required.some((r) => roles.value.includes(r))
  }

  const savedToken = localStorage.getItem('token')

  if (savedToken) {
    login(savedToken)
  }

  function logout() {
    roles.value = []
    id.value = null

    email.value = null
    firstName.value = null
    lastName.value = null
    birthDate.value = null

    localStorage.removeItem('token')
  }

  return {
    roles,
    id,

    email,
    firstName,
    lastName,
    birthDate,

    logout,
    login,
    hasAnyRole,
  }
})
