<script setup>
  import { ref } from 'vue'
  import DynamicIcons from '@/components/dynamic-icons/index.vue'

  const radioVal = ref()
</script>

<template>
  <DynamicIcons v-model="radioVal" />
</template>
