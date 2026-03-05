<script setup lang="ts">
import { useUserStore } from "@/store";

console.log("login");
import Add from "./components/add.vue";
import UserAPI from "@/api/user";
const isEdit = ref(false);
const userStore = useUserStore();
const userInfo = computed(() => {
  return {
    username: userStore.user.username,
    id: userStore.user.userid,
    avatar: userStore.user.avatar,
    nickname: userStore.user.nickname,
  };
});
const addKey = ref(0);
const loading = ref(false);
const addForm = ref();
const saveUserInfo = async () => {
  await addForm.value.validator();
  const newUserInfo = addForm.value.getValue();
  loading.value = true;
  try {
    const res = await UserAPI.updateUser({ ...newUserInfo, status: 1 });
    ElMessage.success("修改成功");
    userStore.updateUserInfo(res.data);
    isEdit.value = false;
    setTimeout(() => {
      addKey.value += 1;
    }, 100);
  } catch (error) {
    console.log(error);
  }
  loading.value = false;
};
</script>

<template>
  <div class="app-container">
    <div style="width: 390px; margin: 20px auto">
      <div class="top-button">
        <el-button
          type="primary"
          @click="isEdit = true"
          v-if="isEdit === false"
          text
        >
          修改
        </el-button>
        <el-button type="primary" @click="saveUserInfo" text v-else>
          保存
        </el-button>
      </div>
      <Add
        ref="addForm"
        :key="addKey"
        :is-edit="isEdit"
        :item-data="userInfo"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
// disabled input颜色
:deep(.is-disabled) {
  .el-input__inner {
    color: #333 !important;
    -webkit-text-fill-color: #333 !important;
  }
}
.top-button {
  display: flex;
  justify-content: flex-end;
}
</style>
