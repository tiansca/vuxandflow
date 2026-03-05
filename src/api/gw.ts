import request from "@/utils/request";

class GwAPI {
  /**
   * 获取当前登录用户信息
   *
   * @returns 登录用户昵称、头像信息，包括角色和权限
   */
  static getProxyList(params: any) {
    return request<any, any>({
      url: "/api/getProxyList",
      method: "get",
      params: params,
    });
  }
  static addProxy(data: any) {
    return request<any, any>({
      url: "/api/addProxy",
      method: "post",
      data: data,
    });
  }
  static editProxy(params: any) {
    return request<any, any>({
      url: "/api/editProxy",
      method: "post",
      data: params,
    });
  }
  static getProxyAddressList(params: any) {
    return request<any, any>({
      url: "/api/getProxyAddressList",
      method: "get",
      params: params,
    });
  }
  static deleteProxy(params: any) {
    return request<any, any>({
      url: "/api/deleteProxy",
      method: "get",
      params: params,
    });
  }
  static getAddressList(params: any) {
    return request<any, any>({
      url: "/api/getAddressList",
      method: "get",
      params: params,
    });
  }
  static healthCheck(params?: any) {
    return request<any, any>({
      url: "/api/healthCheck",
      method: "get",
      params,
    });
  }
  static updateProxyCache(params: any) {
    return request<any, any>({
      url: "/api/updateProxyCache",
      method: "get",
      data: params,
    });
  }
}

export default GwAPI;
