<script setup lang="ts">
import { calculateTextContainerSize } from "../ts/util";

const baseNode = ref();
const getBorderStyle = computed(() => {
  let width = 56;
  let height = 56;
  if (baseNode.value) {
    width = baseNode.value.properties.width;
    height = baseNode.value.properties.height;
  }
  const finalLength = Math.min(width, height);
  const borderLength = Math.sqrt((finalLength / 2) * (finalLength / 2) * 2);
  return {
    width: borderLength + "px",
    height: borderLength + "px",
  };
});
const minWidth = computed(() => {
  let width = 56;
  if (baseNode.value?.properties?.minWidth) {
    width = baseNode.value.properties.minWidth;
  }
  return width;
});
const minHeight = computed(() => {
  let height = 56;
  if (baseNode.value?.properties?.minHeight) {
    height = baseNode.value.properties.minHeight;
  }
  return height;
});
const getTextStyle: any = computed(() => {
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
function createDiamondPath(squareSize: number, strokeWidth: number) {
  if (!squareSize) {
    return "";
  }
  if (!strokeWidth) {
    strokeWidth = 0;
  }
  // 计算内缩量：菱形45°角，缩进量 = (strokeWidth/2) * √2
  const inset = (strokeWidth / 2) * Math.SQRT2;
  const half = squareSize / 2;

  // 计算四个顶点的坐标（向内缩进）
  const top = [half, inset];
  const right = [squareSize - inset, half];
  const bottom = [half, squareSize - inset];
  const left = [inset, half];

  // 构建路径字符串
  return `M ${top[0]},${top[1]}
            L ${right[0]},${right[1]}
            L ${bottom[0]},${bottom[1]}
            L ${left[0]},${left[1]}
            Z`;
}
</script>

<template>
  <base-custom-node ref="baseNode" border-radius="0" :rotate="true">
    <template
      #default="{
        text,
        backgroundColor,
        borderColor,
        borderWidth,
        color,
        width,
        height,
      }"
    >
      <div class="condition-wrap">
        <!--        <div-->
        <!--          class="condition-border"-->
        <!--          :style="{-->
        <!--            ...getBorderStyle,-->
        <!--            backgroundColor: backgroundColor,-->
        <!--            borderWidth: borderWidth + 'px',-->
        <!--            borderColor: borderColor-->
        <!--          }"-->
        <!--        ></div>-->
        <svg
          class="condition-border"
          :width="width || 0"
          :height="height || 0"
          :viewBox="`0 0 ${width || 0} ${height || 0}`"
        >
          <path
            :d="createDiamondPath(width, borderWidth)"
            :fill="backgroundColor || 'none'"
            :stroke="borderColor"
            :stroke-width="borderWidth"
          />
        </svg>
        <svg
          v-if="!text"
          class="condition-icon"
          width="56"
          height="56"
          viewBox="0 0 50 50"
          fill="none"
        >
          <path
            d="m 16,15 7.42857142857143,9.714285714285715 -7.42857142857143,9.714285714285715 3.428571428571429,0 5.714285714285715,-7.464228571428572 5.714285714285715,7.464228571428572 3.428571428571429,0 -7.42857142857143,-9.714285714285715 7.42857142857143,-9.714285714285715 -3.428571428571429,0 -5.714285714285715,7.464228571428572 -5.714285714285715,-7.464228571428572 -3.428571428571429,0 z"
            fill="#fff"
            :stroke="borderColor"
            stroke-width="2"
          />
        </svg>
        <span
          v-show="text"
          class="condition-text node-text-content"
          :style="{ ...getTextStyle, color: color }"
        >
          {{ text }}
        </span>
      </div>
    </template>
  </base-custom-node>
</template>

<style scoped lang="scss">
.condition-wrap {
  display: grid;
  align-items: center;
  justify-content: center;
  //transform: rotate(-45deg);
  //transform-origin: center center;
}
.condition-border {
  grid-area: 1 / 1;
}
.condition-icon {
  grid-area: 1 / 1;
  margin: 0 auto;
}
.condition-text {
  font-size: 12px;
  line-height: 1.5;
  overflow-wrap: break-word;
  word-break: break-word;
  white-space: normal;
  grid-area: 1 / 1;
  margin: 0 auto;
}
</style>
