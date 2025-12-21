import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const role = ref<'admin' | 'student'>('student')
  const id = ref<number | null>(null)

  function setUser(r: 'admin' | 'student', userId: number) {
    role.value = r
    id.value = userId
  }

  return { role, id, setUser }
})
