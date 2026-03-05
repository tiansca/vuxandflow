<script setup lang="ts">
import { addFormItems, editFormItems } from "@/views/table/config";
import { ElProForm } from "el-pro-suite";

const props = defineProps({
  itemData: {
    type: Object,
    default: () => {
      return {};
    },
  },
});

const formData = ref({});
const formEl = ref();
const isEdit = ref(false);
onBeforeMount(() => {
  if (props.itemData.id) {
    isEdit.value = true;
  }
});

onMounted(() => {
  if (props.itemData.id) {
    // setTimeout(() => {
    console.log("add", JSON.stringify(props.itemData));
    formData.value.username = props.itemData.username;
    formData.value.email = props.itemData.email;
    formData.value.avatar = props.itemData.avatar;
    formData.value.status = props.itemData.status;
    formData.value.id = props.itemData.id;
    // 清空表单验证
    validator();
    // }, 100);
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
      :column-data="isEdit ? editFormItems : addFormItems"
      :type="'form'"
      :inline="false"
      :content-width="300"
    />
  </div>
</template>

<style scoped lang="scss"></style>
