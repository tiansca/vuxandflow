<script setup lang="ts">
import { addRoleFormItems } from "@/views/table/config";
import { ElProForm } from "el-pro-suite";

const props = defineProps({
  itemData: {
    type: Object,
    default: () => {
      return {};
    },
  },
});

const formData = ref<any>({
  status: 1,
  isDefault: 0,
});
const formEl = ref();
const isEdit = ref(false);
onBeforeMount(() => {
  if (props.itemData.id) {
    isEdit.value = true;
  }
});

onMounted(() => {
  if (props.itemData.id) {
    // 清空表单验证
    formData.value = props.itemData;
    setTimeout(() => {
      validator();
    }, 100);
  }
});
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
  <div style="padding: 8px">
    <el-pro-form
      ref="formEl"
      v-model="formData"
      :column-data="addRoleFormItems"
      :type="'form'"
      :inline="false"
      :content-width="300"
      label-width="100"
    />
  </div>
</template>

<style scoped lang="scss"></style>
