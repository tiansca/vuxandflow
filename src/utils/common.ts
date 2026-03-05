const hexList: string[] = [];
for (let i = 0; i <= 15; i++) {
  hexList[i] = i.toString(16);
}

export function buildUUID(): string {
  let uuid = "";
  for (let i = 1; i <= 36; i++) {
    if (i === 9 || i === 14 || i === 19 || i === 24) {
      uuid += "-";
    } else if (i === 15) {
      uuid += 4;
    } else if (i === 20) {
      uuid += hexList[(Math.random() * 4) | 8];
    } else {
      uuid += hexList[(Math.random() * 16) | 0];
    }
  }
  return uuid.replace(/-/g, "");
}
// 对象中的数组属性改为json字符串
export const objToJson = function (obj: any) {
  for (const key in obj) {
    if (Array.isArray(obj[key]) === true) {
      obj[key] = JSON.stringify(obj[key]);
    }
  }
  return obj;
};
// 对象中的数组改为逗号拼接的字符串
export const objToString = function (obj: any) {
  for (const key in obj) {
    if (Array.isArray(obj[key]) === true) {
      obj[key] = obj[key].join(",");
    }
  }
  return obj;
};

// 对象深拷贝，递归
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
