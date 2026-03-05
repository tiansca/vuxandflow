<script setup lang="ts">
import LogicFlow, { BaseNode, RectNode } from "@logicflow/core";
import "@logicflow/core/lib/style/index.css";
import "@logicflow/extension/lib/style/index.css";
import {
  Control,
  Menu,
  SelectionSelect,
  DndPanel,
  MiniMap,
  Snapshot,
} from "@logicflow/extension";
import "./css/flow.css";
// import { ElProDrawerBox } from "el-pro-suite";
import nodePropForm from "@/components/FlowGraph/components/nodePropForm.vue";
import TaskNode from "@/components/FlowGraph/components/taskNode.vue";
import { register, getTeleport } from "@logicflow/vue-node-registry";
import StartNode from "@/components/FlowGraph/components/startNode.vue";
import EndNode from "@/components/FlowGraph/components/endNode.vue";
import ConditionNode from "@/components/FlowGraph/components/conditionNode.vue";
import { deepClone } from "./ts/util";
import {
  CustomPolyline,
  CustomPolylineModel,
  CustomTextNode,
  CustomTextNodeModel,
} from "@/components/FlowGraph/ts/custom";
import { ArrowLeft, ArrowRight, Close } from "@element-plus/icons-vue";
import { getRandomString } from "./ts/crypto";
import ImageNode from "./components/imageNode.vue";
import { CustomGroup, CustomGroupModel } from "@/components/FlowGraph/ts/pool";
import { CustomLane, CustomLaneModel } from "@/components/FlowGraph/ts/lane";
import "@logicflow/core/es/index.css";
import "@logicflow/extension/es/index.css";
import { DynamicGroup } from "@logicflow/extension";
import { poolDefaultConfig } from "./ts/flow";
import { Dagre } from "@logicflow/layout";
import { ElProDialogBox } from "el-pro-suite";
import LayoutConfigForm from "./components/layoutConfigForm.vue";
const props = defineProps({
  flowData: {
    type: Object,
    default: () => {
      return {};
    },
  },
  editable: {
    type: Boolean,
    default: false,
  },
});
const lf = ref<LogicFlow | null>();
const container = ref<HTMLElement | null>(null);
const flowId = ref("");
const TeleportContainer = getTeleport();
const showPropPanel = ref(props.editable); // 是否显示属性面板
const selectedElement = ref<any>(null);
// 子节点更新
const childMethods = ref<(() => void | undefined)[]>([]);
const emit = defineEmits(["history:change"]);

provide("registerChildUpdate", (method: () => void) => {
  childMethods.value.push(method);
});

const triggerChildUpdate = () => {
  childMethods.value.forEach((method) => method());
};

// 布局配置
const layoutForm = ref({
  rankdir: "TB", // 从上到下的布局方向
  align: "default", // 居中对齐
  nodesep: 80, // 节点间距
  ranksep: 80, // 层级间距
  isDefaultAnchor: true,
});
// 打开布局配置
const openLayoutConfig = async () => {
  const { result } = ElProDialogBox({
    title: "布局配置",
    render: LayoutConfigForm,
    width: 500,
    renderProps: {
      configData: layoutForm.value,
    },
  });
  const data: any = await result;
  if (data) {
    console.log(data);
    layoutForm.value = {
      ...layoutForm.value,
      ...data,
    };
    if (data.align === "default") {
      data.align = "";
    }
    lf.value.extension?.dagre?.layout(data);
    lf.value.translateCenter();
    emit("history:change", { type: "layout", data: getData() });
  }
};

// 泳道图锁定
function toggleLaneLock(value) {
  const graph = lf.value!.graphModel;
  const nodes = graph.nodes;
  nodes.forEach((node: any) => {
    if (node.type === "lane" || node.type === "myCustomGroup") {
      node.setProperty("lock", value);
    }
  });
}
// 点击节点时，将节点的属性信息展示在右侧面板中
const handleNodeClick = async (nodeData: any) => {
  // const { result } = ElProDrawerBox({
  //   title: "设置节点属性",
  //   render: nodePropForm,
  //   width: 600,
  //   renderProps: {
  //     nodeData: nodeData,
  //   },
  //   showFooter: true,
  //   eventListener: (e, value) => {
  //     // 自定义事件
  //     console.log("eventListener", e, value);
  //   },
  // });
  // const res: any = await result;
  // const nodeModel: any = (lf.value as LogicFlow).getNodeModelById(nodeData.id);
  // if (nodeData.type === "text") {
  //   nodeModel.updateText(res?.text);
  // } else {
  //   nodeModel.setProperty("text", res?.text);
  // }
  const nodeModel: any = (lf.value as LogicFlow)?.getNodeModelById(nodeData.id);
  if (nodeData.type !== "customText") {
    // nodeModel.updateText(nodeData.properties.text);
    if (!nodeModel.text) {
      nodeModel.text = {};
    }
    nodeModel.text.value = nodeData.properties.text;
  }
};
// 点击连线
const handleEdgeClick = async (edgeData: any) => {
  // const { result } = ElProDrawerBox({
  //   title: "设置连线属性",
  //   render: nodePropForm,
  //   width: 600,
  //   renderProps: {
  //     nodeData: edgeData,
  //   },
  //   showFooter: true,
  //   eventListener: (e, value) => {
  //     // 自定义事件
  //     console.log("eventListener", e, value);
  //   },
  // });
  // const res: any = await result;
  const edgeModel: any = (lf.value as LogicFlow).getEdgeModelById(edgeData.id);
  selectedElement.value = edgeModel;
  // 聚焦该元素
  (lf.value as LogicFlow)?.container?.focus();
};
// 打印数据
const router = useRouter();
const handlePrintData = () => {
  const data = (lf.value as LogicFlow)?.getGraphData();
  localStorage.setItem("flowData", JSON.stringify(data));
  // router.push({
  //   path: "/graph/flow",
  // });
};
// 获取当前视图中心点坐标
const getViewCenter = () => {
  const containerSize: any = container.value?.getBoundingClientRect();
  const x = containerSize.left + containerSize.width / 2;
  const y = containerSize.top + containerSize.height / 2;
  return (lf.value as LogicFlow)?.getPointByClient(x, y);
};
// 放大
const handleZoom = (type: boolean | number) => {
  const centerPoint = getViewCenter();
  const zoomSize = (lf.value as LogicFlow)?.graphModel.transformModel.SCALE_X;
  if (type === true) {
    type = zoomSize * 1.1;
  } else if (type === false) {
    type = zoomSize / 1.1;
  }
  (lf.value as LogicFlow)?.zoom(type, [
    centerPoint.canvasOverlayPosition.x,
    centerPoint.canvasOverlayPosition.y,
  ]);
};
// 更新节点文本
const updateNodeText = (id: string, text: string, updateElement?: boolean) => {
  const nodeModel: any = (lf.value as LogicFlow)?.getNodeModelById(id);
  if (nodeModel.type === "text") {
    // nodeModel.updateText(text);
  } else {
    // const properties = nodeModel.getProperties() || {};
    // nodeModel.updateProperties({ ...properties, text: text });
    nodeModel.setProperty("text", text);
    // console.log("updateNodeText", text);
    // setInterval(() => {
    //   nodeModel.setProperty("text", Date.now().toString());
    //   console.log("updateNodeText", Date.now().toString());
    // }, 3000);
  }
  if (updateElement) {
    selectedElement.value = deepClone(nodeModel);
  }
};
// 冻结历史记录
const historyLock = ref(false);
watch(historyLock, (newValue) => {
  if (newValue) {
    console.log("history:lock");
    setTimeout(() => {
      historyLock.value = false;
    }, 500);
  }
});
// 历史记录变化
function historyChangeHandler(args: any) {
  console.log("history:change", args);
  emit("history:change", args);
  // // 查找element
  // if (!args.data.redoAble) {
  //   return;
  // }
  const undos = args.data.undos;
  const lastUndo = undos[undos.length - 1];
  const nodes = deepClone(lastUndo.nodes);
  for (const node of nodes) {
    // 获取node的text
    // if (node.properties.text) {
    //   const text = node.properties.text;
    //   updateNodeText(node.id, text);
    // }
    // if (node.properties) {
    //   const element = (lf.value as LogicFlow).getNodeModelById(node.id);
    //   element?.updateProperties({
    //     ...node.properties,
    //   });
    //   if (args.data.redos && args.data.redos.length > 0) {
    //     // 删除undos倒数第二个节点
    //     undos.splice(undos.length - 1, 1);
    //   }
    // }
  }

  // // 更新选中的元素
  if (!selectedElement.value) {
    return;
  }
  let element: any;
  if (selectedElement.value.type === "polyline") {
    element = (lf.value as LogicFlow)?.getEdgeModelById(
      selectedElement.value.id
    );
  } else {
    element = (lf.value as LogicFlow)?.getNodeModelById(
      selectedElement.value.id
    );
  }
  if (element) {
    selectedElement.value = deepClone(element);
  } else {
    selectedElement.value = null;
  }
}
//
// 监听属性面板改变
function propertyChangeHandler(data: any) {
  if (historyLock.value) {
    return;
  }
  const { key, value, id, type } = data;
  let element: any;
  if (type === "polyline") {
    element = (lf.value as LogicFlow)?.getEdgeModelById(id);
    if (key === "text") {
      element.updateText(value);
    } else {
      const properties = element.getProperties() || {};
      properties[key] = value;
      element.setProperties(properties);
      // element.setProperty(key, value);
    }
  } else if (type === "customText") {
    element = (lf.value as LogicFlow)?.getNodeModelById(id);
    if (key === "text") {
      element.updateText(value);
    } else {
      element.setProperty(key, value);
    }
  } else {
    element = (lf.value as LogicFlow)?.getNodeModelById(id);
    element.setProperty(key, value);
    if (
      type === "myCustomGroup" &&
      (key === "borderWidth" || key === "borderColor")
    ) {
      // 更新子节点里lane的property
      const children = element.children;
      children.forEach((child: any) => {
        const childElement = (lf.value as LogicFlow)?.getNodeModelById(child);
        if (childElement.type === "lane") {
          childElement.setProperty(key, value);
        }
      });
    }
  }
}
// 监听属性面板显示隐藏
watch(
  () => showPropPanel.value,
  () => {
    const { miniMap } = (lf.value as LogicFlow)?.extension;
    miniMap.hide();
  }
);

