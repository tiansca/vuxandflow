import {
  NavigationGuardNext,
  RouteLocationNormalized,
  RouteRecordRaw,
} from "vue-router";

import NProgress from "@/utils/nprogress";
import { TOKEN_KEY } from "@/enums/CacheEnum";
import router from "@/router";
import { usePermissionStore, useUserStore } from "@/store";
import { getCookie, setCookie } from "@/utils";

export function setupPermission() {
  // 白名单路由
  const whiteList = ["/login"];

  router.beforeEach(async (to, from, next) => {
    NProgress.start();
    let isLogin = getCookie("islogin");
    if (!isLogin && to.path !== "/login") {
      const userStore = useUserStore();
      console.log("to", to.path);
      try {
        (await userStore.checkLogin()) ? (isLogin = "true") : (isLogin = "");
      } catch (error) {
        console.log("登录失败", error);
      }
    }
    // const hasToken = true;
    if (isLogin) {
      if (
        to.path === "/login" &&
        (!to.query.redirect || to.query.redirect[0] === "/")
      ) {
        // 如果已登录，跳转到首页
        next({ path: "/", query: to.query });
        NProgress.done();
      } else {
        const userStore = useUserStore();
        const hasRoles = userStore.user.userid;
        // const hasRoles = true;
        if (hasRoles) {
          // 如果未匹配到任何路由，跳转到404页面
          if (to.matched.length === 0) {
            next(from.name ? { name: from.name } : "/404");
          } else {
            // 如果路由参数中有 title，覆盖路由元信息中的 title
            const title =
              (to.params.title as string) || (to.query.title as string);
            if (title) {
              to.meta.title = title;
            }
            next();
          }
        } else {
          const permissionStore = usePermissionStore();
          try {
            await userStore.getUserInfo();
            const dynamicRoutes = await permissionStore.generateRoutes();
            dynamicRoutes.forEach((route: RouteRecordRaw) =>
              router.addRoute(route)
            );
            next({ ...to, replace: true });
            next();
          } catch (error) {
            // 移除 token 并重定向到登录页，携带当前页面路由作为跳转参数
            localStorage.setItem(TOKEN_KEY, "");
            // location.reload(); // 清空路由
            setCookie("islogin", "");
            if (from.path !== "/login") {
              redirectToLogin(to, next);
            } else {
              next();
            }
            NProgress.done();
          }
        }
      }
    } else {
      // 未登录
      if (whiteList.includes(to.path)) {
        next(); // 在白名单，直接进入
      } else {
        // 不在白名单，重定向到登录页
        redirectToLogin(to, next);
        NProgress.done();
      }
    }
  });

  router.afterEach(() => {
    NProgress.done();
  });
}

/** 重定向到登录页 */
function redirectToLogin(
  to: RouteLocationNormalized,
  next: NavigationGuardNext
) {
  const params = new URLSearchParams(to.query as Record<string, string>);
  const queryString = params.toString();
  if (queryString.indexOf("redirect") !== -1) {
    next({
      path: "/login",
      query: { ...to.query },
    });
    return;
  }
  const redirect = queryString ? `${to.path}?${queryString}` : to.path;
  next(`/login?redirect=${encodeURIComponent(redirect)}`);
}

/** 判断是否有权限 */
export function hasAuth(value: string | string[], type: "permission" | "role") {
  const { roleList, permissionList } = useUserStore().user;
  if (type === "permission") {
    return permissionList.find((item: any) => item.key === value);
  }
  if (type === "role") {
    return roleList.find((item: any) => item.key === value);
  }
}

// 从cookie中获取token
export function getToken() {
  // 读取cookie并解析
  const cookieString = document.cookie;
  const cookies = cookieString.split(";");
  for (let i = 0; i < cookies.length; i++) {
    const cookie = cookies[i].trim();
    if (cookie.startsWith("token=")) {
      const token = cookie.substring("token=".length, cookie.length);
      return token;
    }
  }
  return null;
}
