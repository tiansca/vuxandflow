import { dynamicGroup } from "@logicflow/extension";
import { h  } from '@logicflow/core';
import { poolDefaultConfig } from "./flow";

export class CustomLane extends dynamicGroup.view {
  constructor(props) {
    super(props);
  }

  render() {
    // 1. 先调用父类的 render，获取原生动态组的 DOM 结构（保留拖动/缩放）
    const superNode = super.render();
    
    // 2. 获取节点的属性（标题内容、位置、大小等）
    const { model } = this.props;
    const { x, y, width, height, properties } = model;
    // 从自定义属性中取标题（也可固定默认值）
    const groupTitle = properties.text || "";
    const color = properties.color !== undefined ? properties.color : poolDefaultConfig.color;
    const backgroundColor = properties.backgroundColor !== undefined ? properties.backgroundColor : poolDefaultConfig.backgroundColor;
    const borderColor = properties.borderColor !== undefined ? properties.borderColor : poolDefaultConfig.borderColor;
    const borderWidth = properties.borderWidth !== undefined ? properties.borderWidth : poolDefaultConfig.borderWidth;

    // 3. 构建标题的虚拟 DOM 节点（基于 LogicFlow 的 h 函数）
    const titleGroup = h(
      "g",
      {
        // 容器定位：基于分组中心，贴顶部（y 轴偏移 = 分组中心 - 半高）
        transform: `translate(${x - width/2}, ${y - height/2})`,
        pointerEvents: "none", // 不遮挡分组交互
      },
      [
        // 2.1 标题背景 rect（宽度撑满分组，贴顶部）
        h("rect", {
          x: 0,          // 相对于 g 容器的 x（0 = 分组左边缘）
          y: 0,          // 相对于 g 容器的 y（0 = 分组上边缘）
          width: width,  // 宽度 = 分组宽度（撑满）
          height: 30, // 高度适配文字
          rx: 2,         // 圆角
          ry: 2,
          fill: backgroundColor,
          stroke: borderColor,
          "stroke-width": borderWidth,
        }),
        // 2.2 标题文字 text（居中显示在 rect 内）
        h("text", {
          x: width / 2,  // 水平居中（分组宽度的一半）
          y: 30 / 2 + 2, // 垂直居中（rect 高度的一半）
          "font-size": 14,
          fill: color,
          "text-anchor": "middle", // 文本水平居中
          "dominant-baseline": "middle", // 文本垂直居中
          lengthAdjust: "spacingAndGlyphs",
        }, groupTitle),
      ]
    );

    // 5. 合并原生节点、标题节点和按钮节点（返回数组）
    superNode.props.class += ' custom-pool-lane';
    return [superNode, titleGroup];
  }
}

export class CustomLaneModel extends dynamicGroup.model {
  initNodeData(data) {
    super.initNodeData(data);
    this.properties = {
      ...this.properties,
      autoToFront: true,
      transformWithContainer: true,
      isShowAnchor: true,
      autoResize: true,
      minWidth: 100,
      minHeight: 80,
      isCollapsed: false, // 关键：初始化折叠状态，避免undefined导致的逻辑异常
      groupId: data.id || this.id,
      resizable: true,
      draggable: false,
    };
    this.children = this.properties.children || [];
    this.collapsible = false
    // this.allowResize = true;
    this.resizable = true
    this.autoResize = true;
    this.draggable = false
  }

  getNodeStyle() {
    const style = super.getNodeStyle();
    const { bodyBackgroundColor, borderColor, borderWidth, lock } = this.properties;
    return {
      ...style,
      stroke: borderColor !== undefined ? borderColor : poolDefaultConfig.borderColor,
      // strokeDasharray: this.properties.collapsed ? "5 5" : "3 3", // 适配折叠状态
      strokeWidth: borderWidth !== undefined ? borderWidth : poolDefaultConfig.borderWidth,
      fill: lock ? 'none' : (bodyBackgroundColor !== undefined ? bodyBackgroundColor : poolDefaultConfig.backgroundColor)
      // fill: 'none' // 这样写组节点就不能拖动和选中了
    };
  }

  // 新增：折叠/展开方法（避免调用不存在的方法导致异常）
  // toggleCollapse() {
  //   const isCollapsed = !this.properties.isCollapsed;
  //   // this.properties.isCollapsed = false;
    
  //   // 避免循环触发autoResize
  //   this.properties.autoResize = false;
  //   // 显示/隐藏子节点
  //   this.children.forEach((id) => {
  //     const node = this.graphModel.getNodeModelById(id);
  //     if (node) node.setProperty("hidden", isCollapsed);
  //   });
  //   // 恢复autoResize
  //   this.properties.autoResize = true;
    
  //   this.setAttributes({ strokeDasharray: isCollapsed ? "5 5" : "3 3" });
  //   this.setAttributes({ isCollapsed: true });
  //   // this.graphModel.requestUpdate();
  // }

  addChild(nodeId) {
    if (this.children.includes(nodeId)) return; // 避免重复添加
    this.children.push(nodeId);
    this.properties.children = this.children;
    const nodeModel = this.graphModel.getNodeModelById(nodeId);
    // 查找父节点
    const groupModel = this.graphModel.getNodeModelById(this.properties.parentId);
    if (groupModel) {
      groupModel.children.forEach((id) => {
        const childNodeModel = this.graphModel.getNodeModelById(id);
        if (childNodeModel && childNodeModel.id !== this.id) {
          childNodeModel.removeChild(nodeId);
        }
      })
    }
    if (nodeModel) {
      nodeModel.setProperty("groupId", this.id);
      // 折叠状态下新增子节点直接隐藏
      if (this.properties.collapsed) {
        nodeModel.setProperty("hidden", true);
      }
    }
  }

  removeChild(nodeId) {
    const prevLength = this.children.length;
    this.children = this.children.filter((id) => id !== nodeId);
    this.properties.children = this.children
    if (prevLength === this.children.length) return; // 无变化则返回
    
    const nodeModel = this.graphModel.getNodeModelById(nodeId);
    if (nodeModel) {
      nodeModel.setProperty("groupId", "");
      nodeModel.setProperty("hidden", false);
    }
  }
}
  