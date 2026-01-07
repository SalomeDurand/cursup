import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const role = ref<'headteacher' | 'student'>('student')
  const id = ref<number | null>(null)

  function setUser(r: 'headteacher' | 'student', userId: number) {
    role.value = r
    id.value = userId
  }

  return { role, id, setUser }
})
