<script setup lang="ts"></script>

<template>
  <div class="relative min-h-screen flex items-center justify-center bg-white">
    <img class="absolute top-4 left-4 w-16 h-16" src="" />

    <div class="flex flex-col gap-4 w-[350px] p-6 rounded-lg shadow-md bg-white ">

      <label><slot name="first_label">E-mailTest</slot></label>
      <input class="w-full bg-transparent border border-slate-200 rounded-md px-3 py-2 transition duration-300 focus:outline-none focus:border-slate-400 hover:border-slate-300 shadow-sm"/>

      <label><slot name="second_label">Mot de passe</slot></label>
      <input class="w-full bg-transparent border border-slate-200 rounded-md px-3 py-2 transition duration-300 focus:outline-none focus:border-slate-400 hover:border-slate-300 shadow-sm"/>

      <label class="text-sm text-slate-500 mt-1 text-center cursor-pointer">
        <slot name="password_lost">Mot de passe oublié</slot>
      </label>

      <button class="mt-2 bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition">
        <slot name="button">Se connecter</slot>
      </button>

    </div>
  </div>
</template>
