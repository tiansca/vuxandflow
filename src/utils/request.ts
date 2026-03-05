import axios, { InternalAxiosRequestConfig, AxiosResponse } from "axios";
import { useUserStoreHook } from "@/store/modules/user";
import { ResultEnum } from "@/enums/ResultEnum";
import { TOKEN_KEY } from "@/enums/CacheEnum";
import qs from "qs";
import { getCookie } from "@/utils/index";

export const globalHeaders = () => {
  return {
    Authorization: "Bearer " + getCookie(),
    clientid: import.meta.env.VITE_APP_CLIENT_ID,
  };
};

// 创建 axios 实例
const service = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API,
  timeout: 50000,
  headers: { "Content-Type": "application/json;charset=utf-8" },
  paramsSerializer: (params) => {
    return qs.stringify(params);
  },
  withCredentials: true,
});

// 请求拦截器
service.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = getCookie(TOKEN_KEY);
    if (accessToken) {
      config.headers.Authorization = accessToken;
    }
    return config;
  },
  (error: any) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
service.interceptors.response.use(
  (response: AxiosResponse) => {
    // 检查配置的响应类型是否为二进制类型（'blob' 或 'arraybuffer'）, 如果是，直接返回响应对象
    if (
      response.config.responseType === "blob" ||
      response.config.responseType === "arraybuffer"
    ) {
      return response;
    }

    const { code, msg, error } = response.data;
    if (code === Number(ResultEnum.SUCCESS)) {
      return response.data;
    }
    // 判断params中有没有httpSilent参数
    if (!response.config.params || !response.config.params.httpSilent) {
      ElMessage.error(error || msg || "系统出错");
    }
    return Promise.reject(response.data);
  },
  (error: any) => {
    // 异常处理
    if (error.response.data) {
      console.log(error.response.data);
      const { code, msg, error: errorMsg } = error.response.data;
      if (code === ResultEnum.TOKEN_INVALID) {
        ElNotification({
          title: "提示",
          message: "您的会话已过期，请重新登录",
          type: "info",
        });
        useUserStoreHook()
          .resetToken()
          .then(() => {
            location.reload();
          });
      } else if (errorMsg !== "No token provided") {
        ElMessage.error(errorMsg || msg || "系统出错");
      }
    }
    // http状态码401
    if (
      error.response.status === 401 &&
      location.herf.indexOf("redirect") === -1
    ) {
      useUserStoreHook()
        .resetToken()
        .then(() => {
          // location.reload();
        });
    }
    return Promise.reject(error.message);
  }
);

// 导出 axios 实例
export default service;
