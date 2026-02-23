<script setup lang="ts">
import { ref, watch } from 'vue';
import Edit from '~icons/material-symbols/edit-square-outline'
import ChevronDown from '~icons/material-symbols/expand-more'
import StudentCard from "@/components/student/StudentCard.vue";
import SutdentPanelComponent from "@/components/student/sutdentPanelComponent.vue";

interface InfoField {
  label: string;
  value: string;
}

<<<<<<< HEAD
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
=======
interface Experience {
  id: number;
  title: string;
  details: InfoField[];
}

interface Props {
  resume?: InfoField[];
  personalInfo: InfoField[];
  academicInfo: {
    generalData: InfoField[];
    previousExperience: Experience[];
  };
}

const props = defineProps<Props>();

const localPersonalInfo = ref<InfoField[]>([]);
const localAcademicInfo = ref<Props['academicInfo']>({ generalData: [], previousExperience: [] });

const selectedStudentId = ref<number | null>(null);
const showGeneral = ref(true);
const openExperienceId = ref<number | null>(null);
const editingSection = ref<string | null>(null);

const getStorageKey = (id: number) => `student_data_${id}`;

const loadDataForStudent = (id: number) => {
  const saved = localStorage.getItem(getStorageKey(id));
  if (saved) {
    const parsed = JSON.parse(saved);
    localPersonalInfo.value = parsed.personalInfo;
    localAcademicInfo.value = parsed.academicInfo;
  } else {
    localPersonalInfo.value = JSON.parse(JSON.stringify(props.personalInfo));
    localAcademicInfo.value = JSON.parse(JSON.stringify(props.academicInfo));
>>>>>>> fix/secretaria2
  }
};

const saveToLocalStorage = () => {
  if (selectedStudentId.value === null) return;

  const data = {
    personalInfo: localPersonalInfo.value,
    academicInfo: localAcademicInfo.value
  };
  localStorage.setItem(getStorageKey(selectedStudentId.value), JSON.stringify(data));
};

watch(selectedStudentId, (newId) => {
  editingSection.value = null;
  if (newId !== null) {
    loadDataForStudent(newId);
  }
}, { immediate: true });

const toggleExperience = (id: number) => {
  openExperienceId.value = openExperienceId.value === id ? null : id;
};

const studentModel = (id: number) => ({
  get value() { return selectedStudentId.value === id },
  set value(val: boolean) { if (val) selectedStudentId.value = id }
});

const startEdit = (section: string) => editingSection.value = section;

const cancelEdit = () => {
  editingSection.value = null;
  if (selectedStudentId.value !== null) {
    loadDataForStudent(selectedStudentId.value);
  }
};

const saveEdit = () => {
  saveToLocalStorage();
  editingSection.value = null;
};

defineExpose({
  selectedStudentId,
  studentModel,
  editingSection,
  startEdit,
  cancelEdit,
  saveEdit,
  showGeneral,
  openExperienceId,
  toggleExperience
})
</script>

