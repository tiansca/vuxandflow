import AuthAPI, { type LoginData } from "@/api/auth";
import UserAPI, { type UserInfo } from "@/api/user";
import { resetRouter } from "@/router";
import { store } from "@/store";
import { TOKEN_KEY } from "@/enums/CacheEnum";
import { setCookie } from "@/utils";

export const useUserStore = defineStore("user", () => {
  const user = ref<UserInfo>({
    permissionList: [],
    roleList: [],
  });

  /**
   * 登录
   *
   * @param {LoginData}
   * @returns
   */
  function login(loginData: LoginData) {
    return new Promise<any>((resolve, reject) => {
      AuthAPI.login(loginData)
        .then((data) => {
          console.log("登录成功", data);
          const { token, exp } = data;
          console.log("token", token);
          localStorage.setItem(TOKEN_KEY, token + ""); // Bearer eyJhbGciOiJIUzI1NiJ9.xxx.xxx
          // 设置Cookie，isLogin为true，过期时间为exp
          // setCookie("islogin", "true", exp); // 3天
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  // 获取信息(用户昵称、头像、角色集合、权限集合)
  function getUserInfo() {
    return new Promise<UserInfo>((resolve, reject) => {
      UserAPI.getInfo()
        .then((data: any) => {
          if (!data) {
            reject("Verification failed, please Login again.");
            setCookie("token", "", -1);
            setCookie("islogin", "", -1);
            return;
          }
          console.log("user", user.value);
          Object.assign(user.value, { ...data.data });
          // console.log("获取用户信息", data);
          if (
            data?.data?.exp * 1000 - new Date().getTime() <
            1000 * 60 * 60 * 24 * 2.8
          ) {
            console.log("token过期");
            refreshToken();
          }
          if (data.data.token) {
            localStorage.setItem(TOKEN_KEY, data.data.token + "");
          }
          resolve(data);
        })
        .catch((error) => {
          reject(error);
          // 删除cookie里的token和islogin
          setCookie("token", "", -1);
          setCookie("islogin", "", -1);
        });
    });
  }

  // user logout
  function logout() {
    return new Promise<void>((resolve, reject) => {
      AuthAPI.logout()
        .then(() => {
          localStorage.setItem(TOKEN_KEY, "");
          // location.reload(); // 清空路由
          setCookie("islogin", "");
          // 清空user里的用户信息
          user.value = {
            permissionList: [],
            roleList: [],
            userid: "",
            username: "",
          };
          resetRouter();
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  // remove token
  function resetToken() {
    return new Promise<void>((resolve) => {
      localStorage.setItem(TOKEN_KEY, "");
      resetRouter();
      resolve();
    });
  }

  // 更新token
  function refreshToken() {
    return new Promise<void>((resolve, reject) => {
      AuthAPI.refreshToken()
        .then((data) => {
          const { token, exp } = data;
          if (token) {
            localStorage.setItem(TOKEN_KEY, token + ""); // Bearer eyJhbGciOiJIUzI1NiJ9.xxx.xxx
          }
          console.log("refreshToken", token);
          setCookie("islogin", "true", exp);
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  }

  function checkLogin() {
    console.log("checkLogin");
    return new Promise<boolean>((resolve, reject) => {
      UserAPI.getInfo()
        .then((data: any) => {
          if (!data) {
            reject(false);
            return;
          }
          const { exp, token } = data;
          setCookie("islogin", "true", exp);
          if (token) {
            localStorage.setItem(TOKEN_KEY, token + ""); // Bearer eyJhbGciOiJIUzI1NiJ9.xxx.xxx
          }
          resolve(true);
        })
        .catch((error) => {
          reject(false);
        });
    });
  }

  function updateUserInfo(updateUser: any) {
    if (!updateUser || !Object.keys(updateUser)) {
      return;
    }
    if (updateUser.id) {
      updateUser.userid = updateUser.id;
      delete updateUser.id;
    }
    // 更新用户信息
    Object.assign(user.value, updateUser);
  }

  return {
    user,
    login,
    getUserInfo,
    logout,
    resetToken,
    checkLogin,
    updateUserInfo,
  };
});

/**
 * 用于在组件外部（如在Pinia Store 中）使用 Pinia 提供的 store 实例。
 * 官方文档解释了如何在组件外部使用 Pinia Store：
 * https://pinia.vuejs.org/core-concepts/outside-component-usage.html#using-a-store-outside-of-a-component
 */
export function useUserStoreHook() {
  return useUserStore(store);
}
