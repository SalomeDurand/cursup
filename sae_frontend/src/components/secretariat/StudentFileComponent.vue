<script setup lang="ts">
import { ref, watch, computed, onMounted } from 'vue'
import Edit from '~icons/material-symbols/edit-square-outline'
import ChevronDown from '~icons/material-symbols/expand-more'
import { useRoute } from 'vue-router'

interface InfoField {
  label: string
  value: string
}
interface Experience {
  id: number
  title: string
  details: InfoField[]
}
interface Props {
  resume?: InfoField[]
  personalInfo: InfoField[]
  academicInfo: { generalData: InfoField[]; previousExperience: Experience[] }
}

const props = defineProps<Props>()

const STORAGE_KEY = 'students_data_storage'
const route = useRoute();

onMounted(() => {
  if (route.query.q) {
    searchQuery.value = route.query.q as string
  }
})
const searchQuery = ref('')
const selectedStudentId = ref<number | null>(null)

const allStudents = ref([
  {
    id: 1,
    name: 'Jean Dupont',
    level: 'Devops',
    average: 14.5,
    studentNumber: 'p325676',
    group: 'G1A',
    enDifficulte: false,
  },
  {
    id: 2,
    name: 'Marie Curie',
    level: 'BUT 3',
    average: 18.2,
    studentNumber: 'p325677',
    group: 'G1B',
    enDifficulte: false,
  },
  {
    id: 3,
    name: 'Lucas Bernard',
    level: 'BUT 2',
    average: 12.0,
    studentNumber: 'p325678',
    group: 'G2A',
    enDifficulte: false,
  },
  {
    id: 4,
    name: 'Chloé Petit',
    level: 'BUT 1',
    average: 15.8,
    studentNumber: 'p325679',
    group: 'G1A',
    enDifficulte: false,
  },
])

watch(allStudents, (newVal) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newVal));
}, { deep: true });


const selectedStudent = computed(() => {
  return allStudents.value.find(s => s.id === selectedStudentId.value) || null
})

const selectStudentFromSearch = () => {
  const s = searchQuery.value.toLowerCase()

  const found = allStudents.value.find(student =>
    student.name.toLowerCase().includes(s) ||
    student.studentNumber.toLowerCase().includes(s) ||
    student.id === parseInt(s)
  )

  if (found) {
    selectedStudentId.value = found.id
  }
}

const localPersonalInfo = ref<InfoField[]>([])
const localAcademicInfo = ref<Props['academicInfo']>({ generalData: [], previousExperience: [] })
const showGeneral = ref(true)
const openExperienceId = ref<number | null>(null)
const editingSection = ref<string | null>(null)

const getStorageKey = (id: number) => `student_data_${id}`

const loadDataForStudent = (id: number) => {
  const saved = localStorage.getItem(getStorageKey(id))
  if (saved) {
    const parsed = JSON.parse(saved)
    localPersonalInfo.value = parsed.personalInfo
    localAcademicInfo.value = parsed.academicInfo
  } else {
    localPersonalInfo.value = JSON.parse(JSON.stringify(props.personalInfo))
    localAcademicInfo.value = JSON.parse(JSON.stringify(props.academicInfo))
  }
}

const saveEdit = () => {
  if (selectedStudentId.value !== null) {
    const data = { personalInfo: localPersonalInfo.value, academicInfo: localAcademicInfo.value }
    localStorage.setItem(getStorageKey(selectedStudentId.value), JSON.stringify(data))
  }
  editingSection.value = null
}

watch(searchQuery, () => {
  selectStudentFromSearch()
})

watch(selectedStudentId, (id) => {
  if (id !== null) {
    loadDataForStudent(id)
  }
}, { immediate: true })

const studentModel = (id: number) => ({
  get value() {
    return selectedStudentId.value === id
  },
  set value(val: boolean) {
    if (val) selectedStudentId.value = id
  },
})

const toggleExperience = (id: number) => {
  openExperienceId.value = openExperienceId.value === id ? null : id
}

defineExpose({
  selectedStudentId,
  editingSection,
  showGeneral,
  openExperienceId,
  studentModel,
  toggleExperience,
  saveEdit,
  startEdit: (section: string) => (editingSection.value = section),
  cancelEdit: () => {
    editingSection.value = null
    if (selectedStudentId.value !== null) loadDataForStudent(selectedStudentId.value)
  },
})
</script>

