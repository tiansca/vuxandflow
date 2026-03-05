<script setup lang="ts">
import { calculateTextContainerSize } from "../ts/util";

const baseNode = ref();
const minWidth = ref(80);
const minHeight = ref(40);
const getStyle: any = computed(() => {
  if (baseNode.value) {
    const text = baseNode.value.properties.text;
    const { width, height } = calculateTextContainerSize(
      text,
      12,
      1.5,
      2,
      false,
      baseNode.value?.$el
    );
    // if (width > minWidth.value) {
    return {
      width: width + 6 + "px",
      height: height + "px",
    };
    // }
  }
  return {
    width: minWidth.value + "px",
    height: minHeight.value + "px",
  };
});
const getBorderStyle: any = computed(() => {
  if (baseNode.value) {
    const { width, height } = baseNode.value.properties;
    return {
      width: width + "px",
      height: height + "px",
    };
  }
  return {
    width: minWidth.value + "px",
    height: minHeight.value + "px",
  };
});
</script>

<template>
  <base-custom-node ref="baseNode">
    <template
      #default="{ text, color, backgroundColor, borderColor, borderWidth }"
    >
      <div class="task-wrap">
        <div
          class="start-text node-text-content"
          :style="{ ...getStyle, color: color }"
        >
          {{ text }}
        </div>
      </div>
    </template>
  </base-custom-node>
</template>

<style scoped lang="scss">
.task-wrap {
  align-items: center;
  justify-content: center;
  .start-text {
    font-size: 12px;
    text-align: center;
    line-height: 1.5;
    display: inline-flex;
    margin: 0 4px;
    // 强制换行
    overflow-wrap: break-word;
    word-break: break-word;
    white-space: normal; /* 确保不会阻止换行 */
    border: none;
    padding: 0;
    align-items: center;
    justify-content: center;
  }
}
</style>
