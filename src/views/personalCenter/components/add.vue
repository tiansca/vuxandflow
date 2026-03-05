<script setup lang="ts">
import { detailFormItems, editFormItems } from "@/views/personalCenter/config";
import { ElProForm } from "el-pro-suite";

const props = defineProps({
  itemData: {
    type: Object,
    default: () => {
      return {};
    },
  },
  isEdit: {
    type: Boolean,
    default: false,
  },
});

const formData = ref({});
const formEl = ref();

const validator = async () => {
  console.log("formEl", formEl);
  await formEl.value.validator();
};

watch(
  [() => props.itemData, props.isEdit],
  () => {
    console.log("props.itemData", props.itemData);
    formData.value.username = props.itemData.username;
    formData.value.avatar = props.itemData.avatar;
    formData.value.id = props.itemData.id;
    formData.value.nickname = props.itemData.nickname;
    console.log("formData", JSON.stringify(formData.value));
    try {
      validator();
    } catch (error) {
      console.log("error", error);
    }
  },
  { immediate: true }
);

const getValue = () => {
  return formEl.value.currValue;
};

defineExpose({ getValue, validator });
</script>

<template>
  <div style="padding: 8px">
    <el-pro-form
      ref="formEl"
      :disabled="!isEdit"
      v-model="formData"
      :column-data="isEdit ? editFormItems : detailFormItems"
      :type="'form'"
      :inline="false"
      :content-width="300"
    />
  </div>
</template>

<style scoped lang="scss"></style>
