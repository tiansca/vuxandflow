<script setup lang="ts">
import SettingButton from "@/components/DibTable/settingButton.vue";

const props = defineProps({
  tableSettingVisible: {
    type: Boolean,
    default: true,
  },
});
import { useSlots } from "vue";
const dibTable = ref<any>(null);
const slots = useSlots();
//判断slot是否有传值
const slotSearch = !!slots.search;
const slotOperate = computed(() => {
  // 有operate插槽或者有dibTable时，显示操作按钮
  if (slots.operate || (props.tableSettingVisible && dibTable.value)) {
    return true;
  }
  return false;
});

const currentInstance = getCurrentInstance();
onMounted(() => {
  if (props.tableSettingVisible && !slots.operate) {
    // 查找子组件中的dibTable
    const pageComponent = currentInstance?.parent;
    for (const key in pageComponent?.refs) {
      if (pageComponent.refs[key]?.$?.type?.name === "DibTable") {
        dibTable.value = pageComponent.refs[key];
      }
    }
  }
});
</script>

<template>
  <div class="page-root" :class="{ showOperate: slotOperate }">
    <div v-if="slotSearch" class="search-section">
      <slot name="search"></slot>
    </div>
    <div v-if="slotOperate" class="operate-section">
      <slot name="operate">
        <!--    默认操作    -->
        <div></div>
        <setting-button @click="dibTable?.openSettingDrawer()" />
      </slot>
    </div>
    <div class="content-section">
      <slot></slot>
    </div>
  </div>
</template>

<style scoped lang="scss">
.page-root {
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
  //min-height: calc(100vh - 84px);
  height: calc(100vh - 84px);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  padding: 20px;
}
[class$="section"] {
  background: var(--el-bg-color);
  padding: 20px;
}
.search-section {
  margin-bottom: 4px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
  padding-bottom: 12px;
  position: relative;
  :deep(.top-order-item) {
    display: flex;
    align-items: center;
    margin-right: 20px;
    margin-bottom: 8px;
    //flex-grow: 1;
    //width: 290px;
    //max-width: 350px;
    .top-order-item-title {
      margin-right: 8px;
      color: var(--el-text-color-primary);
      font-size: 14px;
      min-width: 56px;
    }
    .el-input,
    .el-select {
      width: 200px;
      //width: 100%;
    }
  }
  :deep(.top-order-buttons) {
    display: flex;
    margin-left: auto;
    margin-bottom: 8px;
  }
}
.operate-section {
  padding: 20px 20px 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.content-section {
  flex-grow: 1;
  overflow: auto;
}
.showOperate {
  .content-section {
    padding: 0 20px 20px;
  }
}
:deep(.el-table) {
  height: auto !important;
}
</style>
