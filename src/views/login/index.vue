<template>
  <div class="login-container">
    <!-- 顶部工具栏 -->
    <!--    <div class="top-bar">-->
    <!--      <el-switch-->
    <!--        v-model="isDark"-->
    <!--        inline-prompt-->
    <!--        active-icon="Moon"-->
    <!--        inactive-icon="Sunny"-->
    <!--        @change="toggleTheme"-->
    <!--      />-->
    <!--      <lang-select class="ml-2 cursor-pointer" />-->
    <!--    </div>-->
    <!-- 登录表单 -->
    <el-card
      v-if="actionType === 'login'"
      class="login-card"
      style="min-height: 440px"
    >
      <div class="text-center relative">
        <h2>{{ defaultSettings.title }}</h2>
        <!--        <el-tag class="ml-2 absolute-rt">{{ defaultSettings.version }}</el-tag>-->
      </div>
      <div class="tab-row">
        <el-radio-group v-model="loginType">
          <el-radio-button
            label="账号密码"
            value="password"
            @change="weixinLoginSelectedHandler"
          />
          <el-radio-button
            label="微信扫码"
            value="weixin"
            @change="weixinLoginSelectedHandler"
          />
        </el-radio-group>
      </div>
      <el-form
        ref="loginFormRef"
        :model="loginData"
        :rules="loginRules"
        class="login-form"
        v-if="loginType === 'password'"
      >
        <!-- 用户名 -->
        <el-form-item prop="username">
          <div class="input-wrapper">
            <i-ep-user class="mx-2" />
            <el-input
              ref="username"
              v-model="loginData.username"
              :placeholder="$t('login.username')"
              name="username"
              size="large"
              class="h-[48px]"
            />
          </div>
        </el-form-item>

        <!-- 密码 -->
        <el-tooltip
          :visible="isCapslock"
          :content="$t('login.capsLock')"
          placement="right"
        >
          <el-form-item prop="password">
            <div class="input-wrapper">
              <i-ep-lock class="mx-2" />
              <el-input
                v-model="loginData.password"
                :placeholder="$t('login.password')"
                type="password"
                name="password"
                @keyup="checkCapslock"
                @keyup.enter="handleLoginSubmit"
                size="large"
                class="h-[48px] pr-2"
                show-password
              />
            </div>
          </el-form-item>
        </el-tooltip>

        <!-- 验证码 -->
        <el-form-item prop="captchaValue">
          <div class="input-wrapper">
            <svg-icon icon-class="captcha" class="mx-2" />
            <el-input
              v-model="loginData.captchaValue"
              auto-complete="off"
              size="large"
              class="flex-1"
              :placeholder="$t('login.captchaValue')"
              @keyup.enter="handleLoginSubmit"
            />

            <el-image
              @click="getCaptcha"
              :src="captchaBase64"
              class="captcha-image"
            />
          </div>
        </el-form-item>

        <!-- 登录按钮 -->
        <el-button
          :loading="loading"
          type="primary"
          size="large"
          class="w-full"
          @click.prevent="handleLoginSubmit"
        >
          {{ $t("login.login") }}
        </el-button>
        <div class="login-tips">
          <el-link type="primary" @click="actionType = 'register'">
            没有账号，去注册
          </el-link>
          <el-link type="primary" @click="actionType = 'forget'">
            忘记密码
          </el-link>
        </div>
      </el-form>
      <div
        class="qrcode-box"
        v-if="loginType === 'weixin'"
        v-loading="qrLoading"
      >
        <el-image v-if="qrCodeUrl" :src="qrCodeUrl" class="w-full h-full" />
        <div
          class="qr-mask"
          v-if="qrStatus !== '未扫描' && qrStatus"
          @click="refreshQrcode"
        >
          <span style="color: #fff">{{ qrStatus }}</span>
        </div>
        <div class="qr-tips">
          <el-checkbox v-model="syncWxUserInfo">同步微信昵称和头像</el-checkbox>
        </div>
      </div>
    </el-card>
    <el-card class="login-card" v-else-if="actionType === 'register'">
      <div class="text-center relative">
        <h2>{{ defaultSettings.title }}</h2>
        <!--        <el-tag class="ml-2 absolute-rt">{{ defaultSettings.version }}</el-tag>-->
      </div>
      <el-form
        ref="registerEl"
        :model="registerForm"
        :rules="registerRules"
        label-width="0"
        class="register-form"
      >
        <el-form-item prop="username" label="">
          <el-input v-model="registerForm.username" placeholder="用户名" />
        </el-form-item>
        <el-form-item prop="password" label="">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="密码"
          />
        </el-form-item>
        <el-form-item prop="confirmPassword" label="">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="确认密码"
          />
        </el-form-item>
        <el-form-item prop="email" label="">
          <el-input v-model="registerForm.email" placeholder="邮箱">
            <template #append>
              <el-button
                :disabled="emailCaptchaLoading || !!captchaCountDown"
                @click="sendEmailCaptcha(registerForm.email, '注册验证码')"
              >
                <span
                  v-if="captchaCountDown"
                  style="font-size: 12px; display: inline-block; width: 70px"
                >
                  {{ captchaCountDown }}s后重发
                </span>
                <span v-else>发送验证码</span>
              </el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item prop="captchaCode" label="">
          <el-input v-model="registerForm.captchaCode" placeholder="验证码" />
        </el-form-item>
        <div style="display: flex; justify-content: center">
          <el-button
            type="primary"
            @click="registerHandler"
            size="large"
            class="w-full"
            style="margin-top: 12px"
          >
            注册
          </el-button>
        </div>
      </el-form>
      <div style="margin: 10px 0 0">
        <el-link type="primary" @click="actionType = 'login'">
          已有账号，去登录
        </el-link>
      </div>
    </el-card>
    <el-card class="login-card" v-else-if="actionType === 'forget'">
      <div class="text-center relative">
        <h2>{{ defaultSettings.title }}</h2>
        <!--        <el-tag class="ml-2 absolute-rt">{{ defaultSettings.version }}</el-tag>-->
      </div>
      <el-form
        ref="forgotFormEl"
        :model="forgotForm"
        :rules="forgotRules"
        label-width="0"
        class="forgot-form"
      >
        <el-form-item prop="email" label="">
          <el-input v-model="forgotForm.email" placeholder="请输入账号邮箱">
            <template #append>
              <el-button
                :disabled="emailCaptchaLoading || !!captchaCountDown"
                @click="sendEmailCaptcha(forgotForm.email, '重置密码验证码')"
              >
                <span
                  v-if="captchaCountDown"
                  style="font-size: 12px; display: inline-block; width: 70px"
                >
                  {{ captchaCountDown }}s后重发
                </span>
                <span v-else>发送验证码</span>
              </el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item prop="captchaCode" label="">
          <el-input v-model="forgotForm.captchaCode" placeholder="验证码" />
        </el-form-item>
        <div style="display: flex; justify-content: center">
          <el-button
            type="primary"
            @click="resetHandler"
            size="large"
            class="w-full"
            style="margin-top: 12px"
            :loading="resetLoading"
          >
            重置密码
          </el-button>
        </div>
      </el-form>
      <div style="margin: 10px 0 0">
        <el-link type="primary" @click="actionType = 'login'">
          已有账号，去登录
        </el-link>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
