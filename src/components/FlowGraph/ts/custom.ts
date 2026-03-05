import { TextNode, TextNodeModel, PolylineEdgeModel, PolylineEdge } from '@logicflow/core';
import { polylineDefaultConfig, textNodeDefaultConfig } from '@/components/FlowGraph/ts/flow';
// 纯文本，没有边框和背景色
export class CustomTextNodeModel extends TextNodeModel {
  getTextStyle() {
    const style: any = super.getTextStyle();
    style.color = this.properties.color || textNodeDefaultConfig.color; // 绿色文本
    return style;
  }
}
export class CustomTextNode extends TextNode {}

export class CustomPolylineModel extends PolylineEdgeModel {
  getTextStyle() {
    const style: any = super.getTextStyle();
    style.color = this.properties.textColor || polylineDefaultConfig.textColor;
    return style;
  }
  getEdgeStyle() {
    const style = super.getEdgeStyle();
    style.stroke = this.properties.stroke || polylineDefaultConfig.stroke;
    style.strokeWidth = this.properties.strokeWidth || polylineDefaultConfig.strokeWidth;
    const strokeType = this.properties.strokeType || polylineDefaultConfig.strokeType;
    style.strokeDasharray = strokeType === 1 ? '' : '3 3';
    return style;
  }
}
export class CustomPolyline extends PolylineEdge {}
