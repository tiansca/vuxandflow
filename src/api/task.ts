import request from "@/utils/request";

class TaskAPI {
  /**
   * 获取当前登录用户信息
   *
   * @returns 登录用户昵称、头像信息，包括角色和权限
   */
  static getTaskList(params: any) {
    return request<any, any>({
      url: "/task/getTaskList",
      method: "get",
      params: params,
    });
  }
  static addTask(data: any) {
    return request<any, any>({
      url: "/task/addTask",
      method: "post",
      data: data,
    });
  }
  static editTask(params: any) {
    return request<any, any>({
      url: "/task/editTask",
      method: "post",
      data: params,
    });
  }
  static deleteTask(params: any) {
    return request<any, any>({
      url: "/task/deleteTask",
      method: "get",
      params: params,
    });
  }
  static getTaskLogList(params: any) {
    return request<any, any>({
      url: "/task/getTaskLogList",
      method: "get",
      params: params,
    });
  }
  static executeTaskApi(params: any) {
    return request<any, any>({
      url: "/task/executeTask",
      method: "get",
      params: params,
    });
  }
  static getAllTaskListApi(params: any) {
    return request<any, any>({
      url: "/task/getAllTaskList",
      method: "get",
      params: params,
    });
  }
  static clearTaskLogApi(params: any) {
    return request<any, any>({
      url: "/task/clearTaskLog",
      method: "get",
      params: params,
    });
  }
}

export default TaskAPI;
