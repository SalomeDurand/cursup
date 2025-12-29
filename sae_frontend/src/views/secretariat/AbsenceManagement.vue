<script setup lang="ts">

</script>

<template>
  <div
    class="m-2 p-5 bg-white w-full rounded-lg flex flex-col justify-center items-start gap-4 border border-gray-border">
    <h1 class="font-bold text-[16px]">Création d’une feuille de présence :</h1>

    <div class="flex items-center gap-4">
      <select
        class="border border-gray-border text-[14px] rounded-lg px-3 py-2 bg-white outline-none w-48">
        <option>G1S1</option>
        <option>G2S1</option>
        <option>G3S1</option>
        <option>G4S1</option>
        <option>G5S1</option>
        <option>G1S2</option>
        <option>G2S2</option>
        <option>G3S2</option>
        <option>G4S2</option>
        <option>G5S2</option>
      </select>

      <select
        class="border border-gray-border rounded-lg px-3 py-2 text-[14px] bg-white outline-none w-48">
        <option>A</option>
        <option>B</option>
      </select>

      <button
        class="bg-blue-primary hover:bg-blue-700 text-white text-[14px] px-6 py-2 rounded-lg text-sm w-48">
        Générer
      </button>
    </div>
  </div>
</template>