// 外部库和依赖
import { LocationQuery, useRoute } from "vue-router";

// 内部依赖
import { useSettingsStore, useUserStore } from "@/store";
import AuthAPI, { type LoginData } from "@/api/auth";
import router from "@/router";
import defaultSettings from "@/settings";
import { ThemeEnum } from "@/enums/ThemeEnum";

// 类型定义
import type { FormInstance } from "element-plus";

// 导入 login.scss 文件
import "@/styles/login.scss";
import { TOKEN_KEY } from "@/enums/CacheEnum";
import { getCookie, setCookie } from "@/utils";
import UserAPI from "@/api/user";
import { ElProDialogBox } from "el-pro-suite";
import bindWXForm from "./bindWX.vue";

// 使用导入的依赖和库
const userStore = useUserStore();
const settingsStore = useSettingsStore();
const route = useRoute();
// 窗口高度
const { height } = useWindowSize();
// 国际化 Internationalization
const { t } = useI18n();

const loginType = ref("password");
const qrCodeUrl = ref("");
const qrStatus = ref(""); // 未扫描时不显示遮罩层，其他状态显示遮罩层
const qrLoading = ref(false);
const qrCodeId = ref("");
const syncWxUserInfo = ref(true);
const actionType = ref("login"); // 登录类型，login-登录，register-注册，forget-忘记密码

