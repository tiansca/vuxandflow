<script setup lang="ts">
import { ElProForm } from "el-pro-suite";
import { ElColorPicker, ElInputNumber } from "element-plus";
import { deepClone } from "../ts/util";
import {
  nodeDefaultConfig,
  polylineDefaultConfig,
  textNodeDefaultConfig,
} from "@/components/FlowGraph/ts/flow";
const props = defineProps({
  element: {
    type: Object,
    default: () => {
      return {};
    },
  },
});
const predefineColors = ref([
  "#ff4500",
  "#ff8c00",
  "#ffd700",
  "#90ee90",
  "#00ced1",
  "#1e90ff",
  "#1b7fff",
  "#c71585",
]);
const locked = ref(false);
const customNodeColumns = [
  {
    label: "文本内容",
    prop: "text",
    type: "input",
  },
  {
    label: "文本颜色",
    prop: "color",
    type: "custom",
    component: ElColorPicker,
    contentWidth: "34px",
    componentProps: {
      predefine: predefineColors.value,
      // valueOnClear: nodeDefaultConfig.color,
      showAlpha: true,
    },
  },
  {
    label: "背景颜色",
    prop: "backgroundColor",
    type: "custom",
    component: ElColorPicker,
    contentWidth: "34px",
    componentProps: {
      predefine: predefineColors.value,
      // valueOnClear: nodeDefaultConfig.backgroundColor,
      showAlpha: true,
    },
  },
  {
    label: "边框颜色",
    prop: "borderColor",
    type: "custom",
    component: ElColorPicker,
    contentWidth: "34px",
    componentProps: {
      predefine: predefineColors.value,
      // valueOnClear: nodeDefaultConfig.borderColor,
      showAlpha: true,
    },
  },
  {
    label: "边框宽度",
    prop: "borderWidth",
    type: "custom",
    component: ElInputNumber,
    componentProps: {
      min: 0,
      max: 5,
    },
  },
];
const customTextNodeColumns = [
  {
    label: "文本内容",
    prop: "text",
    type: "input",
  },
  {
    label: "文本颜色",
    prop: "color",
    type: "custom",
    component: ElColorPicker,
    contentWidth: "34px",
    componentProps: {
      predefine: predefineColors.value,
      valueOnClear: nodeDefaultConfig.color,
      showAlpha: true,
    },
  },
];
const polylineColumns = [
  {
    label: "文本内容",
    prop: "text",
    type: "input",
  },
  {
    label: "文本颜色",
    prop: "textColor",
    type: "custom",
    component: ElColorPicker,
    contentWidth: "34px",
    componentProps: {
      predefine: predefineColors.value,
      // valueOnClear: nodeDefaultConfig.color,
      showAlpha: true,
    },
  },
  {
    label: "连线颜色",
    prop: "stroke",
    type: "custom",
    component: ElColorPicker,
    contentWidth: "34px",
    componentProps: {
      predefine: predefineColors.value,
      // valueOnClear: nodeDefaultConfig.color,
      showAlpha: true,
    },
  },
  {
    label: "连线宽度",
    prop: "strokeWidth",
    type: "custom",
    component: ElInputNumber,
    componentProps: {
      min: 1,
      max: 5,
    },
  },
  {
    label: "连线样式",
    prop: "strokeType",
    type: "select",
    getDicFn: () => {
      return [
        {
          label: "实线",
          value: 1,
        },
        {
          label: "虚线",
          value: 2,
        },
      ];
    },
  },
];
const imgNodeColumns = [
  {
    label: "背景颜色",
    prop: "backgroundColor",
    type: "custom",
    component: ElColorPicker,
    contentWidth: "34px",
    componentProps: {
      predefine: predefineColors.value,
      // valueOnClear: nodeDefaultConfig.backgroundColor,
      showAlpha: true,
    },
  },
  {
    label: "边框颜色",
    prop: "borderColor",
    type: "custom",
    component: ElColorPicker,
    contentWidth: "34px",
    componentProps: {
      predefine: predefineColors.value,
      // valueOnClear: nodeDefaultConfig.borderColor,
      showAlpha: true,
    },
  },
  {
    label: "边框宽度",
    prop: "borderWidth",
    type: "custom",
    component: ElInputNumber,
    componentProps: {
      min: 0,
      max: 5,
    },
  },
];
const customGroupColumns = [
  {
    label: "标题内容",
    prop: "text",
    type: "input",
  },
  {
    label: "标题颜色",
    prop: "color",
    type: "custom",
    component: ElColorPicker,
    contentWidth: "34px",
    componentProps: {
      predefine: predefineColors.value,
      // valueOnClear: nodeDefaultConfig.color,
      showAlpha: true,
    },
  },
  {
    label: "标题背景",
    prop: "backgroundColor",
    type: "custom",
    component: ElColorPicker,
    contentWidth: "34px",
    componentProps: {
      predefine: predefineColors.value,
      // valueOnClear: nodeDefaultConfig.backgroundColor,
      showAlpha: true,
    },
  },
  {
    label: "边框颜色",
    prop: "borderColor",
    type: "custom",
    component: ElColorPicker,
    contentWidth: "34px",
    componentProps: {
      predefine: predefineColors.value,
      // valueOnClear: nodeDefaultConfig.borderColor,
      showAlpha: true,
    },
  },
  {
    label: "边框宽度",
    prop: "borderWidth",
    type: "custom",
    component: ElInputNumber,
    componentProps: {
      min: 0,
      max: 5,
    },
  },
];
const laneColumns = [
  {
    label: "标题内容",
    prop: "text",
    type: "input",
  },
  {
    label: "标题颜色",
    prop: "color",
    type: "custom",
    component: ElColorPicker,
    contentWidth: "34px",
    componentProps: {
      predefine: predefineColors.value,
      // valueOnClear: nodeDefaultConfig.color,
      showAlpha: true,
    },
  },
  {
    label: "标题背景",
    prop: "backgroundColor",
    type: "custom",
    component: ElColorPicker,
    contentWidth: "34px",
    componentProps: {
      predefine: predefineColors.value,
      // valueOnClear: nodeDefaultConfig.backgroundColor,
      showAlpha: true,
    },
  },
];
const formColumn = computed(() => {
  const type = props.element?.type;
  if (!type) {
    return [];
  }
  switch (type) {
    case "customText":
      return customTextNodeColumns;
    case "polyline":
      return polylineColumns;
    case "image":
      return imgNodeColumns;
    case "lane":
      return laneColumns;
    case "myCustomGroup":
      return customGroupColumns;
    default:
      return customNodeColumns;
  }
});
const defaultConfig = computed(() => {
  const type = props.element?.type;
  if (!type) {
    return {};
  }
  switch (type) {
    case "customText":
      return textNodeDefaultConfig;
    case "polyline":
      return polylineDefaultConfig;
    default:
      return nodeDefaultConfig;
  }
});
const formData = ref<any>({});
let oldId = null;
watch(
  () => props.element?.id,
  (val) => {
    if (val && oldId !== val) {
      oldId = val;
      console.log("watch", val);
      setTimeout(() => {
        formData.value = { ...defaultConfig.value };
        if (props.element.properties) {
          formData.value = { ...formData.value, ...props.element.properties };
        }
        formData.value.text =
          props.element.properties.text || props.element.text?.value || "";
        formData.value.id = val;
      }, 200);
    }
  },
  { immediate: true, deep: true }
);
watch(formColumn, (val) => {
  locked.value = true;
});
watch(
  () => locked.value,
  (val) => {
    if (val) {
      setTimeout(() => {
        locked.value = false;
      }, 100);
    }
  }
);
const oldVal = ref<any>(null);
const emit = defineEmits(["propertyChange"]);
watch(
  () => formData.value,
  (newVal: any) => {
    if (!newVal?.id) {
      return;
    }
    if (!newVal || !oldVal.value) {
      oldVal.value = deepClone(newVal);
      return;
    }
    // console.log("watch", locked.value, newVal.id, oldVal.value.id);
    if (newVal.id !== oldVal.value.id || locked.value) {
      if (newVal?.id) {
        oldVal.value = deepClone(newVal);
      }
      return;
    }
    Object.keys(newVal).forEach((key: string) => {
      if (newVal[key] !== oldVal.value[key]) {
        // console.log("watch", key, newVal[key]);
        emit("propertyChange", {
          key,
          value: newVal[key],
          id: props.element.id,
          type: props.element.type,
        });
      }
    });
    oldVal.value = deepClone(newVal);
  },
  { deep: true }
);
const getValue = () => {
  return formData.value;
};
defineExpose({
  getValue,
});
</script>

<template>
  <div>
    <el-pro-form
      v-model="formData"
      :column-data="formColumn"
      type="form"
      label-width="80"
      :content-width="180"
    />
    <div v-if="!element || !element.id" class="empty-text">
      <span>请选择一个节点或连线</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.empty-text {
  font-size: 12px;
  color: #666;
  margin: 20px auto;
  text-align: center;
}
</style>
