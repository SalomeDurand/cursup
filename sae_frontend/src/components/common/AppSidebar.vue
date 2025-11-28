<script setup lang="ts"></script>

<template>
  <div class="flex h-screen">
    <nav class="flex flex-col bg-blue-dark text-white w-80">
      <img src="../../assets/logo_wite.png" alt="Logo" class="w-20 h-20 mx-auto my-4" />
      <div>
        <slot name="content" />
      </div>
    </nav>
  </div>
</template>