<template>
  <div class="flex gap-4 h-screen">
    <SutdentPanelComponent>
      <template v-slot:title>
        <h2 class="font-bold text-[22px] p-4 my-1 tracking-tight">Mes étudiants</h2>
      </template>

      <template v-slot:content>
        <div class="flex flex-col">
          <StudentCard
            v-for="i in 8"
            :key="i"
            type="student"
            variant="sidebar"
            :selectedCard="i"
            v-model="studentModel(i).value"
          />
        </div>
      </template>
    </SutdentPanelComponent>

    <div class="flex-1 flex flex-col gap-4 max-w-[1200px] m-2 overflow-y-auto">

      <div class="relative p-6 bg-white rounded-lg shadow-sm border border-gray-border">
        <div class="flex justify-between items-center border-b pb-3 mb-6">
          <h2 class="font-bold text-xl">Informations personnelles</h2>
          <button v-if="editingSection !== 'personal'" @click="startEdit('personal')" class="p-1.5 rounded-md hover:bg-gray-100 group">
            <Edit class="text-xl text-gray-primary-text group-hover:text-blue-primary" />
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6" :class="{ 'pb-16': editingSection === 'personal' }">
          <div v-for="(item, index) in localPersonalInfo" :key="index">
            <label class="text-xs font-semibold uppercase block mb-1.5 text-gray-primary-text tracking-wide">{{ item.label }}</label>
            <input
              v-if="editingSection === 'personal'"
              v-model="item.value"
              type="text"
              class="w-full p-2.5 border border-gray-border rounded-md outline-none ring-blue-primary/20 focus:ring-2 focus:border-blue-primary"
            />
            <p v-else class="font-medium px-0.5">{{ item.value }}</p>
          </div>
        </div>

        <div v-if="editingSection === 'personal'" class="absolute bottom-6 right-6 flex gap-3 z-20">
          <button @click="cancelEdit" class="bg-red-primary px-5 py-2 text-white text-[14px] rounded-md">Annuler</button>
          <button @click="saveEdit" class="bg-blue-primary px-5 py-2 text-white text-[14px] rounded-md">Valider</button>
        </div>
      </div>

      <div class="p-6 bg-white rounded-lg shadow-sm border border-gray-border flex flex-col gap-10">

        <div class="relative flex flex-col gap-5">
          <div class="flex justify-between items-center border-b pb-3">
            <h2 class="font-bold text-xl">Informations académiques :</h2>
            <button v-if="editingSection !== 'general'" @click="startEdit('general')" class="p-1.5 rounded-md hover:bg-gray-100">
              <Edit class="text-xl text-gray-primary-text hover:text-blue-primary" />
            </button>
          </div>

          <div class="border rounded-xl overflow-hidden border-gray-border shadow-sm" :class="{ 'ring-1 ring-blue-primary/20': editingSection === 'general' }">
            <button @click="showGeneral = !showGeneral" class="w-full flex justify-between items-center bg-gray-50 p-4 hover:bg-gray-100">
              <span class="font-bold">Informations générales</span>
              <ChevronDown class="text-2xl transition-transform duration-300" :class="{ 'rotate-180': showGeneral }" />
            </button>

            <div v-show="showGeneral" class="p-6 border-t border-gray-border bg-white">
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" :class="{ 'pb-14': editingSection === 'general' }">
                <div v-for="info in localAcademicInfo.generalData" :key="info.label">
                  <span class="text-xs font-semibold uppercase block mb-1.5 text-gray-primary-text tracking-wide">{{ info.label }}</span>
                  <input v-if="editingSection === 'general'" v-model="info.value" class="w-full p-2.5 border border-gray-border rounded-md outline-none focus:ring-2 focus:ring-blue-primary/20 focus:border-blue-primary" />
                  <span v-else class="font-medium block px-0.5">{{ info.value }}</span>
                </div>
              </div>
            </div>
          </div>

          <div v-if="editingSection === 'general'" class="absolute bottom-4 right-4 flex gap-3 z-20">
            <button @click="cancelEdit" class="bg-red-primary px-5 py-2 text-white text-[14px] rounded-md">Annuler</button>
            <button @click="saveEdit" class="bg-blue-primary px-5 py-2 text-white text-[14px] rounded-md">Valider</button>
          </div>
        </div>

        <div class="relative flex flex-col gap-5">
          <div class="flex justify-between items-center border-b pb-3">
            <h2 class="font-bold text-xl">Parcours antérieur</h2>
            <button v-if="editingSection !== 'experience'" @click="startEdit('experience')" class="p-1.5 rounded-md hover:bg-gray-100">
              <Edit class="text-xl text-gray-primary-text hover:text-blue-primary" />
            </button>
          </div>

          <div class="flex flex-col gap-4" :class="{ 'pb-16': editingSection === 'experience' }">
            <div v-for="exp in localAcademicInfo.previousExperience" :key="exp.id" class="border rounded-xl overflow-hidden border-gray-border shadow-sm bg-white">
              <button @click="toggleExperience(exp.id)" class="w-full flex justify-between items-center p-4 hover:bg-gray-50/50">
                <div class="flex flex-col items-start">
                  <span class="text-[10px] font-bold text-green-primary uppercase tracking-widest mb-1">Établissement</span>
                  <input
                    v-if="editingSection === 'experience'"
                    v-model="exp.title"
                    @click.stop
                    class="font-bold border-b-2 border-blue-primary/30 px-2 py-0.5 outline-none focus:border-blue-primary"
                  />
                  <span v-else class="font-bold">{{ exp.title }}</span>
                </div>
                <ChevronDown
                  class="text-2xl text-gray-primary-text transition-transform duration-300"
                  :class="{ 'rotate-180': openExperienceId === exp.id }"
                />
              </button>

              <div v-show="openExperienceId === exp.id" class="p-6 border-t border-gray-border bg-gray-50/30">
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div v-for="detail in exp.details" :key="detail.label">
                    <span class="text-xs font-semibold uppercase block mb-1.5 text-gray-primary-text tracking-wide">{{ detail.label }}</span>
                    <input v-if="editingSection === 'experience'" v-model="detail.value" class="w-full p-2.5 border border-gray-border rounded-md bg-white focus:ring-2 focus:ring-blue-primary/20 focus:border-blue-primary outline-none transition-all" />
                    <span v-else class="text-[14px] font-medium px-0.5">{{ detail.value }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-if="editingSection === 'experience'" class="absolute bottom-2 right-2 flex gap-3 z-20">
            <button @click="cancelEdit" class="bg-red-primary px-5 py-2 text-white text-[14px] rounded-md">Annuler</button>
            <button @click="saveEdit" class="bg-blue-primary px-5 py-2 text-white text-[14px] rounded-md">Valider</button>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>
