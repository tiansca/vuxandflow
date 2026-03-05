<script setup lang="ts">
import { EventType } from "@logicflow/core";
import { vueNodesMap } from "@logicflow/vue-node-registry";
import { calculateCircumcircleDiameter } from "../ts/util";
import { nodeDefaultConfig } from "@/components/FlowGraph/ts/flow";

const props = defineProps({
  borderRadius: {
    type: String,
    default: "4px",
  },
  rotate: {
    type: Boolean,
    default: false,
  },
});
// inject 'getNode', 'getGraph'
const getNode: any = inject("getNode");
const getGraph: any = inject("getGraph");
const properties: any = ref({});
const customContent: any = ref();
const getStyle: any = computed(() => {
  if (properties.value.width && properties.value.height) {
    return {
      width: properties.value.width + "px",
      height: properties.value.height + "px",
    };
  }
  return {
    width: "100%",
    height: "100%",
  };
});
// refreshEdge
const refreshEdge = (edgeModel: any) => {
  const pointsList = edgeModel.pointsList;
  // 获取pointsList中间两个节点，pointsList元素个数为2个或者2个以上
  const midIndex = Math.floor(pointsList.length / 2);
  const midNextIndex = midIndex - 1;
  // 计算midIndex和midNextIndex的中间点坐标
  const midPoint: any = {};
  if (pointsList[midIndex] && pointsList[midNextIndex]) {
    midPoint.x = (pointsList[midIndex].x + pointsList[midNextIndex].x) / 2;
    midPoint.y = (pointsList[midIndex].y + pointsList[midNextIndex].y) / 2;
  }
  edgeModel.text = {
    ...edgeModel.text,
    x: midPoint.x,
    y: midPoint.y,
  };
  edgeModel.updatePoints();
};
// 更新边
const updateEdge = (node: any) => {
  // console.log("更新边");
  const graph = getGraph();
  const edges = graph.getNodeEdges(node.id);
  const nodeId = node.id;
  edges.forEach((edge: any) => {
    const edgeModel = edge;

    // 更新连线起点/终点（基于锚点索引）
    if (edgeModel.sourceNodeId === nodeId) {
      const anchors = graph.getNodeModelById(nodeId).anchors;
      // sourceAnchorId
      for (let i = 0; i < anchors.length; i++) {
        if (anchors[i].id === edge.sourceAnchorId) {
          edgeModel.updateStartPoint(anchors[i]);
          break;
        }
      }
      refreshEdge(edgeModel);
    }

    if (edgeModel.targetNodeId === nodeId) {
      const anchors = graph.getNodeModelById(nodeId).anchors;
      for (let i = 0; i < anchors.length; i++) {
        if (anchors[i].id === edge.targetAnchorId) {
          edgeModel.updateEndPoint(anchors[i]);
          break;
        }
      }
      refreshEdge(edgeModel);
    }
  });
};
// 更新宽高
function updateSize(width: number, height: number) {
  const node = getNode();
  const oldWidth = node.properties.width;
  const oldHeight = node.properties.height;
  if (node) {
    if (oldWidth > width && oldHeight > height) {
      node.setProperties({ width: oldWidth, height: oldHeight });
      return;
    }
    if (node.type === "condition" && properties.value?.text) {
      let r = calculateCircumcircleDiameter(width, height);
      r = calculateCircumcircleDiameter(r, r);
      if (properties.value.minWidth && r < properties.value.minWidth) {
        r = properties.value.minWidth;
      }
      node.setProperties({ width: r, height: r });
      if (r !== oldWidth) {
        updateEdge(node);
      }
      return;
    }
    if (properties.value.minWidth && width < properties.value.minWidth) {
      width = properties.value.minWidth;
    }
    if (properties.value.minHeight && height < properties.value.minHeight) {
      height = properties.value.minHeight;
    }
    if (node.type === "image") {
      // 图片节点，保持宽高比
      width = width + properties.value.borderWidth * 2;
      height = height + properties.value.borderWidth * 2;
    }
    node.setProperties({ width, height });
  }
  // console.log('updateSize --->>>', width, height)
  // 更新边
  if (width !== oldWidth || height !== oldHeight) {
    updateEdge(node);
  }
}
// 监听customContent元素尺寸变化
const observer = new ResizeObserver((entries) => {
  for (const entry of entries) {
    // console.log(customContent.value.children[0]);
    let { width, height } = entry.contentRect;
    // console.log(`宽度: ${width}px, 高度: ${height}px`);
    // 在这里执行你的逻辑
    updateSize(width, height);
  }
});

