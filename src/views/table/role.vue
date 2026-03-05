<script setup lang="ts">
import { ElButton, ElImage, ElTag } from "element-plus";
import DibInputNumber from "@/components/DibInputNumber/index.vue";
// import dialogBox from "@/utils/dialogBox";
import addRole from "./components/addRole.vue";
import { addFormItems, permissionTypeList } from "@/views/table/config";
import { ElProTable } from "el-pro-suite";
import { ElProForm, ElProDialogBox } from "el-pro-suite";
import SettingButton from "@/components/DibTable/settingButton.vue";
import UserAPI from "@/api/user";
import { toLowerCaseObjectKeys } from "@/utils";
import { deepClone } from "@/utils/common";

const tableEl = ref();
const tableColumns = [
  {
    label: "序号",
    type: "index",
    width: "80",
    prop: "index",
  },
  {
    label: "名称",
    prop: "name",
  },
  {
    label: "标识",
    prop: "key",
  },
  {
    label: "是否为默认",
    prop: "isDefault",
    // 自定义渲染，渲染组件
    formatter: (row: any) => {
      return row.isDefault ? "是" : "否";
    },
  },
  {
    label: "状态",
    prop: "status",
    formatter: (row: any) => {
      return row.status === 1 ? "启用" : "禁用";
    },
  },
  {
    label: "创建时间",
    prop: "createdAt",
    formatter: (row: any) => {
      return new Date(row.createdAt).toLocaleString();
    },
  },
  {
    label: "更新时间",
    prop: "updatedAt",
    formatter: (row: any) => {
      return new Date(row.updatedAt).toLocaleString();
    },
  },
  {
    label: "操作",
    prop: "action",
    fixed: "right",
    width: "130",
    // headerTooltip: "这是tooltip",
  },
];
const searchData = ref({});
const searchColumns = ref([
  {
    type: "input", // 普通输入框
    prop: "name",
    placeholder: "请输入角色名称",
    labelWidth: "80px",
    clearable: true,
    label: "名称",
    // searchOnEnter: true,
    searchOnChange: true,
  },
  {
    type: "input", // 普通输入框
    prop: "key",
    placeholder: "请输入角色标识",
    labelWidth: "80px",
    clearable: true,
    label: "标识",
    // searchOnEnter: true,
    searchOnChange: true,
  },
  // {
  //   type: "select", // 下拉框
  //   prop: "sex",
  //   placeholder: "请选择性别",
  //   labelWidth: "80px",
  //   label: "性别",
  //   getDicFn: () => {
  //     return [
  //       { label: "男", value: 1 },
  //       { label: "女", value: 2 },
  //     ];
  //   },
  // },
  // {
  //   type: "custom",
  //   prop: "age",
  //   labelWidth: "80px",
  //   label: "年龄",
  //   component: shallowRef(DibInputNumber),
  // },
  // {
  //   type: "daterange", // 日期范围
  //   prop: "dateRange",
  //   placeholder: "请选择日期范围",
  //   labelWidth: "80px",
  //   label: "日期范围",
  //   props: {
  //     startProp: "startDate", // 开始日期参数名
  //     endProp: "endDate", // 结束日期参数名
  //   },
  // },
  // {
  //   type: "custom",
  //   prop: "sex",
  //   label: "自定义",
  //   component: shallowRef(TestItem),
  // },
]);
async function getDataFn(pageIndex: number, pageSize: number) {
  const res: any = await UserAPI.getUserList({
    pageIndex,
    pageSize,
    ...searchData.value,
  });
  console.log(res);
  return {
    list: res.data,
    total: res.total,
  };
}
async function addHandler() {
  const { result }: any = ElProDialogBox({
    title: "新增角色",
    render: addRole,
    renderProps: {
      column: addFormItems,
    },
    returnValue: true,
  });
  const value = await result;
  if (value) {
    console.log(value);
    UserAPI.addRole(value).then((res) => {
      console.log(res);
      ElMessage.success("添加成功");
      tableEl.value.refresh();
    });
  }
}
async function editHandler(item: any) {
  const itemData = deepClone(item);
  delete itemData.createdAt;
  delete itemData.updatedAt;
  // 查询权限列表
  const permissionList = await UserAPI.getRolePermissionList({
    roleId: itemData.id,
  });
  console.log(permissionList);
  itemData.permissionIds = permissionList.data.map((item: any) => [
    item.type,
    item.id,
  ]);
  const { result }: any = ElProDialogBox({
    title: "编辑角色",
    render: addRole,
    renderProps: {
      itemData: itemData,
    },
    returnValue: true,
  });
  const value = await result;
  if (value) {
    console.log(value);
    UserAPI.editeRole(value).then((res) => {
      console.log(res);
      ElMessage.success("编辑成功");
      tableEl.value.refresh();
    });
  }
}
async function deleteHandler(item: any) {
  await ElMessageBox.confirm("确定删除该角色吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
  });
  UserAPI.deleteRole({ id: item.id }).then((res) => {
    console.log(res);
    ElMessage.success("删除成功");
    tableEl.value.refresh();
  });
}
</script>

<template>
  <div>
    <PageLayout>
      <template #search>
        <el-pro-form
          :column-data="searchColumns"
          v-model="searchData"
          :table-component="tableEl"
        />
      </template>
      <template #operate>
        <div>
          <el-button type="primary" @click="addHandler">新增</el-button>
        </div>
        <div>
          <setting-button @click="tableEl?.openSettingDrawer" />
        </div>
      </template>
      <el-pro-table
        ref="tableEl"
        style="height: 100%"
        :column-data="tableColumns"
        :get-list-api="UserAPI.getRoleList"
        :page-change-scroll="true"
        height="100%"
        :query-props="{ countRes: 'total', pageIndex: 'pageIndex' }"
      >
        <!--   插槽渲染     -->
        <template #action="scope">
          <el-button
            type="primary"
            text
            size="small"
            @click="editHandler(scope.row)"
          >
            编辑
          </el-button>
          <el-button
            type="danger"
            text
            size="small"
            @click="deleteHandler(scope.row)"
          >
            删除
          </el-button>
        </template>
      </el-pro-table>
    </PageLayout>
  </div>
</template>

<style scoped lang="scss"></style>
