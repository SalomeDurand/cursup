<script setup lang="ts">
import { computed, ref } from 'vue'
import Edit from '~icons/material-symbols/edit-square-outline'
import ChevronDown from '~icons/material-symbols/expand-more'
import StudentSearchBar from '@/components/student/StudentSearchBar.vue'
import type { Parcours} from '@/types/parcours.ts'
import type { Student} from '@/types/student.ts'

interface InfoField {
  label: string
  value: string
}

const studentsData: Student[] = [
  {
    id: 0,
    name: 'Jean Dupond',
    studentNumber: '2024001',
    group: 'R3-G2',
    level: 'BUT 2',
    average: 13.7,
    enDifficulte: false,
    previousExperience: [
      { établissement: 'Lycée Victor Hugo', adresse: 'Paris 75015', diplôme: 'BAC S', mention: 'Bien', année: 2020 },
      { établissement: 'BUT Informatique, Université Paris', adresse: 'Paris 75005', diplôme: 'DUT Info', option: 'Dev Logiciel', année: 2022 }
    ]
  },
  {
    id: 1,
    name: 'Marie Martin',
    studentNumber: '2024002',
    group: 'R3-G1',
    level: 'BUT 2',
    average: 16,
    enDifficulte: false,
    previousExperience: [
      { établissement: 'Lycée Louis Pasteur', adresse: 'Lyon 69007', diplôme: 'BAC S', mention: 'Très Bien', année: 2020 },
      { établissement: 'BUT Info, Université Lyon', adresse: 'Lyon 69007', diplôme: 'DUT Info', option: 'Réseaux & sécurité', année: 2022 }
    ]
  },
  {
    id: 2,
    name: 'Pierre Durant',
    studentNumber: '2024003',
    group: 'R3-G2',
    level: 'BUT 2',
    average: 12.3,
    enDifficulte: false,
    previousExperience: [
      { établissement: 'Lycée Jean Jaurès', adresse: 'Marseille 13003', diplôme: 'BAC STI2D', mention: 'Assez Bien', année: 2020 },
      { établissement: 'DUT Info, Université Aix-Marseille', adresse: 'Marseille 13003', diplôme: 'DUT Info', option: 'Multimédia', année: 2022 }
    ]
  }
]

const selectedStudentId = ref<number | null>(null)
const editingSection = ref<string | null>(null)
const showGeneral = ref(true)
const openExperienceId = ref<number | null>(null)

const selectedStudent = computed(() => studentsData.find(s => s.id === selectedStudentId.value) || null)

const personalInfoComputed = computed<InfoField[]>(() => {
  if (!selectedStudent.value) return []
  const [firstName, lastName] = selectedStudent.value.name.split(' ')
  return [
    { label: 'Prénom', value: firstName },
    { label: 'Nom', value: lastName },
    { label: 'Numéro étudiant', value: selectedStudent.value.studentNumber },
    { label: 'Groupe', value: selectedStudent.value.group }
  ]
})

const academicInfoComputed = computed<InfoField[]>(() => {
  if (!selectedStudent.value) return []
  return [
    { label: 'Niveau', value: selectedStudent.value.level },
    { label: 'Moyenne', value: selectedStudent.value.average?.toString() ?? '—' },
    { label: 'En difficulté', value: selectedStudent.value.enDifficulte ? 'Oui' : 'Non' }
  ]
})

const experienceDetailsComputed = (exp: Parcours): InfoField[] => [
  { label: 'Établissement', value: exp.établissement ?? '' },
  { label: 'Adresse', value: exp.adresse ?? '' },
  { label: 'Diplôme', value: exp.diplôme ?? '' },
  { label: 'Option', value: exp.option ?? '' },
  { label: 'Mention', value: exp.mention ?? '' },
  { label: 'Année', value: exp.année?.toString() ?? '' }
]

const studentModel = (id: number) => ({
  get value() {
    return selectedStudentId.value === id
  },
  set value(val: boolean) {
    if (val) selectedStudentId.value = id
  }
})

const handleSelectStudent = (id: number) => { selectedStudentId.value = id }
const toggleExperience = (index: number) => { openExperienceId.value = openExperienceId.value === index ? null : index }
const startEdit = (section: string) => { editingSection.value = section }
const cancelEdit = () => { editingSection.value = null }
const saveEdit = () => { editingSection.value = null }

defineExpose({
  selectedStudentId,
  studentModel,
  editingSection,
  startEdit,
  cancelEdit,
  saveEdit,
  showGeneral,
  openExperienceId,
  toggleExperience,
  personalInfoComputed,
  academicInfoComputed,
  experienceDetailsComputed,
  selectedStudent
})
</script>

