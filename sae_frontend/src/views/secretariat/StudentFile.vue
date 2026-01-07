<script setup lang="ts">

import StudentFileComponent from "@/components/secretariat/StudentFileComponent.vue";

const resumeData = [
  {label: 'Photo', value: "/qsddqd"},
  {label: 'Nom', value: 'Jean Dupont'},
  {label: 'Niveau', value: 'L3 informatique'},
  {label: 'Numéro', value: 'p325676'}
];

const personalInfoData = [
  {label: 'Nom complet', value: 'Jean Hervé Dupond'},
  {label: 'Date de naissance', value: '12/12/2005'},
  {label: 'Mail', value: 'jean.dupont@etu-lyon1.fr'},
  {label: 'Téléphone', value: '06 06 06 06 06'},
  {label: 'Adresse', value: '404 rue de l\'erreur, 69100 Villeurbanne'}
];
const academicInfoData = {
  generalData: [
    {label: 'Département', value: 'Informatique'},
    {label: 'Niveau', value: 'année 3'},
    {label: 'Année académique', value: '2025 - 2026'},
    {label: 'Status académique', value: 'Redoublant'},
    {label: 'Parcours', value: 'RA'},
    {label: 'Groupes', value: 'G1A'},
    {label: 'Types de formation', value: 'Alternance'}
  ],
  previousExperience: [
    {
      id: 1,
      title: 'IUT Lyon 1',
      details: [
        {label: 'Département', value: 'Informatique'},
        {label: 'Niveau', value: 'année 1'},
        {label: 'Année académique', value: '2023 - 2024'},
        {label: 'Status académique', value: 'Redoublant'},
        {label: 'Parcours', value: 'RA'},
        {label: 'Groupes', value: 'G1A'},
        {label: 'Types de formation', value: 'Alternance'}
      ]
    },
    {
      id: 2,
      title: 'IUT Lyon 1',
      details: [
        {label: 'Département', value: 'Informatique'},
        {label: 'Niveau', value: 'année 2'},
        {label: 'Année académique', value: '2024 - 2025'},
        {label: 'Status académique', value: 'Passage'},
        {label: 'Parcours', value: 'RA'},
        {label: 'Groupes', value: 'G1A'},
        {label: 'Types de formation', value: 'Alternance'}
      ]
    }
  ]
};
</script>

<template>
  <StudentFileComponent :resume="resumeData" :personal-info="personalInfoData" :academic-info="academicInfoData"></StudentFileComponent>
</template>

