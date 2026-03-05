/**
 * This is just a simple version of deep copy
 * Has a lot of edge cases bug
 * If you want to use a perfect deep copy, use lodash's _.cloneDeep
 * @param {Object} source
 * @returns {Object}
 */
export const deepClone = (source: any, hash = new WeakMap()) => {
  function isObject(obj: any) {
    return typeof obj === "object" && obj != null;
  }
  if (!isObject(source)) return source;
  if (hash.has(source)) return hash.get(source);
  const target: any = Array.isArray(source) ? [] : {};
  hash.set(source, target);
  for (const key in source) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      target[key] = deepClone(source[key], hash);
    }
  }
  return target;
};
// 检查最终宽高
export function checkFinalSize(
  text: string,
  fontSize: number,
  lineHeight: number,
  width: number,
  noWrap?: boolean,
  parent?: HTMLElement
) {
  // 处理空字符串情况
  if (!text?.trim()) {
    return { width: 0, height: 0 };
  }

  parent = parent || document.body;

  // 创建临时div元素
  const div = document.createElement("div");
  div.classList.add("calc-size");
  div.style.position = "absolute";
  div.style.display = "inline-block";
  // div.style.visibility = "hidden";
  div.style.whiteSpace = "normal";
  div.style.wordBreak = "break-word";
  div.style.boxSizing = "border-box";
  div.style.padding = "0";
  div.style.margin = "0";
  div.style.border = "none";
  div.style.fontSize =
    typeof fontSize === "number" ? `${fontSize}px` : fontSize;
  div.style.lineHeight = String(lineHeight);
  div.textContent = text;
  if (noWrap) {
    div.style.whiteSpace = "nowrap";
  } else {
    /*overflow-wrap: break-word;
    word-break: break-word;
    white-space: normal; /* 确保不会阻止换行 */
    div.style.overflowWrap = "break-word";
    div.style.wordBreak = "break-word";
    div.style.whiteSpace = "normal";
  }
  // const oldList = parent.querySelectorAll(".calc-size");
  // oldList.forEach((item) => {
  //   parent.removeChild(item);
  // });
  parent.appendChild(div);
  div.style.width = `${width}px`;
  const height = div.offsetHeight;
  parent.removeChild(div);
  return {
    width: width,
    height: height,
  };
}
// 计算文本容器宽高
export function calculateTextContainerSize(
  text: string,
  fontSize: number,
  lineHeight: number,
  aspectRatio: number,
  noWrap?: boolean,
  parent?: HTMLElement
) {
  // 处理空字符串情况
  if (!text?.trim()) {
    return { width: 0, height: 0 };
  }
  parent = parent || document.body;

  // 创建临时div元素
  const div = document.createElement("div");
  div.style.position = "absolute";
  div.style.display = "inline-block";
  div.style.visibility = "hidden";
  div.style.whiteSpace = "normal";
  div.style.wordBreak = "break-word";
  div.style.boxSizing = "border-box";
  div.style.padding = "0";
  div.style.margin = "0";
  div.style.border = "none";
  div.style.fontSize =
    typeof fontSize === "number" ? `${fontSize}px` : fontSize;
  div.style.lineHeight = String(lineHeight);
  div.textContent = text;
  if (noWrap) {
    div.style.whiteSpace = "nowrap";
  } else {
    /*overflow-wrap: break-word;
    word-break: break-word;
    white-space: normal; /* 确保不会阻止换行 */
    div.style.overflowWrap = "break-word";
    div.style.wordBreak = "break-word";
    div.style.whiteSpace = "normal";
  }

  parent.appendChild(div);

  // 测量单行尺寸
  div.style.whiteSpace = "nowrap";
  const singleLineWidth = div.offsetWidth;
  const singleLineHeight = div.offsetHeight;
  const singleLineRatio = singleLineWidth / singleLineHeight;

  // 如果目标宽高比大于等于单行宽高比，直接使用单行尺寸
  if (aspectRatio >= singleLineRatio) {
    parent.removeChild(div);
    return checkFinalSize(
      text,
      fontSize,
      lineHeight,
      singleLineWidth + 6,
      noWrap,
      parent
    );
  }

  // 准备二分查找
  div.style.whiteSpace = "normal";
  let low = 0;
  let high = singleLineWidth;
  let bestWidth = 0;
  let bestHeight = 0;
  let bestDiff = Infinity;
  const maxIterations = 25;
  let iteration = 0;

  while (iteration++ < maxIterations && high - low > 0.5) {
    const mid = (low + high) / 2;
    div.style.width = `${mid}px`;

    const actualWidth = div.offsetWidth;
    const actualHeight = div.offsetHeight;
    const currentRatio = actualWidth / actualHeight;
    const diff = Math.abs(currentRatio - aspectRatio);

    // 记录最接近的尺寸
    if (diff < bestDiff || (diff === bestDiff && actualHeight < bestHeight)) {
      bestDiff = diff;
      bestWidth = actualWidth;
      bestHeight = actualHeight;
    }

    if (currentRatio > aspectRatio) {
      high = mid;
    } else {
      low = mid;
    }
  }
  // 确保没有空白（检查最后一行是否填满）
  div.style.width = `${bestWidth}px`;
  const lines = Math.ceil(div.scrollHeight / singleLineHeight);
  const expectedHeight = lines * singleLineHeight;
  // console.log(expectedHeight);
  // 如果实际高度小于预期高度（有空白），调整高度
  // if (bestHeight > expectedHeight) {
  //   bestHeight = expectedHeight;
  // }
  parent.removeChild(div);
  return checkFinalSize(
    text,
    fontSize,
    lineHeight,
    bestWidth + 6,
    noWrap,
    parent
  );
}
// 计算外切圆的大小
export function calculateCircumcircleDiameter(width: number, height: number) {
  // 计算对角线长度（即外接圆直径）
  const diameter = Math.sqrt(height ** 2 + width ** 2);
  return diameter;
}
// 获取完整文件连接
export const getFileUrl = (filePath: string) => {
  if (!filePath) {
    return "";
  }
  if (filePath.startsWith("http") || filePath.startsWith("https")) {
    return filePath;
  }
  return import.meta.env.VITE_APP_BASE_API + "/files" + filePath;
};