<template>
  <div class="flex flex-col h-screen bg-gray-light-bg">
    <div class="sticky top-0 z-10 bg-gray-light-bg">
      <div class="px-6 py-3 flex justify-center">
        <StudentSearchBar :students="studentsData" @select-student="handleSelectStudent" />
      </div>
    </div>

    <div class="flex-1 flex flex-col gap-4 max-w-[1200px] m-2">
      <div v-if="selectedStudentId !== null" class="flex flex-col gap-4 m-2">
      <div class="relative p-6 bg-white rounded-lg shadow-sm border border-gray-border">
        <div class="flex justify-between items-center border-b pb-3 mb-6">
          <h2 class="font-bold text-xl">Informations personnelles</h2>
          <button v-if="editingSection !== 'personal'" @click="startEdit('personal')" class="p-1.5 rounded-md hover:bg-gray-100">
            <Edit class="text-xl text-gray-primary-text hover:text-blue-primary"/>
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6" :class="{ 'pb-16': editingSection === 'personal' }">
          <div v-for="info in personalInfoComputed" :key="info.label">
            <label class="text-xs font-semibold uppercase mb-1.5 block text-gray-primary-text tracking-wide">{{ info.label }}</label>
            <input v-if="editingSection === 'personal'" v-model="info.value" type="text" class="w-full p-2.5 border border-gray-border rounded-md focus:ring-2 focus:ring-blue-primary"/>
            <p v-else class="font-medium px-0.5">{{ info.value }}</p>
          </div>
        </div>

        <div v-if="editingSection === 'personal'" class="absolute bottom-6 right-6 flex gap-3">
          <button @click="cancelEdit" class="bg-red-primary px-5 py-2 text-white rounded-md">Annuler</button>
          <button @click="saveEdit" class="bg-blue-primary px-5 py-2 text-white rounded-md">Valider</button>
        </div>
      </div>

      <div class="p-6 bg-white rounded-lg shadow-sm border border-gray-border flex flex-col gap-10">
        <div>
          <div class="flex justify-between items-center pb-3">
            <h2 class="font-bold text-xl">Informations académiques</h2>
            <button v-if="editingSection !== 'general'" @click="startEdit('general')" class="p-1.5 rounded-md hover:bg-gray-100">
              <Edit class="text-xl text-gray-primary-text hover:text-blue-primary"/>
            </button>
          </div>

          <div class="border rounded-xl overflow-hidden border-gray-border shadow-sm" :class="{ 'ring-1 ring-blue-primary/20': editingSection === 'general' }">
            <button @click="showGeneral = !showGeneral" class="w-full flex justify-between items-center bg-gray-50 p-4 hover:bg-gray-100">
              <span class="font-bold">Informations générales</span>
              <ChevronDown class="text-2xl transition-transform duration-300" :class="{ 'rotate-180': showGeneral }"/>
            </button>

            <div v-show="showGeneral" class="p-6 border-t border-gray-border bg-white">
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" :class="{ 'pb-14': editingSection === 'general' }">
                <div v-for="info in academicInfoComputed" :key="info.label">
                  <span class="text-xs font-semibold uppercase block mb-1.5 text-gray-primary-text tracking-wide">{{ info.label }}</span>
                  <input v-if="editingSection === 'general'" v-model="info.value" class="w-full p-2.5 border border-gray-border rounded-md focus:ring-2 focus:ring-blue-primary"/>
                  <span v-else class="font-medium block px-0.5">{{ info.value }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div class="flex justify-between items-center pb-3">
            <h2 class="font-bold text-xl">Parcours antérieurs</h2>
            <button v-if="editingSection !== 'experience'" @click="startEdit('experience')" class="p-1.5 rounded-md hover:bg-gray-100">
              <Edit class="text-xl text-gray-primary-text hover:text-blue-primary"/>
            </button>
          </div>

          <div class="flex flex-col gap-4" :class="{ 'pb-16': editingSection === 'experience' }">
            <div v-for="(exp, index) in selectedStudent?.previousExperience ?? []" :key="index" class="border rounded-xl shadow-sm overflow-hidden bg-white">
              <button @click="toggleExperience(index)" class="w-full flex justify-between items-center p-4 hover:bg-gray-50/50">
                <span class="font-bold">{{ exp.établissement }}</span>
                <ChevronDown class="text-2xl text-gray-primary-text transition-transform duration-300" :class="{ 'rotate-180': openExperienceId === index }"/>
              </button>

              <div v-show="openExperienceId === index" class="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 bg-gray-50/30">
                <div v-for="field in experienceDetailsComputed(exp)" :key="field.label">
                  <span class="text-xs font-semibold uppercase block mb-1.5 text-gray-primary-text tracking-wide">{{ field.label }}</span>
                  <input v-if="editingSection === 'experience'" v-model="field.value" class="w-full p-2.5 border border-gray-border rounded-md"/>
                  <span v-else class="text-[14px] font-medium px-0.5">{{ field.value }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
      <div v-else class="flex items-center justify-center h-full p-6">
        <div class="text-center max-w-md">
          <div class="w-20 h-20 mx-auto mb-4 rounded-full bg-blue-50 flex items-center justify-center">
            <svg class="w-10 h-10 text-blue-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-700 mb-2">Recherchez un étudiant</h3>
          <p class="text-sm text-gray-500 mb-4">
            Utilisez la barre de recherche ci-dessus pour trouver un étudiant par nom, numéro ou groupe.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