// 注册相关
const registerEl = ref();
const registerForm = ref<any>({
  username: "",
  password: "",
  confirmPassword: "",
  email: "",
  captchaId: "",
  captchaCode: "",
});
const registerRules = ref({
  username: [
    {
      required: true,
      trigger: "blur",
      message: t("login.message.username.required"),
    },
  ],
  password: [
    {
      required: true,
      trigger: "blur",
      message: t("login.message.password.required"),
    },
    {
      min: 6,
      message: t("login.message.password.min"),
      trigger: "blur",
    },
  ],
  confirmPassword: [
    {
      required: true,
      trigger: "blur",
      message: "请输入确认密码",
    },
    // 自定义，检查密码是否一致
    {
      validator: (rule: any, value: any, callback: any) => {
        if (value !== registerForm.value.password) {
          callback(new Error("两次输入的密码不一致"));
        } else {
          callback();
        }
      },
      trigger: "blur",
    },
  ],
  email: [
    {
      required: true,
      trigger: "blur",
      message: "请输入邮箱",
    },
    {
      type: "email",
      message: "邮箱格式不正确",
      trigger: "blur",
    },
  ],
  captchaCode: [
    {
      required: true,
      trigger: "blur",
      message: "验证码不能为空",
    },
  ],
});
// 验证码倒计时
const captchaCountDown = ref(0);
const emailCaptchaLoading = ref(false);

// 是否暗黑模式
const isDark = ref(settingsStore.theme === ThemeEnum.DARK);
// 是否显示 ICP 备案信息
const icpVisible = ref(true);
// 按钮 loading 状态
const loading = ref(false);
// 是否大写锁定
const isCapslock = ref(false);
// 验证码图片Base64字符串
const captchaBase64 = ref();
// 登录表单ref
const loginFormRef = ref<FormInstance>();

const loginData = ref<LoginData>({
  username: "",
  password: "",
  captchaKey: "",
  captchaValue: "",
});

const loginRules = computed(() => {
  return {
    username: [
      {
        required: true,
        trigger: "blur",
        message: t("login.message.username.required"),
      },
    ],
    password: [
      {
        required: true,
        trigger: "blur",
        message: t("login.message.password.required"),
      },
      {
        min: 6,
        message: t("login.message.password.min"),
        trigger: "blur",
      },
    ],
    captchaValue: [
      {
        required: true,
        trigger: "blur",
        message: t("login.message.captchaValue.required"),
      },
    ],
  };
});

/** 获取验证码 */
function getCaptcha() {
  AuthAPI.getCaptcha().then((data) => {
    loginData.value.captchaKey = data.captchaKey;
    captchaBase64.value = data.captchaBase64;
  });
}

function loginSuccess(data: any) {
  const { path, queryParams, url } = parseRedirect();
  setCookie("islogin", "true", data.exp); // 3天
  // 缓存用户名密码
  if (loginData.value.username) {
    localStorage.setItem("username", loginData.value.username);
    localStorage.setItem("password", loginData.value.password);
  }
  // 缓存token
  localStorage.setItem("token", data.token);
  if (url) {
    // 跳转外链并拼接token参数
    handleRedirectWithToken(url, data.token);
  } else {
    debugger;
    router.push({ path: path, query: queryParams });
  }
}

/** 登录表单提交 */
function handleLoginSubmit() {
  loginFormRef.value?.validate((valid: boolean) => {
    if (valid) {
      loading.value = true;
      userStore
        .login(loginData.value)
        .then((data) => {
          loginSuccess(data);
        })
        .catch(() => {
          getCaptcha();
        })
        .finally(() => {
          loading.value = false;
        });
    }
  });
}

