<script setup lang="ts">
import { ref, computed } from 'vue'
import SearchIcon from '~icons/material-symbols/search'
import CloseIcon from '~icons/material-symbols/close'
import PersonIcon from '~icons/material-symbols/person'
import HistoryIcon from '~icons/material-symbols/history'
import Alerts from '~icons/material-symbols/warning-rounded'

type Student = {
  id: number
  name: string
  studentNumber: string
  group: string
  level: string
  average?: number
  inDifficulty?: boolean
}

const props = defineProps<{
  students: Student[]
}>()

const emit = defineEmits<{
  (e: 'select-student', studentId: number): void
}>()

const searchQuery = ref('')
const isSearchFocused = ref(false)

const recentStudents = ref<number[]>([0, 1, 2])

const filteredStudents = computed(() => {
  let results = props.students

  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase()
    results = results.filter(
      s =>
        s.name.toLowerCase().includes(query) ||
        s.studentNumber.toLowerCase().includes(query) ||
        s.group.toLowerCase().includes(query)
    )
  }

  return results.slice(0, 10)
})

const recentStudentsList = computed(() => {
  return recentStudents.value
    .map(id => props.students.find(s => s.id === id))
    .filter(Boolean) as Student[]
})

const showSuggestions = computed(() => {
  return isSearchFocused.value && (searchQuery.value.trim() || recentStudentsList.value.length > 0)
})

const selectStudent = (studentId: number) => {
  if (!recentStudents.value.includes(studentId)) {
    recentStudents.value.unshift(studentId)
    recentStudents.value = recentStudents.value.slice(0, 5)
  }

  emit('select-student', studentId)
  searchQuery.value = ''
  isSearchFocused.value = false
}

const clearSearch = () => {
  searchQuery.value = ''
}

const handleBlur = () => {
  window.setTimeout(() => {
    isSearchFocused.value = false
  }, 200)
}
</script>

<template>
  <div class="w-full flex justify-center pt-4">
    <div class="relative w-full max-w-2xl">
      <div class="relative flex items-center">
        <SearchIcon class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          v-model="searchQuery"
          @focus="isSearchFocused = true"
          @blur="handleBlur"
          type="text"
          placeholder="Rechercher un étudiant (nom, numéro, groupe...)"
          class="w-full pl-10 pr-10 py-3 border border-gray-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-primary focus:border-transparent transition-all"
        />
        <button
          v-if="searchQuery"
          @click="clearSearch"
          class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
        >
          <CloseIcon class="w-5 h-5" />
        </button>
      </div>

      <div
        v-if="showSuggestions"
        class="absolute z-50 w-full mt-2 bg-white rounded-lg shadow-lg border border-gray-200 max-h-96 overflow-y-auto"
      >
        <div v-if="!searchQuery && recentStudentsList.length > 0" class="p-2">
          <p class="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">
            <HistoryIcon class="inline w-4 h-4 mr-1" />
            Récemment consultés
          </p>
          <button
            v-for="student in recentStudentsList"
            :key="student.id"
            @click="selectStudent(student.id)"
            class="w-full px-3 py-2 hover:bg-gray-50 rounded-md flex items-center gap-3 transition-colors"
          >
            <PersonIcon class="w-5 h-5 text-gray-400 flex-shrink-0" />
            <div class="flex-1 text-left min-w-0">
              <p class="font-medium text-sm truncate">{{ student.name }}</p>
              <p class="text-xs text-gray-500">{{ student.group }} • {{ student.studentNumber }}</p>
            </div>
            <Alerts v-if="student.inDifficulty" class="w-5 h-5 text-red-primary flex-shrink-0" />
          </button>
        </div>

        <div v-else-if="searchQuery" class="p-2">
          <p class="px-3 py-2 text-xs font-semibold text-gray-500 uppercase">
            {{ filteredStudents.length }} résultat(s)
          </p>
          <button
            v-for="student in filteredStudents"
            :key="student.id"
            @click="selectStudent(student.id)"
            class="w-full px-3 py-2 hover:bg-gray-50 rounded-md flex items-center gap-3 transition-colors"
          >
            <PersonIcon class="w-5 h-5 text-gray-400 flex-shrink-0" />
            <div class="flex-1 text-left min-w-0">
              <p class="font-medium text-sm truncate">{{ student.name }}</p>
              <p class="text-xs text-gray-500">
                {{ student.group }} • {{ student.studentNumber }}
                <span v-if="student.average" class="ml-2">
                  Moy: {{ student.average.toFixed(1) }}
                </span>
              </p>
            </div>
            <Alerts v-if="student.inDifficulty" class="w-5 h-5 text-red-primary flex-shrink-0" />
          </button>

          <p v-if="filteredStudents.length === 0" class="px-3 py-8 text-center text-sm text-gray-400">
            Aucun étudiant trouvé
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