<template>
  <div class="font-sans w-full px-3">
    <div :class="['mb-6 transition-all', selectedStudent ? 'w-64' : 'max-w-md mx-auto mt-10']">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Rechercher un étudiant..."
        class="w-full p-2 border border-gray-border rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-primary"
      />
    </div>

    <div
      v-if="!selectedStudent"
      class="text-center py-20 border border-dashed border-gray-border rounded-xl"
    >
      <p class="text-gray-primary-text italic">
        En attente d'une recherche (Nom ou identifiant étudiant)...
      </p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="relative p-6 bg-white rounded-lg shadow-sm border border-gray-border">
        <div class="flex justify-between items-center border-b pb-3 mb-6">
          <h2 class="font-bold text-xl">Informations personnelles</h2>
          <button
            v-if="editingSection !== 'personal'"
            @click="editingSection = 'personal'"
            class="p-1.5 rounded-md hover:bg-gray-100 group"
          >
            <Edit class="text-xl text-gray-primary-text group-hover:text-blue-primary" />
          </button>
        </div>

        <div
          class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6"
          :class="{ 'pb-16': editingSection === 'personal' }"
        >
          <div v-for="(item, index) in localPersonalInfo" :key="index">
            <label
              class="text-xs font-semibold uppercase block mb-1.5 text-gray-primary-text tracking-wide"
              >{{ item.label }}</label
            >
            <input
              v-if="editingSection === 'personal'"
              v-model="item.value"
              type="text"
              class="w-full p-2 border border-gray-border rounded-md outline-none focus:ring-2 focus:ring-blue-primary/20"
            />
            <p v-else class="font-medium px-0.5">{{ item.value }}</p>
          </div>
        </div>

        <div v-if="editingSection === 'personal'" class="absolute bottom-6 right-6 flex gap-3 z-20">
          <button
            @click="loadDataForStudent(selectedStudentId!)"
            class="px-5 py-2 bg-gray-100 rounded-md text-sm"
          >
            Annuler
          </button>
          <button
            @click="saveEdit"
            class="bg-blue-primary px-5 py-2 text-white text-sm rounded-md shadow-sm"
          >
            Valider
          </button>
        </div>
      </div>

      <div class="p-6 bg-white rounded-lg shadow-sm border border-gray-border flex flex-col gap-10">
        <div class="relative flex flex-col gap-5">
          <div class="flex justify-between items-center border-b pb-3">
            <h2 class="font-bold text-xl">Informations académiques</h2>
            <button
              v-if="editingSection !== 'academic'"
              @click="editingSection = 'academic'"
              class="p-1.5 rounded-md group"
            >
              <Edit class="text-xl text-gray-primary-text group-hover:text-blue-primary" />
            </button>
          </div>

          <div class="border rounded-xl overflow-hidden border-gray-border shadow-sm">
            <button
              @click="showGeneral = !showGeneral"
              class="w-full flex justify-between items-center bg-white p-4 transition-colors"
            >
              <span class="font-bold text-gray-primary-text">Informations générales</span>
              <ChevronDown
                class="text-2xl transition-transform duration-300"
                :class="{ 'rotate-180': showGeneral }"
              />
            </button>

            <div v-show="showGeneral" class="p-6 border-t border-gray-border bg-white">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div v-for="info in localAcademicInfo.generalData" :key="info.label">
                  <span
                    class="text-xs font-semibold uppercase block mb-1.5 text-gray-primary-text"
                    >{{ info.label }}</span
                  >
                  <input
                    v-if="editingSection === 'academic'"
                    v-model="info.value"
                    class="w-full p-2 border border-gray-border rounded-md outline-none focus:ring-2 focus:ring-blue-primary/20"
                  />
                  <span v-else class="font-medium block px-0.5">{{ info.value }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="flex flex-col gap-5">
          <h2 class="font-bold text-xl border-b pb-3">Parcours antérieur</h2>
          <div class="flex flex-col gap-4">
            <div
              v-for="exp in localAcademicInfo.previousExperience"
              :key="exp.id"
              class="border rounded-xl overflow-hidden border-gray-border shadow-sm bg-white"
            >
              <button
                @click="toggleExperience(exp.id)"
                class="w-full flex justify-between items-center p-4 hover:bg-gray-50/50 transition-colors"
              >
                <div class="flex flex-col items-start">
                  <span
                    class="text-[10px] font-bold text-green-primary uppercase tracking-widest mb-1"
                    >Établissement</span
                  >
                  <input
                    v-if="editingSection === 'academic'"
                    v-model="exp.title"
                    @click.stop
                    class="font-bold border-b border-blue-primary/30 outline-none focus:border-blue-primary"
                  />
                  <span v-else class="font-bold">{{ exp.title }}</span>
                </div>
                <ChevronDown
                  class="text-2xl text-gray-primary-text transition-transform duration-300"
                  :class="{ 'rotate-180': openExperienceId === exp.id }"
                />
              </button>

              <div
                v-show="openExperienceId === exp.id"
                class="p-6 border-t border-gray-border bg-gray-50/30"
              >
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div v-for="detail in exp.details" :key="detail.label">
                    <span
                      class="text-xs font-semibold uppercase block mb-1.5 text-gray-primary-text"
                      >{{ detail.label }}</span
                    >
                    <input
                      v-if="editingSection === 'academic'"
                      v-model="detail.value"
                      class="w-full p-2 border border-gray-border rounded-md bg-white focus:ring-2 focus:ring-blue-primary/20 outline-none"
                    />
                    <span v-else class="text-[14px] font-medium px-0.5">{{ detail.value }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="editingSection === 'academic'" class="flex justify-end gap-3 pt-4 border-t">
          <button
            @click="
              loadDataForStudent(selectedStudentId!)
            "
            class="px-5 py-2 bg-white rounded-md text-sm"
          >
            Annuler
          </button>
          <button @click="saveEdit" class="bg-blue-primary px-5 py-2 text-white text-sm rounded-md">
            Valider
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
