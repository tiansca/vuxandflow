<script setup lang="ts">
import { calculateTextContainerSize } from "../ts/util";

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
    <template
      #default="{ text, backgroundColor, borderColor, borderWidth, color }"
    >
      <div class="start-wrap">
        <span
          class="start-text node-text-content"
          :style="{ ...getStyle, color: color }"
        >
          {{ text }}
        </span>
      </div>
    </template>
  </base-custom-node>
</template>

<style scoped lang="scss">
.start-wrap {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  min-width: 100%;
  min-height: 100%;
  margin: 0 auto;
  .start-text {
    font-size: 12px;
    text-align: center;
    line-height: 1.5;
    display: inline-block;
    overflow-wrap: break-word;
    word-break: break-word;
    white-space: normal;
  }
}
</style>