/** 解析 redirect 字符串 为 path 和  queryParams */
function parseRedirect(): {
  path: string;
  queryParams: Record<string, string>;
  url?: string;
} {
  const query: LocationQuery = route.query;
  let redirect = (query.redirect as string) ?? "/";
  // 将redirect解码
  redirect = decodeURIComponent(redirect);
  // 判断redirect是否以http开头
  if (redirect.startsWith("http")) {
    return { url: redirect, path: "", queryParams: "" };
  }

  const url = new URL(redirect, window.location.origin);
  const path = url.pathname;
  const queryParams: Record<string, string> = {};

  url.searchParams.forEach((value, key) => {
    queryParams[key] = value;
  });

  return { path, queryParams };
}

/** 主题切换 */
const toggleTheme = () => {
  const newTheme =
    settingsStore.theme === ThemeEnum.DARK ? ThemeEnum.LIGHT : ThemeEnum.DARK;
  settingsStore.changeTheme(newTheme);
};

/** 根据屏幕宽度切换设备模式 */
watchEffect(() => {
  if (height.value < 600) {
    icpVisible.value = false;
  } else {
    icpVisible.value = true;
  }
});

/** 检查输入大小写 */
function checkCapslock(event: KeyboardEvent) {
  // 防止浏览器密码自动填充时报错
  if (event instanceof KeyboardEvent) {
    isCapslock.value = event.getModifierState("CapsLock");
  }
}
// 将token参数拼接到redirect url中
function handleRedirectWithToken(redirectUrl: string, token: string) {
  const url = new URL(redirectUrl);
  const hash = url.hash;
  const originalUrl = redirectUrl;
  if (hash) {
    // 分离 Hash 路径和查询参数
    const [hashPath, ...hashQueryParts] = hash.split("?");
    const hashQuery = hashQueryParts.join("?");
    const params = new URLSearchParams(hashQuery);
    params.set("token", token);

    // 重新构造 Hash
    url.hash = `${hashPath}?${params.toString()}`;
  } else {
    // 无 Hash，添加到查询参数
    url.searchParams.set("token", token);
  }
  const redirectTime = localStorage.getItem(originalUrl)
    ? Number(localStorage.getItem(originalUrl))
    : 0;
  if (!redirectTime || Date.now() - redirectTime > 1000 * 10) {
    // 跳转至新地址
    localStorage.setItem(originalUrl, Date.now().toString());
    window.location.replace(url.toString());
  } else {
    // 提示操作频繁
    ElMessage.warning("操作频繁，请稍后重试");
  }
}
// 获取微信登录二维码
async function getWXQrCode() {
  qrLoading.value = true;
  qrStatus.value = "";
  const res = await AuthAPI.getWXQrCodeApi({
    key: "49921416-03aa-47d5-8265-e9cc1a24067d",
  });
  console.log(res);
  qrCodeUrl.value = res.data.image;
  qrCodeId.value = res.data.id;
  qrLoading.value = false;
}
// 轮询
let qrCodeTimer: any = null;
async function queryQrCodeStatus() {
  clearInterval(qrCodeTimer);
  qrCodeTimer = setInterval(async () => {
    if (!qrCodeId.value) {
      return;
    }
    try {
      const res = await AuthAPI.getQrCodeStatusApi({
        id: qrCodeId.value,
      });
      console.log(res);
      qrStatus.value = res.data.status;
      if (res.data.status === "已登录") {
        stopQrCodeTimer();
        // 保存用户信息
        localStorage.setItem("wxUserInfo", JSON.stringify(res.data.userInfo));
        console.log(res.data.userInfo); // unionid、name、avatarUrl
        // 调微信登录接口 todo
        const wxLoginParams: any = {
          unionid: res.data.userInfo.unionid,
        };
        if (syncWxUserInfo.value) {
          wxLoginParams.nickname = res.data.userInfo.name;
          wxLoginParams.avatar = res.data.userInfo.avatarUrl;
        }
        try {
          const data = await AuthAPI.wechatLoginApi(wxLoginParams);
          loginSuccess(data);
        } catch (error: any) {
          if (error.code === -10) {
            // 没有绑定
            console.log("没有绑定", error);
            ElMessageBox.confirm("您还未绑定账号，是否前往绑定？", "提示", {
              confirmButtonText: "绑定账号",
              cancelButtonText: "去注册",
              type: "warning",
              distinguishCancelAndClose: true,
            })
              .then(() => {
                console.log("绑定");
                bindWX();
              })
              .catch((e) => {
                console.log(e);
                if (e === "cancel") {
                  actionType.value = "register";
                } else if (e === "close") {
                  loginType.value = "password";
                }
              })
              .finally(() => {
                qrCodeUrl.value = "";
                qrStatus.value = "";
                loginType.value = "password";
              });
          } else {
            ElMessage.error(error.error);
          }
        }
      }
    } catch (error: any) {
      console.log(error);
      if (error.code === -1) {
        qrStatus.value = error.msg;
        stopQrCodeTimer();
      }
    }
  }, 3000);
}
// 停止轮询
function stopQrCodeTimer() {
  console.log("停止轮询");
  clearInterval(qrCodeTimer);
}
// 获取微信登录二维码
function weixinLoginSelectedHandler() {
  if (loginType.value === "weixin") {
    if (!qrCodeUrl.value && !qrLoading.value) {
      getWXQrCode();
      // 轮询查询二维码状态
      queryQrCodeStatus();
    } else {
      // 停止轮询
      queryQrCodeStatus();
    }
  } else {
    // 停止轮询
    stopQrCodeTimer();
  }
}
function refreshQrcode() {
  if (qrStatus.value === "二维码已过期") {
    getWXQrCode();
    // 轮询查询二维码状态
    queryQrCodeStatus();
  }
}