onMounted(() => {
  const node = getNode();
  const graph = getGraph();
  // 获取节点属性
  properties.value = node.properties;
  graph.eventCenter.on(EventType.NODE_PROPERTIES_CHANGE, (eventData: any) => {
    const keys = eventData.keys as string[];
    const content = vueNodesMap[node.type];
    if (content && eventData.id === node.id) {
      const { effect } = content;

      // 如果没有定义 effect，则默认更新；如果定义了 effect，则只有在 effect 中的属性发生变化时才更新
      if (!effect || keys.some((key) => effect.includes(key))) {
        // console.log("eventData --->>>", eventData);
        const cnode = getGraph().getNodeModelById(node.id);
        // console.log("node --->>>", cnode);
        if (!cnode) {
          properties.value = { ...nodeDefaultConfig, ...node.properties };
        } else {
          properties.value = { ...nodeDefaultConfig, ...cnode.properties };
        }
      }
    }
  });
  // setTimeout(() => {
  //   console.log('customContent --->>>', customContent.value.children[0]);
  //   if (customContent.value && customContent.value.children[0] && customContent.value.children[0].querySelector('.node-text-content')) {
  //     observer.observe(customContent.value.children[0].querySelector('.node-text-content'));
  //   }
  // }, 100);
});
// 撤销重做时，父组件触发子组件更新数据
const register: any = inject("registerChildUpdate");
register(() => {
  const node = getNode();
  const cnode = getGraph().getNodeModelById(node.id);
  if (!cnode) {
    properties.value = { ...nodeDefaultConfig, ...node.properties };
  } else {
    try {
      properties.value = { ...nodeDefaultConfig, ...cnode.properties };
    } catch (error) {
      console.log("error --->>>", error);
      console.log("node", cnode);
    }
  }
});
// 获取菱形长度
function getLingxingLength(width: number) {
  return "100%";
  // return Math.sqrt((width / 2) * (width / 2) * 2) + 'px';
}
// 计算菱形left
function getLingxingLeft(width: number) {
  return "0";
  // return width / 2 - Math.sqrt((width / 2) * (width / 2) * 2) / 2 + 'px';
}
function translateCenter() {
  const graph = getGraph();
  // const model = graph.getModel()
  // console.log('fitView', graph.fitView)
  graph.fitView(50, 100);
  setTimeout(() => {
    graph.translateCenter();
  }, 100);
}

// 更新text
function updateText(text: string) {
  const node = getNode();
  if (node) {
    node.setProperty("text", text);
    // 设置text.editable = false
    setTimeout(() => {
      node.updateAttributes({ text: { editable: false } });
    }, 100);
  }
}
defineExpose({
  properties,
  translateCenter,
  updateSize,
  updateText,
  updateProperties: function (newProperties: any) {
    const node = getNode();
    if (node) {
      node.setProperties({ ...node.properties, ...newProperties });
    }
  },
});
</script>

<template>
  <div ref="customContent" class="custom-node-wrap" :style="getStyle">
    <div
      class="custom-node-border"
      :style="{
        backgroundColor: properties.backgroundColor,
        borderColor: properties.borderColor,
        borderWidth: properties.borderWidth + 'px',
        borderRadius: borderRadius,
        height: getLingxingLength(properties.width),
        width: getLingxingLength(properties.width),
        marginLeft: getLingxingLeft(properties.width),
        marginTop: getLingxingLeft(properties.width),
      }"
      :class="{ rotate: rotate }"
    >
      <slot v-bind="properties"></slot>
    </div>
  </div>
</template>

<style scoped lang="scss">
.custom-node-wrap {
  min-width: 100%;
  min-height: 100%;
  //min-width: 60px;
  //min-height: 30px;
  display: block;
  text-align: center;
  font-size: 0;
  //position: relative;
  .custom-node-border {
    border-style: solid;
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    &.rotate {
      border-width: 0 !important;
      background: none !important;
      //transform: rotate(45deg);
      //transform-origin: center center;
    }
  }
}
</style>
