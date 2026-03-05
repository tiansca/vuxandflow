import request from "@/utils/request";

class UserAPI {
  /**
   * 获取当前登录用户信息
   *
   * @returns 登录用户昵称、头像信息，包括角色和权限
   */
  static getInfo() {
    return request<any, UserInfo>({
      url: "/user/checkToken",
      method: "get",
    });
  }
  static getUserList(params: any) {
    return request<any, UserInfo>({
      url: "/user/getUserList",
      method: "get",
      params: params,
    });
  }
  static addUser(params: any) {
    return request<any, UserInfo>({
      url: "/user/addUser",
      method: "post",
      data: params,
    });
  }
  static updateUser(params: any) {
    return request<any, UserInfo>({
      url: "/user/editUser",
      method: "post",
      data: params,
    });
  }
  static deleteUser(params: any) {
    return request<any, UserInfo>({
      url: "/user/deleteUser",
      method: "get",
      params: params,
    });
  }

  // 权限
  static getPermissionList(params: any) {
    return request<any, UserInfo>({
      url: "/permission/getPermissionList",
      method: "get",
      params: params,
    });
  }
  // 新建权限
  static addPermission(params: any) {
    return request<any, any>({
      url: "/permission/addPermission",
      method: "post",
      data: params,
    });
  }
  static updatePermission(params: any) {
    return request<any, any>({
      url: "/permission/editPermission",
      method: "post",
      data: params,
    });
  }
  static deletePermission(params: any) {
    return request<any, any>({
      url: "/permission/deletePermission",
      method: "get",
      params: params,
    });
  }
  // 添加角色
  static addRole(params: any) {
    return request<any, any>({
      url: "/permission/addRole",
      method: "post",
      data: params,
    });
  }
  // 删除角色
  static deleteRole(params: any) {
    return request<any, any>({
      url: "/permission/deleteRole",
      method: "get",
      params: params,
    });
  }
  // 修改角色
  static editeRole(params: any) {
    return request<any, any>({
      url: "/permission/editRole",
      method: "post",
      data: params,
    });
  }
  // 角色列表
  static getRoleList(params: any) {
    return request<any, any>({
      url: "/permission/getRoleList",
      method: "get",
      params: params,
    });
  }
  // 权限树结构
  static getPermissionTree(params: any) {
    return request<any, any>({
      url: "/permission/getPermissionTree",
      method: "get",
      params: params,
    });
  }
  // 查询某个角色的权限
  static getRolePermissionList(params: any) {
    return request<any, any>({
      url: "/permission/getRolePermissionList",
      method: "get",
      params: params,
    });
  }
  // 修改用户权限
  static updateUserRole(params: any) {
    return request<any, any>({
      url: "/permission/updateUserRole",
      method: "post",
      data: params,
    });
  }
  static getAllowMultiLogin() {
    return request<any, any>({
      url: "/user/getAllowMultiLogin",
      method: "get",
    });
  }
  static setAllowMultiLogin(params: any) {
    return request<any, any>({
      url: "/user/setAllowMultiLogin",
      method: "get",
      params,
    });
  }
}

export default UserAPI;

/** 登录用户信息 */
export interface UserInfo {
  data?: {
    userid: string;
    username: string;
  };
  /** 用户ID */
  userid?: number;

  /** 用户名 */
  username?: string;

  /** 昵称 */
  nickname?: string;

  /** 头像URL */
  avatar?: string;

  /** 角色 */
  roleList: string[];

  /** 权限 */
  permissionList: string[];
}
