<script setup lang="ts">
import { ElProForm } from "el-pro-suite";
import { editRoleFormItems } from "@/views/table/config";
const props = defineProps({
  userRoles: {
    type: Object,
    default: () => {
      return {};
    },
  },
});

const selfFormData = ref({
  roleIds: [],
});
watch(
  () => props.userRoles,
  (newVal) => {
    selfFormData.value.roleIds = newVal.map((item) => item.id);
  },
  { immediate: true }
);
const formEl = ref();
const getValue = () => {
  return formEl.value.currValue;
};
const validator = async () => {
  console.log("formEl", formEl);
  await formEl.value.validator();
};
defineExpose({ getValue, validator });
</script>

<template>
  <div>
    <el-pro-form
      :column-data="editRoleFormItems"
      v-model="selfFormData"
      type="form"
      ref="formEl"
    />
  </div>
</template>

<style scoped lang="scss"></style>