async function initChar() {
  lf.value = new LogicFlow({
    container: container.value as HTMLElement,
    allowResize: true,
    grid: {
      size: 20,
      visible: props.editable ? true : false,
      type: "mesh",
      config: {
        color: "#000000",
        thickness: 0.6,
      },
    },
    stopZoomGraph: false,
    stopScrollGraph: true,
    metaKeyMultipleSelected: true,
    nodeTextEdit: props.editable,
    edgeTextEdit: props.editable,
    edgeType: "polyline", // "bezier"
    keyboard: {
      enabled: true,
      shortcuts: [
        {
          keys: ["delete", "backspace"],
          callback: async () => {
            const elements = (lf.value as LogicFlow).getSelectElements(true);
            (lf.value as LogicFlow).clearSelectElements();
            elements.edges.forEach((edge) =>
              (lf.value as LogicFlow).deleteEdge(edge.id)
            );
            elements.nodes.forEach((node) =>
              (lf.value as LogicFlow).deleteNode(node.id)
            );
          },
        },
        // 复制
        {
          keys: ["ctrl+c", "cmd+c"],
          callback: () => {
            // (lf.value as LogicFlow).copy();
            console.log(lf.value.getSelectElements);
            const elements = (lf.value as LogicFlow).getSelectElements(true);
            if (!elements || (!elements.nodes && !elements.edges)) {
              return;
            }
            console.log("复制", elements);
            if (elements && elements.nodes && elements.nodes.length === 1) {
              const node = elements.nodes[0];
              if (node.type === "lane" || node.type === "myCustomGroup") {
                return;
              }
            }
            lf.value.extension.clipboard = elements;
          },
        },
        // 粘贴
        {
          keys: ["ctrl+v", "cmd+v"],
          callback: () => {
            // (lf.value as LogicFlow).paste();
            const elements = lf.value.extension.clipboard;
            if (!elements || (!elements.nodes && !elements.edges)) {
              return;
            }
            console.log("粘贴", elements);
            const { nodes, edges } = elements;
            const idMap = {};
            const newElementIds = [];
            const newElements = {
              nodes: [],
              edges: [],
            };
            if (nodes && nodes.length > 0) {
              newElements.nodes = nodes.map((node) => {
                const newNode = deepClone(node);
                const newId = getRandomString(9);
                newElementIds.push(newId);
                idMap[node.id] = newId;
                newNode.id = newId;
                newNode.x += 20;
                newNode.y += 20;
                lf.value.addNode(newNode);
                return newNode;
              });
            }
            if (edges && edges.length > 0) {
              newElements.edges = edges.map((edge) => {
                // const newEdge = deepClone(edge);
                const newId = getRandomString(9);
                newElementIds.push(newId);
                const newEdge = {
                  sourceNodeId: idMap[edge.sourceNodeId] || edge.sourceNodeId,
                  targetNodeId: idMap[edge.targetNodeId] || edge.targetNodeId,
                  id: newId,
                  type: "polyline",
                  targetAnchorId: edge.targetAnchorId,
                  sourceAnchorId: edge.sourceAnchorId,
                  properties: {
                    ...edge.properties,
                  },
                  text: {
                    value: edge.text?.value || "",
                  },
                };

                lf.value.addEdge(newEdge);
                return newEdge;
              });
              lf.value.extension.clipboard = null;
            }
          },
        },
      ],
    },
    isSilentMode: !props.editable,
    snapline: true,
    plugins: [
      Control,
      Menu,
      SelectionSelect,
      DndPanel,
      MiniMap,
      Snapshot,
      DynamicGroup,
      Dagre,
    ],
    pluginsOptions: {
      miniMap: {
        isShowHeader: false,
        isShowCloseIcon: false,
        width: 120,
        height: 80,
        showEdge: true,
      },
    },
    idGenerator: function (type: string) {
      return `${type.slice(0, 1)}_${getRandomString(9)}`;
    },
  });
  // 设置连线样式
  lf.value.setTheme({
    baseEdge: {
      stroke: "#1b7fff",
      strokeWidth: 2,
    },
  });
  if (props.editable) {
    // 组件面板
    lf.value.setPatternItems([
      {
        label: "选区",
        icon: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAAH6ji2bAAAABGdBTUEAALGPC/xhBQAAAOVJREFUOBGtVMENwzAIjKP++2026ETdpv10iy7WFbqFyyW6GBywLCv5gI+Dw2Bluj1znuSjhb99Gkn6QILDY2imo60p8nsnc9bEo3+QJ+AKHfMdZHnl78wyTnyHZD53Zzx73MRSgYvnqgCUHj6gwdck7Zsp1VOrz0Uz8NbKunzAW+Gu4fYW28bUYutYlzSa7B84Fh7d1kjLwhcSdYAYrdkMQVpsBr5XgDGuXwQfQr0y9zwLda+DUYXLaGKdd2ZTtvbolaO87pdo24hP7ov16N0zArH1ur3iwJpXxm+v7oAJNR4JEP8DoAuSFEkYH7cAAAAASUVORK5CYII=",
        callback: () => {
          (lf.value as LogicFlow).openSelectionSelect();
          toggleLaneLock(true);
          // (lf.value as LogicFlow).once('selection:selected', () => {
          //   (lf.value as LogicFlow).closeSelectionSelect();
          // });
        },
      },
      {
        type: "start",
        label: "开始",
        properties: {
          width: 40,
          height: 40,
          minWidth: 40,
          minHeight: 40,
          text: "开始",
        },
        icon: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAAH6ji2bAAAABGdBTUEAALGPC/xhBQAAAnBJREFUOBGdVL1rU1EcPfdGBddmaZLiEhdx1MHZQXApraCzQ7GKLgoRBxMfcRELuihWKcXFRcEWF8HBf0DdDCKYRZpnl7p0svLe9Zzbd29eQhTbC8nv+9zf130AT63jvooOGS8Vf9Nt5zxba7sXQwODfkWpkbjTQfCGUd9gIp3uuPP8bZ946g56dYQvnBg+b1HB8VIQmMFrazKcKSvFW2dQTxJnJdQ77urmXWOMBCmXM2Rke4S7UAW+/8ywwFoewmBps2tu7mbTdp8VMOkIRAkKfrVawalJTtIliclFbaOBqa0M2xImHeVIfd/nKAfVq/LGnPss5Kh00VEdSzfwnBXPUpmykNss4lUI9C1ga+8PNrBD5YeqRY2Zz8PhjooIbfJXjowvQJBqkmEkVnktWhwu2SM7SMx7Cj0N9IC0oQXRo8xwAGzQms+xrB/nNSUWVveI48ayrFGyC2+E2C+aWrZHXvOuz+CiV6iycWe1Rd1Q6+QUG07nb5SbPrL4426d+9E1axKjY3AoRrlEeSQo2Eu0T6BWAAr6COhTcWjRaYfKG5csnvytvUr/WY4rrPMB53Uo7jZRjXaG6/CFfNMaXEu75nG47X+oepU7PKJvvzGDY1YLSKHJrK7vFUwXKkaxwhCW3u+sDFMVrIju54RYYbFKpALZAo7sB6wcKyyrd+aBMryMT2gPyD6GsQoRFkGHr14TthZni9ck0z+Pnmee460mHXbRAypKNy3nuMdrWgVKj8YVV8E7PSzp1BZ9SJnJAsXdryw/h5ctboUVi4AFiCd+lQaYMw5z3LGTBKjLQOeUF35k89f58Vv/tGh+l+PE/wG0rgfIUbZK5AAAAABJRU5ErkJggg==",
      },
      {
        type: "task",
        label: "任务",
        text: "",
        properties: {
          width: 80,
          height: 40,
          minWidth: 80,
          minHeight: 40,
          text: "",
        },
        icon: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACQAAAAkCAYAAADhAJiYAAAAAXNSR0IArs4c6QAAAn5JREFUWEftlz1oFGEQhp/ZiJ1gZWNhEHO7RJGghT8IxsZCGxEEIRYW4k8h2BgtIjuHAZFYKGKhYqeFWNiIIhYeiKARsTrZPRMNiFqIjXUuo99xkcvlbrO53cgRst3dft+8z74zO9+s0GWXdBkPK0ALZWTFoY4dKozaem+avoUCdHJ/epqvE6My2Wpvy5T5aveBoU7E0u4ReBypHG5ePw8oCG2/Cc/TBs6ybqbKzk+X5W1jjHlABTUVCIFSrLIvi2C7vb7ay7/xBw2KFRVd3kC9amtXw1XgR/PTLplDLo2e8CsK5WajSJ/agAe3gN3u/1glVV/LnDJf7QvQa8LRSigPnXhB7ZDAdWBDDVIYjkMZS1NzmYEKoV0U4YoT82B7VdglVoNZBXwTOB2pPEkD49ZkBqoHeQ9sAz4DG91/Bi9mejgzcUkmA7Ve52IC1FSkMpUb0Ca1/h4oNwjeiFXOzf4OivbGjB3tgEwoV0LZkhtQvW5qPUrgVKRyp1F8Ng0JDv3ra7mkLG19pFm3PIHqNXQWCIDxWOVCGjdarcnsUKDmzh13/sy50jbC5n2ZgXy1V8Ae4JnBuMBedzgC12KV804wUDs+k/Dai1COQ3mUy1vmF+03xhqDgxWVp77aXeCEA4xVDtRFat08IY0/Y5V1+QCpfQAG3LjgQcnAueJA7sUqDsx1X3em9ScAvYtVhnMBapiR5uhVYfOEysfFFnfmGqo9VdGOYIwAW4HXAiORSmmxMLk41Ilo0p5cHMoTalFAgdpJg9tups4TokWsQYRjcSgPGu+1+wyyJYaphW/VWNuOnH7RhsyW5kPRg+/N08KsAalm4P/h1gpQWpe7LmV/ADLMjjSL8OkbAAAAAElFTkSuQmCC",
      },
      // {
      //   type: "bpmn:serviceTask",
      //   label: "系统任务",
      //   text: "系统任务",
      //   icon: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABMAAAATCAYAAAEFVwZaAAAABGdBTUEAALGPC/xhBQAAAqlJREFUOBF9VM9rE0EUfrMJNUKLihGbpLGtaCOIR8VjQMGDePCgCCIiCNqzCAp2MyYUCXhUtF5E0D+g1t48qAd7CCLqQUQKEWkStcEfVGlLdp/fm3aW2QQdyLzf33zz5m2IsAZ9XhDpyaaIZkTS4ASzK41TFao88GuJ3hsr2pAbipHxuSYyKRugagICGANkfFnNh3HeE2N0b3nN2cgnpcictw5veJIzxmDamSlxxQZicq/mflxhbaH8BLRbuRwNtZp0JAhoplVRUdzmCe/vO27wFuuA3S5qXruGdboy5/PRGFsbFGKo/haRtQHIrM83bVeTrOgNhZReWaYGnE4aUQgTJNvijJFF4jQ8BxJE5xfKatZWmZcTQ+BVgh7s8SgPlCkcec4mGTmieTP4xd7PcpIEg1TX6gdeLW8rTVMVLVvb7ctXoH0Cydl2QOPJBG21STE5OsnbweVYzAnD3A7PVILuY0yiiyDwSm2g441r6rMSgp6iK42yqroI2QoXeJVeA+YeZSa47gZdXaZWQKTrG93rukk/l2Al6Kzh5AZEl7dDQy+JjgFahQjRopSxPbrbvK7GRe9ePWBo1wcU7sYrFZtavXALwGw/7Dnc50urrHJuTPSoO2IMV3gUQGNg87IbSOIY9BpiT9HV7FCZ94nPXb3MSnwHn/FFFE1vG6DTby+r31KAkUktB3Qf6ikUPWxW1BkXSPQeMHHiW0+HAd2GelJsZz1OJegCxqzl+CLVHa/IibuHeJ1HAKzhuDR+ymNaRFM+4jU6UWKXorRmbyqkq/D76FffevwdCp+jN3UAN/C9JRVTDuOxC/oh+EdMnqIOrlYteKSfadVRGLJFJPSB/ti/6K8f0CNymg/iH2gO/f0DwE0yjAFO6l8JaR5j0VPwPwfaYHqOqrCI319WzwhwzNW/aQAAAABJRU5ErkJggg==",
      // },
      {
        type: "condition",
        label: "条件判断",
        text: "",
        properties: {
          width: 56,
          height: 56,
          minWidth: 56,
          minHeight: 56,
        },
        icon: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACQAAAAkCAYAAADhAJiYAAAAAXNSR0IArs4c6QAAAzZJREFUWEftlzts1EAQhv+5Iy2i5SGR4nIXiEiqgJDooaFMGiiAUEAgiDfiETwmPER4BBFIKHgV0CQlDfRIIFIRFLg9rogQjxbRhmS4NXbw+dY+PygixDZeeXdnPv+zM7smLLFGS4wH/x5QgWVNnrBZKz0veFVl+pxF9UwKlViuAjgZABhWTKfSQqUGKlkyAUKP6/iL+1ztPAWTyqbeNFCpgOpgCL3KokntvGRLDwQTWaASA4XBeGpkhUoE1Azmb0DFBooLkxUqFlBSmCxQTYHSwqSFigSKA9POUhRCtwYgwVSZqRJM9yQbPRQoDkygFv3mCKlBcaGMQLFgWMRVYhrAS7e/BUCn7iumBttxoBoWFVmYAMtx4Ct6/jAULblOhGMC2BUmrhtz14vgRsWm41HhM62vA+pgKfwEProw/cqi8aDBAsv6PDADwZSyaaPpeChZ8gaE7nmgo8r0vgGK5TCAEf1+GdA2w1T15tQBtdsyIILbAD4pprVGZ7b0QXAfwEPF1Gecw/KgZmMPCHuVRbpf19ZdkpULc/jqBIFwqGzRaBjQVhE814O5Fqz6cJa+GSTfAcETAGOK6UAI0F0A/SDsVBY9Dc5pG5RNuTxeu0Dbyha9MAIVWJbngbcAWk3x1YucNK/tWQDTiqkrBEjb6CSgZCoDvn06Ow90VZl+GIFch7sEeKT7YVBeFkZt6rD09ycNAbvLTI/9H2VOe5YLtQvgYCSUl/aCKRDeOUYFG/Rm1l1T2tdlMDCkmM4HFQ4tjEWWywScjoLy0t9vNCzd/TACXKkwnTGFO/roYBkGcCIKyikD9XfqhjQPKHNNMQWvvYtsTQ/XdltuiuBIFJTpS713dXuGMFK26GjU/KZAenGRZZSAg0mhAmG6U2EaiIJxykCzCd54iUVX7X1xoQJhuqeY9sfxFRtIGyuxjAFwDIeVBFfRP+chMK6Y+uPAJFLIp5Q+g/RZZIQKKHNLMTn7L25LpJAPavEHUSuVy+GZHltYwPbFmwKQ6ocxFZAbviEA50K+/KJicgpr0pYayIHy/xh6nkPuUHHBMgFpJ60sK1pqD92fA2Znmb7HdW6alxkoi/P/QGnU+wUk1a80hMtHXAAAAABJRU5ErkJggg==",
      },
      {
        type: "customText",
        label: "文本",
        text: "文本",
        icon: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACQAAAAkCAYAAADhAJiYAAAAAXNSR0IArs4c6QAAAM1JREFUWEftlSESAjEMRX8ckiOgWCQCBQZuwt4kN4GbgAGFQLIojoDEhVmD2p0fYEXFr+lMf5r8vmSmhsKWFeYHMsQ6IkIixAgwXTM0GKGpx86ALUvYpQewv7vVmbvpllUeJwDLTNKOmHPjtsrcTRuaeIxHwLyHwKE9N2DTpb+A68PtOaihvmQzj3UAH0M3t2OmcF9MmpAM/YpZLWPkREiEGAGma4ZEiBFgenEz1BquPC7t3rgt2AOY/vdvzwp8q8sQIyZCIsQIML24GXoD/SNrJVQTy/MAAAAASUVORK5CYII=",
      },
      {
        type: "end",
        label: "结束",
        text: "",
        properties: {
          width: 40,
          height: 40,
          minWidth: 40,
          minHeight: 40,
          text: "",
        },
        icon: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAAH6ji2bAAAABGdBTUEAALGPC/xhBQAAA1BJREFUOBFtVE1IVUEYPXOf+tq40Y3vPcmFIdSjIorWoRG0ERWUgnb5FwVhYQSl72oUoZAboxKNFtWiwKRN0M+jpfSzqJAQclHo001tKkjl3emc8V69igP3znzfnO/M9zcDcKT67azmjYWTwl9Vn7Vumeqzj1DVb6cleQY4oAVnIOPb+mKAGxQmKI5CWNJ2aLPatxWa3aB9K7/fB+/Z0jUF6TmMlFLQqrkECWQzOZxYGjTlOl8eeKaIY5yHnFn486xBustDjWT6dG7pmjHOJd+33t0iitTPkK6tEvjxq4h2MozQ6WFSX/LkDUGfFwfhEZj1Auz/U4pyAi5Sznd7uKzznXeVHlI/Aywmk6j7fsUsEuCGADrWARXXwjxWQsUbIupDHJI7kF5dRktg0eN81IbiZXiTESic50iwS+t1oJgL83jAiBupLDCQqwziaWSoAFSeIR3P5Xv5az00wyIn35QRYTwdSYbz8pH8fxUUAtxnFvYmEmgI0wYXUXcCCSpeEVpXlsRhBnCEATxWylL9+EKCAYhe1NGstUa6356kS9NVvt3DU2fd+Wtbm/+lSbylJqsqkSm9CRhvoJVlvKPvF1RKY/FcPn5j4UfIMLn8D4UYb54BNsilTDXKnF4CfTobA0FpoW/LSp306wkXM+XaOJhZaFkcNM82ASNAWMrhrUbRfmyeI1FvRBTpN06WKxa9BK0o2E4Pd3zfBBEwPsv9sQBnmLVbLEIZ/Xe9LYwJu/Er17W6HYVBc7vmuk0xUQ+pqxdom5Fnp55SiytXLPYoMXNM4u4SNSCFWnrVIzKG3EGyMXo6n/BQOe+bX3FClY4PwydVhthOZ9NnS+ntiLh0fxtlUJHAuGaFoVmttpVMeum0p3WEXbcll94l1wM/gZ0Ccczop77VvN2I7TlsZCsuXf1WHvWEhjO8DPtyOVg2/mvK9QqboEth+7pD6NUQC1HN/TwvydGBARi9MZSzLE4b8Ru3XhX2PBxf8E1er2A6516o0w4sIA+lwURhAON82Kwe2iDAC1Watq4XHaGQ7skLcFOtI5lDxuM2gZe6WFIotPAhbaeYlU4to5cuarF1QrcZ/lwrLaCJl66JBocYZnrNlvm2+MBCTmUymPrYZVbjdlr/BxlMjmNmNI3SAAAAAElFTkSuQmCC",
      },
      {
        type: "myCustomGroup",
        label: "泳道图",
        // text: {
        //   editable: false
        // },
        properties: {
          width: poolDefaultConfig.width,
          height: poolDefaultConfig.height,
          minWidth: 200,
          minHeight: 400,
          borderColor: poolDefaultConfig.borderColor,
          // text: '',
          // borderWidth: 0
        },
        icon: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACQAAAAkCAYAAADhAJiYAAACEUlEQVRYhe2Xv24UMRCHv1kuIUIC0QVBAQ0VAvICVEgRF1EgGhoUJN6BFglegT4IQkNBS4qUSJRBCB6BIKVKlAKFP3c/5F1fOB2217vZ0LC/5nT22PONPWuP6dWr1zHLQtNfeCwoAHFNxm3EOcRc2dJOzs/YjK8YG4gtE3x5+rf7QWL6FWDNxGL5L4jeSk+AIbAZGhwDugK8wTDEOvAB2ANOtIQYA6cQS8B94DlwC/icBSTjhokF4C2wepTlmJXBnGBVxgPg0Wx/ERm36H8/dgnjaKQyyAPgasgkvGViUG4WjID5LpkEI6vmDW5/LIcczA9g2Sdgnb77/pN1hlYF6oL81QTIJaH7zC97sNDWyn97P4Hzvm0nkQYTfZsanw1UeKh1idcRuxLIjDPAKwcucbfmKHG6aMazmF1qsOvbBd6nZjfjkqpYD+psve6k8rJueQeWOBCLavTCIVve4TlInfh1QN5TFCbLtomygGYdxWC6gMoGmjiqg5m2PXagf6H/C6jNtjUGUsMSrSlUDGgyTdD9EaHGMz4ygOzw4osWZG2grKKY935H+UDVJel0PeXEQ+37lRynbKfAhv50/xTqD95lJt5RlHfTTcTLVAkrcdZXBqeBh5EgqxIWlgT3gG0TL4K+Q43+1bGCWJuqHruRMUIMTWw2fXW4UnM58xk0yYdYzv15BsEGsNVpkL169coV8Bu1uXtuw2oGmwAAAABJRU5ErkJggg==",
      },
      {
        type: "image",
        label: "图片",
        text: {
          editable: false,
        },
        properties: {
          width: 100,
          height: 40,
          minWidth: 100,
          minHeight: 40,
          text: "",
          borderWidth: 0,
        },
        icon: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACQAAAAkCAYAAADhAJiYAAAACXBIWXMAAAsTAAALEwEAmpwYAAAE7mlUWHRYTUw6Y29tLmFkb2JlLnhtcAAAAAAAPD94cGFja2V0IGJlZ2luPSLvu78iIGlkPSJXNU0wTXBDZWhpSHpyZVN6TlRjemtjOWQiPz4gPHg6eG1wbWV0YSB4bWxuczp4PSJhZG9iZTpuczptZXRhLyIgeDp4bXB0az0iQWRvYmUgWE1QIENvcmUgNy4xLWMwMDAgNzkuYTg3MzFiOSwgMjAyMS8wOS8wOS0wMDozNzozOCAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczpkYz0iaHR0cDovL3B1cmwub3JnL2RjL2VsZW1lbnRzLzEuMS8iIHhtbG5zOnBob3Rvc2hvcD0iaHR0cDovL25zLmFkb2JlLmNvbS9waG90b3Nob3AvMS4wLyIgeG1sbnM6eG1wTU09Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9tbS8iIHhtbG5zOnN0RXZ0PSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvc1R5cGUvUmVzb3VyY2VFdmVudCMiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIDIzLjAgKFdpbmRvd3MpIiB4bXA6Q3JlYXRlRGF0ZT0iMjAyNS0xMi0wMlQxMTo0ODowOSswODowMCIgeG1wOk1vZGlmeURhdGU9IjIwMjUtMTItMDJUMTc6MzA6MDIrMDg6MDAiIHhtcDpNZXRhZGF0YURhdGU9IjIwMjUtMTItMDJUMTc6MzA6MDIrMDg6MDAiIGRjOmZvcm1hdD0iaW1hZ2UvcG5nIiBwaG90b3Nob3A6Q29sb3JNb2RlPSIzIiB4bXBNTTpJbnN0YW5jZUlEPSJ4bXAuaWlkOmQ3OTRkZDgzLWNhZjEtMTA0Zi1iZjFlLWRkMmYyNDEzNzk5YyIgeG1wTU06RG9jdW1lbnRJRD0ieG1wLmRpZDpkNzk0ZGQ4My1jYWYxLTEwNGYtYmYxZS1kZDJmMjQxMzc5OWMiIHhtcE1NOk9yaWdpbmFsRG9jdW1lbnRJRD0ieG1wLmRpZDpkNzk0ZGQ4My1jYWYxLTEwNGYtYmYxZS1kZDJmMjQxMzc5OWMiPiA8eG1wTU06SGlzdG9yeT4gPHJkZjpTZXE+IDxyZGY6bGkgc3RFdnQ6YWN0aW9uPSJjcmVhdGVkIiBzdEV2dDppbnN0YW5jZUlEPSJ4bXAuaWlkOmQ3OTRkZDgzLWNhZjEtMTA0Zi1iZjFlLWRkMmYyNDEzNzk5YyIgc3RFdnQ6d2hlbj0iMjAyNS0xMi0wMlQxMTo0ODowOSswODowMCIgc3RFdnQ6c29mdHdhcmVBZ2VudD0iQWRvYmUgUGhvdG9zaG9wIDIzLjAgKFdpbmRvd3MpIi8+IDwvcmRmOlNlcT4gPC94bXBNTTpIaXN0b3J5PiA8L3JkZjpEZXNjcmlwdGlvbj4gPC9yZGY6UkRGPiA8L3g6eG1wbWV0YT4gPD94cGFja2V0IGVuZD0iciI/PiojG9MAAALBSURBVFiF7dc/iJxFGMfxzzOrJjGaI+CBnApJIQTtRJAUFpoqKGJpIwHxH6IgQjhU8LQxxIiFjUQCKUREERGstEmjjYiiVocBC+MftBANJvdv50nxvnu3htt7b88DU+wPdt/ZeWee+c7zZ4aNzHQlqfzfAJdrAtSlCVCXJkBduuKArtro5c1znhZewvQ2rnlWOnruFR+PDSQ8l2G6cAx/dI7fWAvJbZmejDDLVoC4RXVGcQznVzmDLd04ab90j7Bv1JCuHAos1toCZPO8Zg+loI7Jk2qEpcbS+uryULZQkU1rNx5aWTSV1Qeqc1KzrVibMGjEoC9XPRprI7cGtKrW+B04tXyBSDOKWak/vN9BM5MSTcc40d182Td7+134IUKtPd/3i9rvUQdW1lk52q/+JlfatIeyEsW8dCiutdOys9GTFiiDwK7pJhzGMs7gt2Sp/b09IRvST9oqW5pn1z7DntmNpyI8G8y04VrCe4WTUfyd1ULEaKixTurMtRAU/PWh4f0eEE4Hr0l9vIETwXeRjvTSF9LxEqY0nlpXY3koNInav9iEqexa7X8seR77M3wU6YVM8y3rTBSHMj2K+5IUfhy1xlgeGtRsrmjKeoe9yckMbws3VI7iYcwPTfsF7+BB6bTmCNmzPUBtGbdk908/4puoHsfnPe4tvI4LI6b/iXdRS9i7LUCtbhRezeoTYVp4U3gAX/2bfu2TSa3UdDHTP5l6o4xvNocyguRwDXOR7srwbaTZLD6NPrVdfJD0g1xPzZFxGeZIdQFFC5M4kemJ5HrhFF4Wfo7ajNroNI5CNF7qvP26gFaCKXyNW/Fr4Rm8X1nYxPwhKhnFDvkfPJTVl4q7WwsL+KyGO3FQh+vX0WKEA5rD8/yoQRsCXX2dF/uL3soVtws7cWSsm3J9LUtzo17G5L99hyZAXZoAdWkC1KVLJ8LvTjypTkUAAAAASUVORK5CYII=",
      },
    ]);

    // 右键菜单
    // const menu = lf.value.getExtension("menu");
    (lf.value.extension.menu as Menu)?.setMenuConfig({
      nodeMenu: [
        {
          text: "删除",
          callback(node: any) {
            (lf.value as LogicFlow).deleteNode(node.id);
          },
        },
        {
          text: "复制",
          callback(node: any) {
            if (node.type === "lane" || node.type === "myCustomGroup") {
              ElMessage.warning("泳道节点不支持复制操作");
              return;
            }
            (lf.value as LogicFlow).cloneNode(node.id);
            // (lf.value as LogicFlow).addNode(node);
          },
        },
        {
          text: "编辑",
          callback(node: any) {
            selectedElement.value = deepClone(node);
          },
        },
      ], // 覆盖默认的节点右键菜单
      edgeMenu: [
        {
          text: "删除",
          callback(edge: any) {
            (lf.value as LogicFlow).deleteEdge(edge.id);
          },
        },
        {
          text: "编辑",
          callback(edge: any) {
            selectedElement.value = deepClone(edge);
          },
        },
      ], // 删除默认的边右键菜单
      graphMenu: false, // 覆盖默认的边右键菜单，与false表现一样
    });
  }

  const { control, miniMap } = (lf.value as LogicFlow).extension;
  // console.log("control", control);
  (control as Control).removeItem("zoom-in");
  (control as Control).removeItem("zoom-out");
  (control as Control).removeItem("reset");
  (control as Control).removeItem("undo");
  (control as Control).removeItem("redo");
  if (props.editable) {
    (control as Control).addItem({
      key: "undo",
      iconClass: "lf-control-undo",
      title: "撤销",
      text: "上一步",
      onClick: (lf: LogicFlow) => {
        lf.undo();
        historyLock.value = true;
        triggerChildUpdate();
      },
    });
    (control as Control).addItem({
      key: "redo",
      iconClass: "lf-control-redo",
      title: "重做",
      text: "下一步",
      onClick: (lf: LogicFlow) => {
        lf.redo();
        historyLock.value = true;
        triggerChildUpdate();
      },
    });
  }
  (control as Control).addItem({
    key: "zoom-in",
    iconClass: "lf-control-zoomIn",
    title: "放大",
    text: "放大",
    onClick: (lf: LogicFlow) => {
      handleZoom(true);
    },
  });
  (control as Control).addItem({
    key: "zoom-out",
    iconClass: "lf-control-zoomOut",
    title: "缩小",
    text: "缩小",
    onClick: (lf: LogicFlow) => {
      handleZoom(false);
    },
  });
  (control as Control).addItem({
    key: "reset",
    iconClass: "lf-control-fit",
    title: "恢复流程原有尺寸",
    text: "还原",
    onClick: (lf: LogicFlow) => {
      handleZoom(1);
    },
  });
  // 居中
  (control as Control).addItem({
    key: "center",
    iconClass: "flow-to-center",
    title: "将流程图居中显示",
    text: "居中",
    onClick: (lf: LogicFlow) => {
      lf.translateCenter();
    },
  });
  // 缩略图
  (control as Control).addItem({
    key: "mini-map",
    iconClass: "flow-navigation",
    title: "视图导航",
    text: "导航",
    onClick: (lf: LogicFlow, ev: MouseEvent) => {
      let target = ev.target as HTMLElement;
      if (target.tagName != "DIV") {
        target = target.parentElement as HTMLElement;
      }
      const targetSize = target.getBoundingClientRect();
      const position = lf.getPointByClient(
        targetSize.left + targetSize.width - (miniMap as any).width,
        targetSize.bottom
      );
      if ((miniMap as any).isShow) {
        (miniMap as MiniMap).hide();
      } else {
        (miniMap as MiniMap).show(
          position.domOverlayPosition.x,
          position.domOverlayPosition.y + 8
        );
      }
    },
  });
  // 导出图片
  // 判断是否为safari浏览器
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  if (!isSafari) {
    (control as Control).addItem({
      key: "snapshot",
      iconClass: "flow-export",
      title: "导出为图片",
      text: "导出",
      onClick: (lf: LogicFlow) => {
        hideTextTag();
        // 将所有的svg内的text标签隐藏
        lf.getSnapshot("流程图", {
          fileType: "jpg",
          quality: 0.92,
          backgroundColor: "#fff",
        });
      },
    });
  }
  if (props.editable) {
    (control as Control).addItem({
      key: "layout",
      iconClass: "flow-layout",
      title: "一键美化，自动布局",
      text: "美化",
      onClick: (lf: LogicFlow) => {
        // 如果有myCustomGroup节点，则不允许自动布局
        const nodes = lf.graphModel?.nodes;
        if (nodes && nodes.some((item: any) => item.type === "myCustomGroup")) {
          ElMessage.warning("请删除所有泳道节点后再进行自动布局");
          return;
        }
        openLayoutConfig();
      },
    });
  }
  register(
    {
      type: "task",
      component: TaskNode,
    },
    lf.value
  );
  register(
    {
      type: "start",
      component: StartNode,
    },
    lf.value
  );
  register(
    {
      type: "end",
      component: EndNode,
    },
    lf.value
  );
  register(
    {
      type: "condition",
      component: ConditionNode,
    },
    lf.value
  );
  // 图片节点
  register(
    {
      type: "image",
      component: ImageNode,
    },
    lf.value
  );
  // 注册自定义节点
  lf.value.register({
    type: "customText",
    view: CustomTextNode,
    model: CustomTextNodeModel,
  });
  // 注册自定义边
  lf.value.register({
    type: "polyline",
    model: CustomPolylineModel,
    view: CustomPolyline,
  });
  // 注册自定义组
  lf.value.register({
    type: "myCustomGroup",
    model: CustomGroupModel,
    view: CustomGroup,
  });
  // 注册泳道
  lf.value.register({
    type: "lane",
    model: CustomLaneModel,
    view: CustomLane,
  });
  lf.value.on("graph:rendered", ({ graphModel }) => {
    flowId.value = graphModel.flowId!;
  });
  let groupResizing = false;
  let groupResizeTimer: any = null;
  let laneTimer = null;
  lf.value.on("node:resize", (params) => {
    console.log("node:resize", params.model.type);
    const { model, data, preData } = params;
    const currWidth = data.properties.width;
    const preWidth = preData.properties.width;
    const currX = data.x;
    const preX = preData.x;
    let direction = "left";
    let targetChild = null;
    if (
      (currWidth > preWidth && currX > preX) ||
      (currWidth < preWidth && currX < preX)
    ) {
      direction = "right";
    } else {
      direction = "left";
    }
    if (data && data.type === "myCustomGroup") {
      groupResizing = true;
      if (groupResizeTimer) {
        clearTimeout(groupResizeTimer);
      }
      groupResizeTimer = setTimeout(() => {
        groupResizing = false;
      }, 300);
      // 获取children
      // 判断应该操作左边的lane还是右边的lane
      let childrenWidth = 0;
      // 计算宽度变化
      const widthChange = currWidth - preWidth;
      const children = model.children;
      children.forEach((child) => {
        console.log(child);
        const childModel = lf.value.graphModel.getNodeModelById(child);
        if (!childModel) {
          return;
        }
        if (childModel.type === "lane") {
          console.log("setHeight", model._height);
          childModel.updateAttributes({
            height: model._height - poolDefaultConfig.titleHeight,
            y: model.y + poolDefaultConfig.titleHeight / 2,
          });
          // 更新properties里的width和height
          childModel.setProperty(
            "height",
            model._height - poolDefaultConfig.titleHeight
          );
          if (direction === "left") {
            // 查找x轴最小的节点
            if (!targetChild || childModel.x < targetChild.x) {
              targetChild = childModel;
            }
          } else if (direction === "right") {
            // 找到x轴最大的节点
            if (!targetChild || childModel.x > targetChild.x) {
              targetChild = childModel;
            }
          }
          childrenWidth += childModel.properties.width;
        } else {
          if (!childModel.properties.originSize) {
            // 首次缩放时记录子节点原始大小
            childModel.setProperty("originSize", {
              width: childModel.width,
              height: childModel.height,
            });
          }
          // 强制重置子节点大小为原始值
          childModel.updateAttributes({
            width: childModel.properties.originSize.width,
            height: childModel.properties.originSize.height,
          });
        }
      });
      if (targetChild) {
        // 更新targetChild的宽度
        let targetChildWidth = targetChild.width + widthChange;
        if (targetChildWidth < poolDefaultConfig.minWidth) {
          targetChildWidth = poolDefaultConfig.minWidth;
          const groupWidth =
            childrenWidth - targetChild.width + poolDefaultConfig.minWidth;
          model.setProperty("width", groupWidth);
          model.updateAttributes({
            x:
              direction === "left"
                ? data.x - (groupWidth - data.properties.width) / 2
                : data.x + (groupWidth - data.properties.width) / 2,
          });
        }
        // debugger
        targetChild.updateAttributes({
          // x: direction === 'left' ? targetChild.x - widthChange / 2 : targetChild.x + widthChange / 2,
          x:
            direction === "left"
              ? model.x - model.properties.width / 2 + targetChildWidth / 2
              : model.x + model.properties.width / 2 - targetChildWidth / 2,
        });
        targetChild.setProperty("width", targetChildWidth);
      }
    } else if (data && data.type === "lane") {
      const children = model.children;
      children.forEach((child) => {
        const childModel = lf.value.graphModel.getNodeModelById(child);
        if (!childModel.properties.originSize) {
          // 首次缩放时记录子节点原始大小
          childModel.setProperty("originSize", {
            width: childModel.width,
            height: childModel.height,
          });
        }
        // 强制重置子节点大小为原始值
        childModel.updateAttributes({
          width: childModel.properties.originSize.width,
          height: childModel.properties.originSize.height,
        });
      });
      console.log(model);
      // 获取父节点
      const parentModel = lf.value.graphModel.getNodeModelById(
        data.properties.parentId
      );
      console.log(
        "parentModel",
        parentModel.y,
        parentModel.properties.height / 2,
        model.properties.height / 2,
        poolDefaultConfig.titleHeight
      );
      // model.updateAttributes({ height: parentModel._height - poolDefaultConfig.titleHeight, y: parentModel.y + poolDefaultConfig.titleHeight / 2 })
      model.updateAttributes({
        y:
          parentModel.y -
          parentModel.properties.height / 2 +
          model.properties.height / 2 +
          poolDefaultConfig.titleHeight,
      });
      // 设置相邻lane的宽度和位置
      setAdjacentLaneSize(model, parentModel, direction, groupResizing);
      if (laneTimer) {
        clearTimeout(laneTimer);
      }
      laneTimer = setTimeout(() => {
        setAdjacentLaneSize(model, parentModel, direction);
      }, 200);
    }
    // throw new Error("Function not implemented.");
  });
  // 监听鼠标进入和离开事件
  lf.value?.on("node:mouseenter", (data) => {
    // 获取node
    if (data.data.type === "myCustomGroup") {
      const node = lf.value?.getNodeModelById(data.data.id);
      // 设置悬浮状态
      if (window.groupMouseLeaveTimer) {
        clearTimeout(window.groupMouseLeaveTimer);
      }
      node.setProperty("hover", true);
    }
  });
  lf.value?.on("node:mouseleave", (data) => {
    if (data.data.type === "myCustomGroup") {
      window.groupMouseLeaveTimer = setTimeout(() => {
        const node = lf.value?.getNodeModelById(data.data.id);
        node.setProperty("hover", false);
      }, 500);
    }
  });
  lf.value.on("node:delete", ({ data, model }) => {
    console.log("node:delete", data);
    if (data && data.type === "lane") {
      const groupModel = lf.value?.getNodeModelById(model.properties.parentId);
      if (!groupModel) {
        return;
      }
      groupModel?.removeChild(data.id);
      console.log("groupModel after removeChild", groupModel);
      // 查找右侧的lane节点，调整位置
      const children = groupModel.children;
      for (let i = 0; i < children.length; i++) {
        const childModel = lf.value.graphModel.getNodeModelById(children[i]);
        if (childModel.type === "lane" && childModel.x > model.x) {
          childModel.updateAttributes({
            x: childModel.x - model.properties.width, // 10为lane节点间隔
          });
          // 更新泳道内节点位置
          const laneChildren = childModel.children;
          for (let j = 0; j < laneChildren.length; j++) {
            const laneChildModel = lf.value.graphModel.getNodeModelById(
              laneChildren[j]
            );
            laneChildModel.updateAttributes({
              x: laneChildModel.x - model.properties.width,
            });
            updateEdge(laneChildModel);
          }
        }
      }
      calcLaneGroupWidth(groupModel);
    }
  });
  lf.value.on("selection:selected", ({ data, model }) => {
    // 关闭选取
    (lf.value as LogicFlow).closeSelectionSelect();
    toggleLaneLock(false);
  });
  lf.value.on("selection:drop", (params) => {
    // 获取选中的节点
    const selecteElements = lf.value?.getSelectElements();
    console.log("selecteElements", selecteElements);
    const selectedNodes = selecteElements.nodes;
    const hasLane = selectedNodes.some((node) => node.type === "lane");
    const hasGroup = selectedNodes.some(
      (node) => node.type === "myCustomGroup"
    );
    if (hasLane && !hasGroup) {
      // 清空选中
      (lf.value as LogicFlow).clearSelectElements();
    }
  });
  await lf.value?.render(props.flowData);
  setTimeout(() => {
    (lf.value as LogicFlow).graphModel.resize();
    lf.value?.translateCenter();
  }, 50);
  console.log("lf", lf.value);
  (lf.value as LogicFlow).graphModel.transformModel.setZoomMiniSize(0.1);
  // 更新节点数据
  // node1.setProperty("progress", (progress + 10) % 100);
  if (props.editable) {
    const { eventCenter } = lf.value.graphModel;
    eventCenter.on("node:click", (args) => {
      const nodeModel: any = (lf.value as LogicFlow).getNodeModelById(
        args.data.id
      );
      selectedElement.value = deepClone(nodeModel);
      // 聚焦该元素
      (lf.value as LogicFlow)?.container?.focus();
    });
    eventCenter.on("node:dbclick", (args) => {
      handleNodeClick(args.data);
    });
    eventCenter.on("edge:click", (args) => {
      handleEdgeClick(args.data);
    });
    eventCenter.on("text:update", (args) => {
      if (args.data?.type !== "polyline") {
        updateNodeText(args.data.id, args.data.text, true);
      } else {
        // 获取
        const edgeModel: any = (lf.value as LogicFlow).getEdgeModelById(
          args.data.id
        );
        selectedElement.value = deepClone(edgeModel);
      }
    });
    eventCenter.on("history:change", (args) => {
      historyChangeHandler(args);
    });
    eventCenter.on("blank:click", (args) => {
      selectedElement.value = null;
    });
    eventCenter.on("blank:mousemove", (args) => {
      (lf.value as LogicFlow)?.container?.focus();
    });
  }
  const gridPath = document.querySelector(".lf-grid svg defs pattern path");
  if (gridPath) {
    gridPath.setAttribute("stroke-width", "0.1");
  }
  setTimeout(() => {
    // (lf.value as LogicFlow).graphModel.fitView();
    (lf.value as LogicFlow).graphModel.resize();
    lf.value?.translateCenter();
  }, 150);
  triggerChildUpdate();
}
const mounted = ref(false);
onMounted(() => {
  setTimeout(() => {
    mounted.value = true;
  }, 250);
});
// 获取流程图数据
function getData() {
  return (lf.value as LogicFlow).getGraphData();
}
// 监听delete键
function handleDelete() {
  if (selectedElement.value) {
    console.log("delete selectedElement", selectedElement);
  }
}
let initTimer = null;
// 监听flowData变化，更新图
watch(
  () => props.flowData,
  (newVal, oldVal) => {
    // console.log('change', lf.value);
    if (!lf.value) {
      clearTimeout(initTimer);
      initTimer = setTimeout(() => {
        initChar();
      }, 50);
    } else {
      lf.value.render(newVal);
      // console.log('update flow');
      setTimeout(() => {
        lf.value?.translateCenter();
      }, 100);
    }
  },
  { immediate: true }
);
// onMounted(() => {
//   // 监听delete键
//   window.addEventListener('keydown', (e) => {
//     console.log(e);
//     if (e.key === 'Delete') {
//       handleDelete();
//     }
//   });
// });
function hideTextTag() {
  const textTag = container.value.querySelectorAll(
    ".lf-graph .lf-node text.lf-element-text[transform], .lf-graph .lf-node text.lf-text-disabled[transform]"
  );
  textTag.forEach((tag) => {
    tag.style.display = "none";
  });
  console.log("textTag", textTag);
}
function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
// 泳道图，根据泳道计算总宽度
function calcLaneGroupWidth(poolModel: any) {
  if (!poolModel) {
    return;
  }
  const children = poolModel.children;
  let leftChild = null;
  let rightChild = null;
  for (let i = 0; i < children.length; i++) {
    const childModel = lf.value.graphModel.getNodeModelById(children[i]);
    if (childModel.type === "lane") {
      if (!leftChild || childModel.x < leftChild.x) {
        leftChild = childModel;
      }
      if (!rightChild || childModel.x > rightChild.x) {
        rightChild = childModel;
      }
    }
  }
  const width =
    rightChild.x +
    rightChild.properties.width / 2 -
    (leftChild.x - leftChild.properties.width / 2);
  poolModel.setProperty("width", width);
  poolModel.updateAttributes({
    x: leftChild.x - leftChild.properties.width / 2 + width / 2,
  });
}
// 泳道图，设置相邻泳道宽度
function setAdjacentLaneSize(
  model: any,
  parentModel: any,
  direction: string,
  groupResize?: boolean
) {
  let adjacentLane = null;
  const children = parentModel.children;
  const leftLane = [];
  const rightLane = [];
  for (let i = 0; i < children.length; i++) {
    const childModel = lf.value.graphModel.getNodeModelById(children[i]);
    if (childModel.id !== model.id) {
      if (childModel.x < model.x) {
        leftLane.push(childModel);
      } else if (childModel.x > model.x) {
        rightLane.push(childModel);
      }
    }
  }
  // 更新父节点高度
  const newParentHeight =
    model.properties.height + poolDefaultConfig.titleHeight;
  const oldParentHeight = parentModel.properties.height;
  const oldParentY = parentModel.y;
  if (!groupResize) {
    parentModel.setProperty("height", newParentHeight);
    // 更新父节点y
    parentModel.updateAttributes({
      y: parentModel.y + (newParentHeight - oldParentHeight) / 2,
    });
  }
  if (!groupResize) {
    // 更新左侧泳道高度
    if (leftLane.length > 0) {
      for (let i = 0; i < leftLane.length; i++) {
        const laneModel = leftLane[i];
        laneModel.setProperty("height", model.properties.height);
        // 更新泳道y
        laneModel.updateAttributes({
          y: model.y,
        });
      }
    }
    // 更新右侧泳道的高度
    if (rightLane.length > 0) {
      for (let i = 0; i < rightLane.length; i++) {
        const laneModel = rightLane[i];
        laneModel.setProperty("height", model.properties.height);
        // 泳道y
        laneModel.updateAttributes({
          y: model.y,
        });
      }
    }
  }
  if (direction === "left" && leftLane.length > 0) {
    // 查找x最大的泳道
    adjacentLane = leftLane.sort((a, b) => b.x - a.x)[0];
  }
  if (direction === "right" && rightLane.length > 0) {
    // 查找x最小的泳道
    adjacentLane = rightLane.sort((a, b) => a.x - b.x)[0];
  }
  if (adjacentLane) {
    // 设置相邻泳道宽度
    // 左侧
    if (direction === "left") {
      const widthDiff =
        model.x -
        model.properties.width / 2 -
        (adjacentLane.x + adjacentLane.properties.width / 2);
      console.log("widthDiff", widthDiff);
      adjacentLane.setProperty(
        "width",
        adjacentLane.properties.width + widthDiff
      );
      adjacentLane.updateAttributes({
        x: adjacentLane.x + widthDiff / 2,
      });
    } else if (direction === "right") {
      // 右侧
      const widthDiff =
        adjacentLane.x -
        adjacentLane.properties.width / 2 -
        (model.x + model.properties.width / 2);
      console.log("widthDiff", widthDiff, adjacentLane.x, model.x);
      adjacentLane.setProperty(
        "width",
        adjacentLane.properties.width + widthDiff
      );
      adjacentLane.updateAttributes({
        x: adjacentLane.x - widthDiff / 2,
      });
    }
    // adjacentLane.width = model.x - adjacentLane.x
  } else {
  }
  if (!groupResize) {
    calcLaneGroupWidth(parentModel);
  }
}
// 更新边
const updateEdge = (node: any) => {
  // console.log("更新边");
  const graph = lf.value!.graphModel;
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
      // refreshEdge(edgeModel);
    }

    if (edgeModel.targetNodeId === nodeId) {
      const anchors = graph.getNodeModelById(nodeId).anchors;
      for (let i = 0; i < anchors.length; i++) {
        if (anchors[i].id === edge.targetAnchorId) {
          edgeModel.updateEndPoint(anchors[i]);
          break;
        }
      }
      // refreshEdge(edgeModel);
    }
  });
};
function fitView() {
  (lf.value as LogicFlow)?.graphModel?.fitView();
}
provide("editable", props.editable);
defineExpose({
  getData,
  fitView,
  getLf: function () {
    return lf.value;
  },
});
</script>

