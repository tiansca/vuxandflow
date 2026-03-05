import type { App } from "vue";
import { createRouter, createWebHashHistory, RouteRecordRaw } from "vue-router";

export const Layout = () => import("@/layout/index.vue");

// 静态路由
export const constantRoutes: RouteRecordRaw[] = [
  {
    path: "/redirect",
    component: Layout,
    meta: { hidden: true },
    children: [
      {
        path: "/redirect/:path(.*)",
        component: () => import("@/views/redirect/index.vue"),
      },
    ],
  },

  {
    path: "/login",
    component: () => import("@/views/login/index.vue"),
    meta: { hidden: true },
  },

  {
    path: "/",
    name: "/",
    component: Layout,
    redirect: "/dashboard",
    children: [
      {
        path: "dashboard",
        component: () => import("@/views/dashboard/index.vue"),
        // 用于 keep-alive 功能，需要与 SFC 中自动推导或显式声明的组件名称一致
        // 参考文档: https://cn.vuejs.org/guide/built-ins/keep-alive.html#include-exclude
        name: "Dashboard",
        meta: {
          title: "dashboard",
          icon: "auth-home",
          affix: true,
          keepAlive: true,
        },
      },
      {
        path: "personalCenter",
        component: () => import("@/views/personalCenter/index.vue"),
        name: "PersonalCenter",
        meta: {
          title: "个人中心",
          hidden: true,
        },
      },
      {
        path: "401",
        component: () => import("@/views/error-page/401.vue"),
        meta: { hidden: true },
      },
      {
        path: "404",
        component: () => import("@/views/error-page/404.vue"),
        meta: { hidden: true },
      },
    ],
  },

  // 外部链接
  // {
  //   path: "/external-link",
  //   component: Layout,
  //   children: [ {
  //       component: () => import("@/views/external-link/proxy.vue"),
  //       path: "https://www.cnblogs.com/haoxianrui/",
  //       meta: { title: "外部链接", icon: "link" },
  //     },
  //   ],
  // },
  // 多级嵌套路由
  /* {
         path: '/nested',
         component: Layout,
         redirect: '/nested/level1/level2',
         name: 'Nested',
         meta: {title: '多级菜单', icon: 'nested'},
         children: [
             {
                 path: 'level1',
                 component: () => import('@/views/nested/level1/proxy.vue'),
                 name: 'Level1',
                 meta: {title: '菜单一级'},
                 redirect: '/nested/level1/level2',
                 children: [
                     {
                         path: 'level2',
                         component: () => import('@/views/nested/level1/level2/proxy.vue'),
                         name: 'Level2',
                         meta: {title: '菜单二级'},
                         redirect: '/nested/level1/level2/level3',
                         children: [
                             {
                                 path: 'level3-1',
                                 component: () => import('@/views/nested/level1/level2/level3/index1.vue'),
                                 name: 'Level3-1',
                                 meta: {title: '菜单三级-1'}
                             },
                             {
                                 path: 'level3-2',
                                 component: () => import('@/views/nested/level1/level2/level3/index2.vue'),
                                 name: 'Level3-2',
                                 meta: {title: '菜单三级-2'}
                             }
                         ]
                     }
                 ]
             },
         ]
     }*/
];

/**
 * 创建路由
 */
const router = createRouter({
  history: createWebHashHistory(),
  routes: constantRoutes,
  // 刷新时，滚动条位置还原
  scrollBehavior: () => ({ left: 0, top: 0 }),
});

// 全局注册 router
export function setupRouter(app: App<Element>) {
  app.use(router);
}

/**
 * 重置路由
 */
export function resetRouter() {
  router.getRoutes().forEach((route) => {
    const { name } = route;
    if (
      name &&
      !constantRoutes.some((item) => {
        if (route.name === item.name) {
          return true;
        }
      })
    ) {
      router.removeRoute(name);
    }
  });
  // 如果当前路由不是登录页面，则重置路由
  if (router.currentRoute.value.path !== "/login") {
    router.replace({ path: "/login" });
  }
}

export const dynamicRoutes: RouteRecordRaw[] = [
  {
    name: "table",
    path: "/user",
    component: Layout,
    redirect: "/table/index",
    meta: {
      title: "表格",
      icon: "auth-user_per",
    },
    children: [
      {
        path: "index",
        component: () => import("@/views/table/index.vue"),
        name: "Table",
        meta: {
          title: "表格编辑",
        },
      },
    ],
  },
  {
    name: "流程图",
    path: "/flow",
    component: Layout,
    redirect: "/flow/index",
    meta: {
      title: "flow",
      icon: "auth-gate",
    },
    children: [
      {
        path: "index",
        component: () => import("@/views/flow/index.vue"),
        name: "Table",
        meta: {
          title: "流程图",
        },
      },
    ],
  },
];

export default router;
