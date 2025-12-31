import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const role = ref<'headteacher' | 'student'>('headteacher')
  const id = ref<number | null>(null)

  function setUser(r: 'headteacher' | 'student', userId: number) {
    role.value = r
    id.value = userId
  }

  return { role, id, setUser }
})
