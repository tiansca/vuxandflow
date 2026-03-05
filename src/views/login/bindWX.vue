<script setup lang="ts">
// 注册相关
import AuthAPI from "@/api/auth";

const registerEl = ref();
const registerForm = ref<any>({
  username: "",
  email: "",
  captchaId: "",
  captchaCode: "",
});
const registerRules = ref({
  username: [
    {
      required: true,
      trigger: "blur",
      message: "请输入用户名",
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

async function sendEmailCaptcha(email: string, subject: string) {
  if (captchaCountDown.value > 0) {
    return;
  }
  if (!email) {
    ElMessage.error("请输入邮箱");
    return;
  }
  emailCaptchaLoading.value = true;
  try {
    const res: any = await AuthAPI.sendEmailCodeApi({ email, subject });
    console.log(res);
    registerForm.value.captchaId = res.data;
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
    localStorage.setItem("bindCaptchaCountDown", Date.now().toString());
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

onMounted(() => {
  // 如果缓存的captchaCountDown和当前时间相差小于60秒，则显示倒计时
  const cacheCaptchaCountDown = localStorage.getItem("bindCaptchaCountDown");
  if (cacheCaptchaCountDown) {
    const seconds = (Date.now() - Number(cacheCaptchaCountDown)) / 1000;
    if (seconds < 60) {
      // 显示倒计时
      runCountDown(Math.round(60 - seconds));
    } else {
      // 删除缓存
      localStorage.removeItem("bindCaptchaCountDown");
    }
  }
});

const getValue = () => {
  return registerForm.value;
};
const validator = async () => {
  console.log("formEl", registerEl);
  await registerEl.value.validate();
};
defineExpose({ getValue, validator });
</script>

<template>
  <div>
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
    </el-form>
  </div>
</template>

<style scoped lang="scss"></style>
