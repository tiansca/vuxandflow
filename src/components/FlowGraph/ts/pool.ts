import { dynamicGroup } from "@logicflow/extension";
import { h  } from '@logicflow/core';
import { poolDefaultConfig } from "./flow";


// 先定义 SVG 图标转 DataURL 的工具函数（避免直接嵌入大段 SVG 字符串）
const svgToDataUrl = (svgString) => {
  return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgString)))}`;
};

// 定义左右按钮的 SVG 图标
const leftLaneSvg = `<?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg t="1765330432738" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="10338" xmlns:xlink="http://www.w3.org/1999/xlink" width="24" height="24">
  <path d="M810.666667 93.866667h-85.333334c-89.6 0-162.133333 72.533333-162.133333 162.133333v221.866667H332.8l72.533333-72.533334c12.8-12.8 12.8-34.133333 0-46.933333s-34.133333-12.8-46.933333 0l-128 128c-4.266667 4.266667-4.266667 8.533333-8.533333 8.533333 0 4.266667-4.266667 8.533333-4.266667 12.8s0 8.533333 4.266667 12.8c0 4.266667 4.266667 8.533333 8.533333 8.533334l128 128c4.266667 4.266667 12.8 8.533333 21.333333 8.533333s17.066667-4.266667 21.333334-8.533333c12.8-12.8 12.8-34.133333 0-46.933334l-72.533334-72.533333h230.4V768c0 89.6 72.533333 162.133333 162.133334 162.133333h85.333333c89.6 0 162.133333-72.533333 162.133333-162.133333V256c4.266667-89.6-68.266667-162.133333-157.866666-162.133333zM904.533333 768c0 51.2-42.666667 93.866667-93.866666 93.866667h-85.333334c-51.2 0-93.866667-42.666667-93.866666-93.866667V256c0-51.2 42.666667-93.866667 93.866666-93.866667h85.333334c51.2 0 93.866667 42.666667 93.866666 93.866667v512z" p-id="10339"></path>
  <path d="M341.333333 861.866667H256c-76.8 0-136.533333-64-136.533333-136.533334V298.666667c0-76.8 64-136.533333 136.533333-136.533334h85.333333c17.066667 0 34.133333-12.8 34.133334-34.133333s-17.066667-34.133333-34.133334-34.133333H256C145.066667 93.866667 51.2 187.733333 51.2 298.666667v426.666666c0 110.933333 89.6 204.8 204.8 204.8h85.333333c17.066667 0 34.133333-12.8 34.133334-34.133333s-17.066667-34.133333-34.133334-34.133333z" p-id="10340"></path>
</svg>`;

const rightLaneSvg = `<?xml version="1.0" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg t="1765330432738" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="10338" xmlns:xlink="http://www.w3.org/1999/xlink" width="24" height="24">
  <g transform="scale(-1, 1) translate(-1024, 0)">
    <path d="M810.666667 93.866667h-85.333334c-89.6 0-162.133333 72.533333-162.133333 162.133333v221.866667H332.8l72.533333-72.533334c12.8-12.8 12.8-34.133333 0-46.933333s-34.133333-12.8-46.933333 0l-128 128c-4.266667 4.266667-4.266667 8.533333-8.533333 8.533333 0 4.266667-4.266667 8.533333-4.266667 12.8s0 8.533333 4.266667 12.8c0 4.266667 4.266667 8.533333 8.533333 8.533334l128 128c4.266667 4.266667 12.8 8.533333 21.333333 8.533333s17.066667-4.266667 21.333334-8.533333c12.8-12.8 12.8-34.133333 0-46.933334l-72.533334-72.533333h230.4V768c0 89.6 72.533333 162.133333 162.133334 162.133333h85.333333c89.6 0 162.133333-72.533333 162.133333-162.133333V256c4.266667-89.6-68.266667-162.133333-157.866666-162.133333zM904.533333 768c0 51.2-42.666667 93.866667-93.866666 93.866667h-85.333334c-51.2 0-93.866667-42.666667-93.866666-93.866667V256c0-51.2 42.666667-93.866667 93.866666-93.866667h85.333334c51.2 0 93.866667 42.666667 93.866666 93.866667v512z" p-id="10339"></path>
    <path d="M341.333333 861.866667H256c-76.8 0-136.533333-64-136.533333-136.533334V298.666667c0-76.8 64-136.533333 136.533333-136.533334h85.333333c17.066667 0 34.133333-12.8 34.133334-34.133333s-17.066667-34.133333-34.133334-34.133333H256C145.066667 93.866667 51.2 187.733333 51.2 298.666667v426.666666c0 110.933333 89.6 204.8 204.8 204.8h85.333333c17.066667 0 34.133333-12.8 34.133334-34.133333s-17.066667-34.133333-34.133334-34.133333z" p-id="10340"></path>
  </g>
