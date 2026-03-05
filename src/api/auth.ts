import request from "@/utils/request";

class AuthAPI {
  /** 登录 接口*/
  static login(data: LoginData) {
    // const formData = new FormData();
    // formData.append("username", data.username);
    // formData.append("password", data.password);
    // formData.append("captchaKey", data.captchaKey);
    // formData.append("captchaValue", data.captchaValue);
    return request<any, LoginResult>({
      url: "/user/login",
      method: "post",
      data: data,
      // headers: {
      //   "Content-Type": "multipart/form-data",
      // },
    });
  }

  /** 注销 接口*/
  static logout() {
    return request({
      url: "/user/logout",
      method: "get",
    });
  }

  /** 获取验证码 接口*/
  static getCaptcha() {
    return request<any, CaptchaResult>({
      url: "/user/getCaptcha/",
      method: "get",
    });
  }
  // 刷新令牌
  static refreshToken() {
    return request<any, LoginResult>({
      url: "/user/refreshToken",
      method: "get",
    });
  }
  static getWXQrCodeApi(params: any) {
    return request<any, any>({
      url: "/user/getWechatQrcode",
      method: "get",
      params,
    });
  }
  static getQrCodeStatusApi(params: any) {
    return request<any, any>({
      url: "/user/getQrCodeStatus",
      method: "get",
      params,
    });
  }
  // 发送验证码到邮箱
  static sendEmailCodeApi(params: any) {
    return request<any, any>({
      url: "/user/sendVerifyCodeToEmail",
      method: "get",
      params,
    });
  }
  // 注册
  static registerApi(params: any) {
    return request<any, any>({
      url: "/user/register",
      method: "post",
      data: params,
    });
  }
  // 微信登录
  static wechatLoginApi(params: any) {
    return request<any, any>({
      url: "/user/wechatLogin",
      method: "post",
      data: params,
      params: {
        httpSilent: true,
      },
    });
  }
  // 绑定微信
  static bindWechatApi(params: any) {
    return request<any, any>({
      url: "/user/bindWechat",
      method: "post",
      data: params,
      params: {
        httpSilent: true,
      },
    });
  }
  // 通过邮箱检查用户是否存在
  static getUserByEmail(params: any) {
    return request<any, any>({
      url: "/user/findUserByEmail",
      method: "get",
      params,
    });
  }
  // 重置密码
  static resetPasswordApi(params: any) {
    return request<any, any>({
      url: "/user/resetPassword",
      method: "post",
      data: params,
    });
  }
}

export default AuthAPI;

/** 登录请求参数 */
export interface LoginData {
  /** 用户名 */
  username: string;
  /** 密码 */
  password: string;
  /** 验证码缓存key */
  captchaKey: string;
  /** 验证码 */
  captchaValue: string;
}

/** 登录响应 */
export interface LoginResult {
  /** 访问token */
  token?: string;
  /** 过期时间(单位：毫秒) */
  expires?: number;
  /** 刷新token */
  refreshToken?: string;
  /** token 类型 */
  tokenType?: string;
  exp?: number;
}

/** 验证码响应 */
export interface CaptchaResult {
  /** 验证码缓存key */
  captchaKey: string;
  /** 验证码图片Base64字符串 */
  captchaBase64: string;
}