// 注册相关
async function sendEmailCaptcha(email: string, subject: string) {
  if (captchaCountDown.value > 0) {
    return;
  }
  if (!email) {
    ElMessage.error("请输入邮箱");
    return;
  }
  if (subject.indexOf("重置") !== -1) {
    // 校验账号是否存在
    await AuthAPI.getUserByEmail({ email });
  }
  emailCaptchaLoading.value = true;
  try {
    const res: any = await AuthAPI.sendEmailCodeApi({ email, subject });
    console.log(res);
    if (subject.indexOf("重置") !== -1) {
      forgotForm.value.captchaId = res.data;
    } else {
      registerForm.value.captchaId = res.data;
    }
    runCountDown();
  } catch (error) {
    console.log(error);
  }
  emailCaptchaLoading.value = false;
}
// 验证码倒计时
let countDownTimer: any = null;
function runCountDown(value?: number) {
  captchaCountDown.value = value || 60;
  // 时间戳写入localstorage
  if (!value) {
    localStorage.setItem("captchaCountDown", Date.now().toString());
  }
  clearInterval(countDownTimer);
  countDownTimer = setInterval(() => {
    captchaCountDown.value--;
    if (captchaCountDown.value <= 0) {
      captchaCountDown.value = 0;
      clearInterval(countDownTimer);
    }
  }, 1000);
}
// 注册
const registerLoading = ref(false);
async function registerHandler() {
  // 验证表单
  await registerEl.value.validate();
  console.log(registerForm.value);
  registerLoading.value = true;
  // 判断有无微信用户信息
  const wxUserInfo = localStorage.getItem("wxUserInfo");
  if (wxUserInfo) {
    const wxUserInfoObj: any = JSON.parse(wxUserInfo);
    registerForm.value.nickname = wxUserInfoObj.name;
    registerForm.value.avatar = wxUserInfoObj.avatarUrl;
    registerForm.value.unionid = wxUserInfoObj.unionid;
  }
  try {
    await AuthAPI.registerApi(registerForm.value);
    // console.log(res);
    // 跳转登录页面
    actionType.value = "login";
    // 提示用户注册成功
    ElMessage.success("注册成功，请登录");
  } catch (error) {
    console.log(error);
  }
  registerLoading.value = false;
}