</svg>`;

// 转换为 DataURL
const leftIconUrl = svgToDataUrl(leftLaneSvg);
const rightIconUrl = svgToDataUrl(rightLaneSvg);

let mouseLeaveTimer = null

export class CustomGroup extends dynamicGroup.view {
  constructor(props) {
    super(props);
    // 初始化悬浮状态
  }

  render() {
    // 1. 调用父类 render 获取原生分组 DOM
    const superNode = super.render();
    
    // 2. 获取分组属性
    const { model } = this.props;
    const { x, y, width, height, properties } = model;
    const groupTitle = properties.text || "";
    const color = properties.color ?? poolDefaultConfig.color;
    const backgroundColor = properties.backgroundColor ?? poolDefaultConfig.backgroundColor;
    const borderColor = properties.borderColor ?? poolDefaultConfig.borderColor;
    const borderWidth = properties.borderWidth ?? poolDefaultConfig.borderWidth;

    // this.handleFocus = () => {
    //   debugger
    // };

    // 3. 构建标题节点
    const titleGroup = h(
      "g",
      {
        transform: `translate(${x - width/2}, ${y - height/2})`,
        pointerEvents: "none",
      },
      [
        h("rect", {
          x: 0,
          y: 0,
          width: width,
          height: 30,
          rx: 2,
          ry: 2,
          fill: backgroundColor,
          stroke: borderColor,
          "stroke-width": borderWidth,
        }),
        h("text", {
          x: width / 2,
          y: 30 / 2 + 1,
          "font-size": 16,
          'font-weight': 'bold',
          fill: color,
          "text-anchor": "middle",
          "dominant-baseline": "middle",
          lengthAdjust: "spacingAndGlyphs",
        }, groupTitle),
      ]
    );

    // // 4. 构建悬浮触发区域（覆盖整个分组，用于监听鼠标事件）
    // const hoverTrigger = h(
    //   "rect",
    //   {
    //     x: x - width/2,
    //     y: y - height/2,
    //     width: width,
    //     height: height,
    //     fill: "transparent", // 透明背景，不遮挡原有样式
    //     pointerEvents: "auto", // 开启鼠标事件监听
    //     // 鼠标移入：显示按钮
    //     // onmouseenter: () => {
    //     //   // 获取nodeModel
    //     //   model.setProperties({ hover: true });
    //     //   // this.props.graph.refresh(); // 刷新画布触发重新渲染
    //     // },
    //     // // 鼠标移出：隐藏按钮
    //     // onmouseleave: () => {
    //     //   // this.isHover = false;
    //     //   mouseLeaveTimer = setTimeout(() => {
    //     //     model.setProperties({ hover: false });
    //     //   }, 500);
    //     //   // this.props.graph.refresh(); // 刷新画布触发重新渲染
    //     // },
    //   }
    // );

    // 5. 构建泳道添加按钮组（根据悬浮状态控制显示）
    const buttonGroup = h(
      "g",
      {
        // 居中定位
        transform: `translate(${x - 31}, ${y - height/2 - 30})`,
        pointerEvents: properties?.hover ? "auto" : "none", // 隐藏时禁用交互
        opacity: properties?.hover ? 1 : 0, // 核心：悬浮时显示（opacity:1），否则隐藏（opacity:0）
        transition: "opacity 0.2s ease", // 过渡动画，更丝滑,
        onmouseenter: () => {
          // 获取nodeModel
          if (window.groupMouseLeaveTimer) {
            clearTimeout(window.groupMouseLeaveTimer);
          }
        },
        // 鼠标移出：隐藏按钮
        onmouseleave: () => {
          // this.isHover = false;
          window.groupMouseLeaveTimer = setTimeout(() => {
            model.setProperty('hover', false)
          }, 800);
          // this.props.graph.refresh(); // 刷新画布触发重新渲染
        },
      },
      [
        // 左侧添加泳道按钮
        h("g", {
          class: "lane-add-button left-lane-btn",
          cursor: "pointer",
          onclick: () => {
            // 调用model的addChildLeft方法
            model.addChildLeft();
            console.log("在左侧添加泳道", console.log(model.addChildLeft));
            // 替换为你的左侧添加泳道逻辑
          },
          onmouseover: (e) => {
            e.target.parentNode.querySelector('circle').setAttribute('fill', '#e8f4ff');
          },
          onmouseout: (e) => {
            e.target.parentNode.querySelector('circle').setAttribute('fill', '#ffffff');
          }
        }, [
          h("title", {}, "在左侧添加泳道"),
          h("circle", {
            cx: 12,
            cy: 12,
            r: 12,
            fill: "#ffffff",
            stroke: borderColor,
            "stroke-width": 1,
          }),
          h("image", {
            x: 5,
            y: 5,
            width: 14,
            height: 14,
            "xlink:href": leftIconUrl,
          }),
        ]),

        // 右侧添加泳道按钮
        h("g", {
          class: "lane-add-button right-lane-btn",
          cursor: "pointer",
          transform: "translate(46, 0)",
          onclick: () => {
            model.addChildRight()
          },
          onmouseover: (e) => {
            e.target.parentNode.querySelector('circle').setAttribute('fill', '#e8f4ff');
          },
          onmouseout: (e) => {
            e.target.parentNode.querySelector('circle').setAttribute('fill', '#ffffff');
          }
        }, [
          h("title", {}, "在右侧添加泳道"),
          h("circle", {
            cx: 12,
            cy: 12,
            r: 12,
            fill: "#ffffff",
            stroke: borderColor,
            "stroke-width": 1,
          }),
          h("image", {
            x: 5,
            y: 5,
            width: 14,
            height: 14,
            "xlink:href": rightIconUrl
          }),
        ]),
      ]
    );

    // 6. 合并所有节点返回
    superNode.props.class += ' custom-pool-group';
    if (properties.editable === false) {
      return [superNode, titleGroup];
    }
    return [superNode, titleGroup, buttonGroup];
  }
}

export class CustomGroupModel extends dynamicGroup.model {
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
      resizable: true
    };
    this.children = this.properties.children || [];
    this.collapsible = false
    // this.allowResize = true;
    this.resizable = true
    this.autoResize = true;
    this.autoToFront = true
  }

  getNodeStyle() {
    const style = super.getNodeStyle();
    const { bodyBackgroundColor, borderColor, borderWidth,  lock} = this.properties;
    return {
      ...style,
      stroke: borderColor !== undefined ? borderColor : poolDefaultConfig.borderColor,
      // strokeDasharray: this.properties.collapsed ? "5 5" : "3 3", // 适配折叠状态
      strokeWidth: borderWidth !== undefined ? borderWidth : poolDefaultConfig.borderWidth,
      fill: lock ? 'none' : (bodyBackgroundColor !== undefined ? bodyBackgroundColor : poolDefaultConfig.backgroundColor)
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
    const nodeModel = this.graphModel.getNodeModelById(nodeId);
    // if (nodeModel.type !== 'lane') {
    //   return
    // }
    this.children.push(nodeId);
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
  // 添加子节点
  addChildLane (childId) {
    super.addChild(childId);
    if (this.properties.children) {
      this.properties.children.push(childId);
    } else {
      this.properties.children = [childId];
    }
  }

  addChildLeft() {
    // 获取父级泳道的高度
    const poolModel = this.graphModel.getElement(this.id)
    const {_height:height, _width: width, y, x} = poolModel
    const laneWidth = this.children?.length ? poolDefaultConfig.width : width
    let childrenLaneCount = 0
    this.children.forEach(elementId => {
      const nodeModel = this.graphModel.getElement(elementId)
      if (!nodeModel) {
        return
      }
      const {type, x:childX} = nodeModel
      if (type !== 'lane') {
        return
      }
      childrenLaneCount++
      // nodeModel.updateAttributes({x: childX+laneWidth})
    })
    
    const {id:laneId} = this.graphModel.addNode({
      type: 'lane',
      properties: {
        width: laneWidth,
        height: height - poolDefaultConfig.titleHeight,
        parentId: this.id,
        borderColor: this.properties.borderColor || poolDefaultConfig.borderColor,
        borderWidth: this.properties.borderWidth || poolDefaultConfig.borderWidth,
      },
      x: childrenLaneCount ? x - (width / 2) - (laneWidth / 2) : x,
      y: y + poolDefaultConfig.titleHeight / 2,
    })
    this.addChild(laneId)
    if (childrenLaneCount > 0) {
      this.setProperty( 'width', this.width + laneWidth)
      this.updateAttributes({ 
        x: this.x - laneWidth / 2
      })
    }
    // this.y = this.y - 60
  }
  addChildRight() {
    // 获取父级泳道的高度
    const poolModel = this.graphModel.getElement(this.id)
    const {_height:height, _width: width, y, x} = poolModel
    const laneWidth = this.children?.length ? poolDefaultConfig.width : width
    let childrenLaneCount = 0
    this.children.forEach(elementId => {
      const nodeModel = this.graphModel.getElement(elementId)
      if (!nodeModel) {
        return
      }
      const {type} = nodeModel
      if (type !== 'lane') {
        return
      }
      childrenLaneCount++
    })
    
    const {id:laneId} = this.graphModel.addNode({
      type: 'lane',
      properties: {
        width: laneWidth,
        height: height - poolDefaultConfig.titleHeight,
        parentId: this.id,
      },
      x: childrenLaneCount ? x + (width / 2) + (laneWidth / 2) : x,
      y: y + poolDefaultConfig.titleHeight / 2,
    })
    this.addChild(laneId)
    if (childrenLaneCount > 0) {
      this.setProperty( 'width', this.width + laneWidth)
      this.updateAttributes({ 
        x: this.x + laneWidth / 2
      })
    }
  }
}
  