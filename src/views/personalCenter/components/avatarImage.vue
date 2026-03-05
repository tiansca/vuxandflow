<script setup lang="ts">
defineProps({
  modelValue: {
    type: String,
    default: "",
  },
});
</script>

<template>
  <div>
    <el-image :src="modelValue" :preview-src-list="[modelValue]" />
  </div>
</template>

<style scoped lang="scss"></style>