<template>
  <div class="flow-box" style="width: 100%; height: 100%; position: relative">
    <div
      class="flow-container"
      ref="container"
      :style="{ opacity: mounted ? 1 : 0 }"
    ></div>
    <TeleportContainer v-if="flowId" :flow-id="flowId" />
    <!--    <el-button v-if="edit" class="data-button" @click="handlePrintData" type="primary" size="small"> 保存 </el-button>-->
    <div v-if="showPropPanel && editable" class="prop-panel">
      <div class="prop-panel-header">
        <span>属性设置面板</span>
        <!--        <el-icon style="font-size: 18px; cursor: pointer" @click="showPropPanel = false">-->
        <!--          <close />-->
        <!--        </el-icon>-->
      </div>
      <div class="prop-panel-body">
        <nodePropForm
          :element="selectedElement"
          @property-change="propertyChangeHandler"
        />
      </div>
      <el-tooltip content="关闭设置面板" placement="top">
        <div class="closePropPanelButton" @click="showPropPanel = false">
          <el-icon style="font-size: 18px; cursor: pointer">
            <arrow-right />
          </el-icon>
        </div>
      </el-tooltip>
    </div>
    <el-tooltip v-else-if="editable" content="打开设置面板" placement="top">
      <div class="openPropPanelButton" @click="showPropPanel = true">
        <el-icon style="font-size: 18px; cursor: pointer">
          <arrow-left />
        </el-icon>
      </div>
    </el-tooltip>
  </div>
