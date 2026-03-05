<script setup lang="ts">
import { calculateTextContainerSize } from "../ts/util";
import { RectNode } from "@logicflow/core";

const baseNode = ref();
const minWidth = ref(40);
const minHeight = ref(40);
const getStyle: any = computed(() => {
  if (baseNode.value) {
    const text = baseNode.value.properties.text;
    const { width, height } = calculateTextContainerSize(text, 12, 1.5, 1);
    // if (width > minWidth.value) {
    return {
      width: width + "px",
      height: height + "px",
    };
    // }
  }
  return {
    width: minWidth.value + "px",
    height: minHeight.value + "px",
  };
});
</script>

<template>
  <base-custom-node ref="baseNode" border-radius="50%">
    <template #default="{ text, color, borderColor }">
      <div class="end-wrap">
        <div
          v-if="!text"
          class="end-square"
          :style="{ backgroundColor: borderColor }"
        ></div>
        <span
          class="end-text node-text-content"
          v-show="text"
          :style="{ ...getStyle, color: color }"
        >
          {{ text }}
        </span>
      </div>
    </template>
  </base-custom-node>
</template>

<style scoped lang="scss">
.end-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.end-square {
  width: 16px;
  height: 16px;
  border-radius: 4px;
}
.end-text {
  font-size: 12px;
  line-height: 1.5;
  display: inline-block;
  flex-shrink: 0;
  overflow-wrap: break-word;
  word-break: break-word;
  white-space: normal;
}
</style>
