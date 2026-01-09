<script setup lang="ts">
import {ref} from "vue";
import ExpandMore from '~icons/material-symbols/expand-more-rounded'
import BaseUser from '~icons/material-symbols/man'
import AnnotationComponent from "@/components/student/AnnotationComponent.vue";

const isOpen = ref(false)

const data = ref({
  lastName: "Durandal",
  firstName: "Hervé",
  studentId: "12399932",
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
})
</script>

<template>
  <div class=" font-sans m-2 w-full">
    <div class=" grid grid-cols-1 md:grid-cols-3 gap-6">

      <section class="bg-white border border-gray-border rounded-xl p-6">
        <h2 class="text-xl font-bold mb-6">Données administratives</h2>

        <div class="flex flex-wrap gap-6">
          <img v-if="data.photo != null"
               :src="data.photo"
               alt="Photo de l'étudiant"
               class="w-32 h-40 object-cover rounded-lg border border-gray-border"
          />

          <div v-else
               class="w-32 h-40 flex items-center justify-center rounded-lg border border-gray-border text-gray-primary-text">
            <BaseUser class="w-16 h-16"/>
          </div>

          <div class="flex flex-col gap-4">
            <div>
              <p class="font-bold">Nom</p>
              <p class="text-gray-primary-text">{{ data.lastName }}</p>
            </div>
            <div>
              <p class="font-bold">Prénom</p>
              <p class="text-gray-primary-text">{{ data.firstName }}</p>
            </div>
          </div>
        </div>

        <div class="mt-8 space-y-4">
          <div>
            <p class="font-bold">Numéro étudiant</p>
            <p class="text-gray-primary-text">{{ data.studentId }}</p>
          </div>
          <div>
            <p class="font-bold">Date de naissance</p>
            <p class="text-gray-primary-text">{{ data.birthDate }}</p>
          </div>
        </div>
      </section>

      <section class="md:col-span-2 bg-white border border-gray-border rounded-xl p-6">
        <h2 class="text-xl font-bold mb-6">Expériences en entreprise</h2>

        <div class="border border-transparent rounded-lg overflow-hidden">
          <button
            @click="isOpen = !isOpen"
            class="w-full flex justify-between items-center bg-gray-100 p-4 rounded-lg hover:bg-gray-200">
            <span class="text-lg font-medium"> {{ data.internship.type }} </span>

            <div class="flex items-center gap-2">
              <span class="text-green-primary font-medium">{{ data.internship.status }}</span>
              <ExpandMore class="text-xl text-gray-primary-text" :class="{'rotate-180': isOpen}"/>
            </div>
          </button>

          <div v-show="isOpen" class="p-4 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 mt-2">
            <div class="flex gap-2">
              <span>Entreprise :</span>
              <span class="text-gray-primary-text">{{ data.internship.company }}</span>
            </div>
            <div class="flex gap-2">
              <span>Tuteur pédagogique :</span>
              <span class="text-gray-primary-text">{{ data.internship.academicTutor }}</span>
            </div>
            <div class="flex gap-2">
              <span>Tuteur entreprise :</span>
              <span class="text-gray-primary-text">{{ data.internship.companyTutor }}</span>
            </div>
            <div class="flex gap-2">
              <span>Dates :</span>
              <span class="text-gray-primary-text">{{ data.internship.dates }}</span>
            </div>
          </div>
        </div>
      </section>

      <section
        class="md:col-span-3 bg-white border border-gray-border rounded-xl p-6 flex flex-col gap-6 ">
        <div class="flex w-full justify-between items-center">
          <h2 class="text-xl font-bold">Annotations pédagogiques</h2>
          <button
            class="bg-blue-primary hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm">
            + Ajouter une annotation
          </button>
        </div>

        <div class="space-y-3">
          <AnnotationComponent
            v-for="(note, index) in data.annotations"
            :key="index"
            :type="note.type"
            :label="note.label"
          />
        </div>
      </section>
    </div>
  </div>
</template>