</template>

<style scoped lang="scss">
.flow-box {
  position: relative;
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
.flow-container {
  flex-grow: 1;
  height: 100%;
  overflow: hidden;
  &:focus {
    outline: none !important;
  }
}
.prop-panel {
  flex-grow: 0;
  width: 300px;
  height: 100%;
  flex-shrink: 0;
  background-color: #fff;
  border-left: 1px solid #dcdcdc;
  box-shadow: 0 0 8px 2px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
  .closePropPanelButton {
    position: absolute;
    top: 120px;
    left: 0px;
    border: 1px solid #dcdcdc;
    //background: #efefef;
    padding: 3px 0;
    border-radius: 0 6px 6px 0;
    background-color: var(--el-color-primary-light-9);
  }
  .prop-panel-header {
    height: 42px;
    line-height: 42px;
    padding: 3px 16px;
    font-size: 14px;
    font-weight: 600;
    color: #333;
    border-bottom: 1px solid #dcdcdc;
    background-color: #fafafa;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .prop-panel-body {
    padding: 16px;
    width: 100%;
  }
}
:deep(.lf-control-item) {
  i[class^="flow"] {
    font-size: 16px;
    font-weight: 600;
    line-height: 16px;
    height: 16px;
    color: #000;
    width: 16px;
    &.flow-to-center {
      font-size: 18px;
      line-height: 18px;
    }
  }
  i[class^="lf-control"] {
    width: 16px;
    height: 16px;
    line-height: 16px;
    &.lf-control-fit {
      background-image: url("./image/resize.png");
    }
  }
}
.data-button {
  position: absolute;
  top: 8px;
  left: 100px;
}
.zoom-in-button {
  position: absolute;
  top: 8px;
  left: 50px;
}
:deep(.lf-graph) {
  text {
    //font-size: 12px;
  }
  .lf-node {
    text.lf-element-text[transform] {
      opacity: 0;
      display: none;
    }
    text.lf-text-disabled[transform] {
      //opacity: 0;
      display: none;
    }
  }
}
.openPropPanelButton {
  position: absolute;
  right: 0;
  top: 120px;
  border: 1px solid #dcdcdc;
  background-color: var(--el-color-primary-light-9);
  padding: 3px 0;
  border-radius: 6px 0 0 6px;
}

.lf-dnd-shape {
  background-size: contain;
}

.lf-control-move {
  background-image: url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAACNiR0NAAAAAXNSR0IArs4c6QAAAKJJREFUOE/tld0NgCAMhI/NdDJ1MtlMOQIE+QfxzSZEg83ntT1UAFgAbOYKLw61J83y94v3QsGuQgaBazMNwA+MulXrIQfKHBdve8iBPl46A0h1DtoDZHlcftC/NjS0Fbgb89csKWcDj1YglVFlGMMl50q1x3ZoKCnodNtMN3akumcoNcvo558Az8QJsGr41U7ZJauWCtlYQsOgFexvoKlcJt2i9jtU9QFt2QAAAABJRU5ErkJggg==");
}

.lf-control-add {
  background-image: url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABQAAAAUCAYAAACNiR0NAAAAAXNSR0IArs4c6QAAAMZJREFUOE/FlFESgjAMRJeTqSdTToaeDN2O2wkloWTsjP2E8Pq6CZ0weE2DebDAB4B7YoMbgGdbb4ErgPlTQHBvLQBeXq2AVwAsykTAb0JDD8hnZyLYmEaG2TxpykzrEVvDLLCyIkPmyU3skoU2dxv8F6A6qfBts+wpitwZw6NRslm7QE2/zbB077tkKzNruwGynhAu/i2cv5+aIgMegRbDgAJHY8PGXBz73Ry2M+UBexfGLkP7QTS8EbTeUpnbpWdY3g8HvgGE0DMVMaLiBgAAAABJRU5ErkJggg==");
}
:deep(.lane-add-button) {
  circle {
    transition:
      fill 0.2s ease,
      stroke 0.2s ease;
  }
  &:hover {
    circle {
      stroke: #409eff; /* 悬浮时边框变蓝色 */
    }
  }
}
:deep(.custom-pool-lane),
:deep(.custom-pool-group) {
  text.lf-text-disabled {
    display: none;
  }
}
:deep(.lf-dndpanel) {
  @media (max-width: 1440px) {
    transform: scale(0.9);
    transform-origin: left top;
  }
  @media (max-width: 1280px) {
    transform: scale(0.8);
    transform-origin: left top;
  }
}
</style>
