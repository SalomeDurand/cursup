<script setup lang="ts">
import {ref, computed, onMounted, watch} from "vue";
import ExpandMore from '~icons/material-symbols/expand-more-rounded'
import BaseUser from '~icons/material-symbols/man'
import AnnotationComponent from "@/components/student/AnnotationComponent.vue";
import AnnotationModal from '@/components/secretariat/AnnotationModal.vue'
import {useRoute} from "vue-router";

const searchQuery = ref("");
const isOpen = ref(false);

const route = useRoute();

const STORAGE_KEY = 'students_data_storage';

interface Annotation {
  type: string;
  label: string;
}

interface Student {
  lastName: string;
  firstName: string;
  studentId: string;
  birthDate: string;
  photo: string | null;
  internship: {
    type: string;
    status: string;
    company: string;
    academicTutor: string;
    companyTutor: string;
    dates: string;
  };
  annotations: Annotation[];
}

onMounted(() => {
  if (route.query.q) {
    searchQuery.value = route.query.q as string;
  }
});

const students = ref<Student[]>([
  {
    lastName: "Durandal",
    firstName: "Hervé",
    studentId: "p12399932",
    birthDate: "05/01/2003",
    photo: null,
    internship: {
      type: "Stage",
      status: "Validé",
      company: "Requea",
      academicTutor: "Jean Dupont",
      companyTutor: "Alice Martin",
      dates: "Janvier - Juin 2024"
    },
    annotations: [
      {type: "warning", label: "Attention : trop de bruit"},
      {type: "positive", label: "Bravo, amélioration notable en cours"}
    ]
  },
  {
    lastName: "Dupont",
    firstName: "Marie",
    studentId: "p12344422",
    birthDate: "12/11/2002",
    photo: null,
    internship: {
      type: "Alternance",
      status: "En cours",
      company: "EDF",
      academicTutor: "Mme Leroy",
      companyTutor: "M. Klein",
      dates: "2023 - 2025"
    },
    annotations: [{type: "positive", label: "Excellent travail"}]
  }
]);

onMounted(() => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    students.value = JSON.parse(saved);
  }

  if (route.query.q) {
    searchQuery.value = route.query.q as string;
  }
});

watch(students, (newVal) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newVal));
}, { deep: true });


const selectedStudent = computed(() => {
  if (!searchQuery.value) return null;
  const s = searchQuery.value.toLowerCase();
  return students.value.find(student =>
    student.studentId.includes(s) ||
    student.lastName.toLowerCase().includes(s)
  );
});

const isModalOpen = ref(false)

function handleSaveAnnotation(newNote: Annotation) {
  if (selectedStudent.value) {
    selectedStudent.value.annotations.push(newNote);
    isModalOpen.value = false;
  }
}

defineExpose({
  isOpen,
  searchQuery,
  handleSaveAnnotation,
  selectedStudent,
  students,
  isModalOpen,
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

    <div v-if="!selectedStudent" class="text-center py-20 border border-dashed border-gray-border rounded-xl">
      <p class="text-gray-primary-text italic">En attente d'une recherche (Nom ou identifiant étudiant)...</p>
    </div>

    <div v-else class="grid grid-cols-1 md:grid-cols-3 gap-6">

      <section class="bg-white border border-gray-border rounded-xl p-6">
        <h2 class="text-xl font-bold mb-6">Données administratives</h2>

        <div class="flex flex-wrap gap-6">
          <img v-if="selectedStudent.photo != null"
               :src="selectedStudent.photo"
               alt="Photo de l'étudiant"
               class="w-32 h-40 object-cover rounded-lg border border-gray-border"
          />

          <div v-else
               class="w-32 h-40 flex items-center justify-center rounded-lg border border-gray-border bg-gray-50 text-gray-400">
            <BaseUser class="w-16 h-16"/>
          </div>

          <div class="flex flex-col gap-4">
            <div>
              <p class="font-bold text-sm text-gray-primary-text">Nom</p>
              <p class="text-lg font-medium">{{ selectedStudent.lastName }}</p>
            </div>
            <div>
              <p class="font-bold text-sm text-gray-primary-text">Prénom</p>
              <p class="text-lg font-medium">{{ selectedStudent.firstName }}</p>
            </div>
          </div>
        </div>

        <div class="mt-8 space-y-4">
          <div>
            <p class="font-bold text-sm text-gray-primary-text">Numéro étudiant</p>
            <p class="text-gray-primary-text">{{ selectedStudent.studentId }}</p>
          </div>
          <div>
            <p class="font-bold text-sm text-gray-primary-text">Date de naissance</p>
            <p class="text-gray-primary-text">{{ selectedStudent.birthDate }}</p>
          </div>
        </div>
      </section>

      <section class="md:col-span-2 bg-white border border-gray-border rounded-xl p-6">
        <h2 class="text-xl font-bold mb-6">Expériences en entreprise</h2>

        <div class="border border-transparent rounded-lg overflow-hidden">
          <button
            @click="isOpen = !isOpen"
            class="w-full flex justify-between items-center text-gray-primary-text p-4 rounded-lg">
            <span class="text-lg font-medium"> {{ selectedStudent.internship.type }} </span>

            <div class="flex items-center gap-2">
              <span class="text-green-primary font-medium">{{ selectedStudent.internship.status }}</span>
              <ExpandMore class="text-xl text-gray-primary-text transition-transform" :class="{'rotate-180': isOpen}"/>
            </div>
          </button>

          <div v-show="isOpen" class="p-4 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 mt-2 border-t">
            <div class="flex flex-col">
              <span class="text-xs font-bold text-gray-primary-text">Entreprise</span>
              <span>{{ selectedStudent.internship.company }}</span>
            </div>
            <div class="flex flex-col">
              <span class="text-xs font-bold text-gray-primary-text">Tuteur pédagogique</span>
              <span>{{ selectedStudent.internship.academicTutor }}</span>
            </div>
            <div class="flex flex-col">
              <span class="text-xs font-bold text-gray-primary-text">Tuteur entreprise</span>
              <span>{{ selectedStudent.internship.companyTutor }}</span>
            </div>
            <div class="flex flex-col">
              <span class="text-xs font-bold text-gray-primary-text">Dates</span>
              <span >{{ selectedStudent.internship.dates }}</span>
            </div>
          </div>
        </div>
      </section>

      <section class="md:col-span-3 bg-white border border-gray-border rounded-xl p-6 flex flex-col gap-6">
        <div class="flex w-full justify-between items-center">
          <h2 class="text-xl font-bold">Annotations pédagogiques</h2>
          <button
            @click="isModalOpen = true"
            class="bg-blue-primary hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm transition-colors"
          >
            + Ajouter une annotation
          </button>
        </div>

        <div class="space-y-3">
          <AnnotationComponent
            v-for="(note, index) in selectedStudent.annotations"
            :key="index"
            :type="note.type"
            :label="note.label"
          />
          <p v-if="selectedStudent.annotations.length === 0" class="text-center py-4 text-gray-primary-text">
            Aucune annotation pour le moment.
          </p>
        </div>

        <AnnotationModal
          :isOpen="isModalOpen"
          @close="isModalOpen = false"
          @save="handleSaveAnnotation"
        />
      </section>
    </div>
  </div>
</template>
