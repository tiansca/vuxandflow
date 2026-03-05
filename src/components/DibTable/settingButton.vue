<script setup lang="ts">
import { Operation } from "@element-plus/icons-vue";
const props = defineProps({
  name: {
    type: String,
    default: "列设置",
  },
});
</script>

<template>
  <el-button plain>
    <el-icon style="font-size: 16px">
      <Operation />
    </el-icon>
    <span style="margin-left: 2px">{{ name }}</span>
  </el-button>
</template>

<style scoped lang="scss"></style>
