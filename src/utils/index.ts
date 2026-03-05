/**
 * Check if an element has a class
 * @param {HTMLElement} ele
 * @param {string} cls
 * @returns {boolean}
 */
export function hasClass(ele: HTMLElement, cls: string) {
  return !!ele.className.match(new RegExp("(\\s|^)" + cls + "(\\s|$)"));
}

/**
 * Add class to element
 * @param {HTMLElement} ele
 * @param {string} cls
 */
export function addClass(ele: HTMLElement, cls: string) {
  if (!hasClass(ele, cls)) ele.className += " " + cls;
}

/**
 * Remove class from element
 * @param {HTMLElement} ele
 * @param {string} cls
 */
export function removeClass(ele: HTMLElement, cls: string) {
  if (hasClass(ele, cls)) {
    const reg = new RegExp("(\\s|^)" + cls + "(\\s|$)");
    ele.className = ele.className.replace(reg, " ");
  }
}

/**
 * 判断是否是外部链接
 *
 * @param {string} path
 * @returns {Boolean}
 */
export function isExternal(path: string) {
  const isExternal = /^(https?:|http?:|mailto:|tel:)/.test(path);
  return isExternal;
}

// 将一个对象的每个属性的首字母转为小写
export function toLowerCaseObjectKeys(obj: any) {
  const newObj: any = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      newObj[key.charAt(0).toLowerCase() + key.slice(1)] = obj[key];
    }
  }
  return newObj;
}

// 设置token
export function setCookie(
  name: string,
  value: string,
  exp = Date.now() + 7 * 24 * 60 * 60 * 1000, // 默认7天后过期
  path = "/",
  domain = "",
  secure = false,
  sameSite = "Lax"
) {
  if (!name) {
    return;
  }
  const encodedValue = encodeURIComponent(value);
  let cookieStr = `${name}=${encodedValue}`;

  // 处理过期时间
  if (exp) {
    const date = new Date();
    date.setTime(exp);
    cookieStr += `; expires=${date.toUTCString()}`;
  }

  // 附加其他属性
  cookieStr += `; path=${path}`;
  if (domain) cookieStr += `; domain=${domain}`;
  if (secure) cookieStr += "; Secure";
  cookieStr += `; SameSite=${sameSite}`;
  document.cookie = cookieStr;
}

// 获取cookie
export function getCookie(name: string): string | null {
  const cookies = document.cookie.split(";");
  for (const cookie of cookies) {
    const [key, value] = cookie.trim().split("=");
    if (key === name) return decodeURIComponent(value);
  }
  return null;
}