// 绑定微信
async function bindWX() {
  // 打开弹窗
  await ElProDialogBox({
    title: "绑定账号",
    render: bindWXForm,
    width: "400px",
    beforeConfirm: doBindWX,
  });
}
async function doBindWX(v) {
  console.log(v);
  // 读取localStorage中的用户信息
  const userInfo = localStorage.getItem("wxUserInfo");
  const userInfoData = JSON.parse(userInfo);
  // 拼接参数
  const params = {
    ...v,
    nickname: userInfoData.name,
    avatar: userInfoData.avatarUrl,
    unionid: userInfoData.unionid,
  };
  try {
    const data = await AuthAPI.bindWechatApi(params);
    loginSuccess(data);
    return Promise.resolve();
  } catch (error) {
    if (error.code == -12) {
      ElMessage.error("账号不存在");
    } else {
      ElMessage.error("绑定失败" + error.error);
    }
    return Promise.reject("绑定失败");
  }
}
onMounted(async () => {
  getCaptcha();
  // 读取用户名密码缓存
  loginData.value.username = localStorage.getItem("username") || "";
  loginData.value.password = localStorage.getItem("password") || "";
  const { url, path, queryParams } = parseRedirect();
  // 检验是否登录
  try {
    const isLogin = await userStore.checkLogin();
    if (isLogin) {
      if (url && localStorage.getItem("token")) {
        handleRedirectWithToken(url, localStorage.getItem("token") + "");
      } else {
        debugger;
        router.push({ path: path, query: queryParams });
      }
      return;
    }
  } catch (error) {
    // 退出
    await userStore.logout();
    console.log("登录失败", error);
  }
  // 获取url中的redirect参数
  if (url) {
    // 获取cookie里的token
    // 判断是否登录
    const token = localStorage.getItem("token");
    const isLogin = getCookie("islogin");
    if (token && isLogin) {
      // 登录
      await userStore.getUserInfo();
      // 跳转到url并携带token
      handleRedirectWithToken(url, token);
    }
  }
  // 如果缓存的captchaCountDown和当前时间相差小于60秒，则显示倒计时
  const cacheCaptchaCountDown = localStorage.getItem("captchaCountDown");
  if (cacheCaptchaCountDown) {
    const seconds = (Date.now() - Number(cacheCaptchaCountDown)) / 1000;
    console.log("seconds", seconds);
    if (seconds < 60) {
      // 显示倒计时
      runCountDown(Math.round(60 - seconds));
    } else {
      // 删除缓存
      localStorage.removeItem("captchaCountDown");
    }
  }
});

// 忘记密码
const forgotFormEl = ref();
const forgotForm = ref({
  email: "",
  captchaId: "",
  captchaCode: "",
});
// 表单验证规则
const forgotRules = ref({
  email: [
    {
      required: true,
      message: "请输入邮箱",
      trigger: "blur",
    },
    {
      type: "email",
      message: "请输入正确的邮箱",
      trigger: ["blur"],
    },
    {
      validator: async (rule: any, value: string, callback: any) => {
        try {
          await AuthAPI.getUserByEmail({ email: value, httpSilent: true });
        } catch (error: any) {
          callback(new Error(error.error || "邮箱不存在"));
        }
        callback();
      },
      trigger: "blur",
    },
  ],
  captchaCode: [
    {
      required: true,
      message: "请输入验证码",
      trigger: "blur",
    },
  ],
});
// 重置密码
const resetLoading = ref(false);
async function resetHandler() {
  // 验证表单
  await forgotFormEl.value.validate();
  resetLoading.value = true;
  try {
    console.log(forgotForm.value);
    await AuthAPI.resetPasswordApi(forgotForm.value);
    ElMessage.success("重置成功，请登录");
  } catch (error) {
    console.log(error);
  }
  resetLoading.value = false;
}
</script>

<style lang="scss" scoped>
.tab-row {
  display: flex;
  justify-content: center;
  margin-bottom: 18px;
}
.login-tips {
  margin-top: 10px;
  display: flex;
  justify-content: space-between;
}
.qrcode-box {
  width: 250px;
  height: 250px;
  border: 1px solid #ccc;
  margin: 20px auto;
  position: relative;
  .qr-mask {
    position: absolute;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    top: 0;
    left: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    // 高斯模糊
    backdrop-filter: blur(3px);
    cursor: pointer;
  }
  .qr-tips {
    position: absolute;
    bottom: -35px;
  }
}
.register-form {
  :deep(.el-form-item) {
    .el-input {
      .el-input__wrapper {
        padding: 4px 8px;
      }
    }
  }
}
:deep(.el-input-group__append) {
  background: none;
  .el-button {
    //background-color: var(--el-button-bg-color);
    //color: var(--el-color-primary);
    &:hover {
      color: var(--el-color-primary);
    }
    &:disabled {
      color: var(--el-text-color-disabled);
    }
  }
}
</style>
