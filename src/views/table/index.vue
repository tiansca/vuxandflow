<script lang="ts" setup>
import { ref, reactive } from "vue";
import { VxeGridInstance, VxeGridProps } from "vxe-table";
import {
  DemoVO,
  getPubAdminDemoListPage,
  postPubAdminDemoSaveBatch,
} from "@/api/demo";
import "vxe-table/lib/style.css";
import "vxe-pc-ui/lib/style.css";

const gridOptions = reactive<VxeGridProps<DemoVO>>({
  id: "DemoOneList",
  height: "100%",
  keepSource: true,
  showOverflow: true,
  rowConfig: {
    isHover: true,
    isCurrent: true,
    height: 35,
  },
  sortConfig: {
    remote: true,
    multiple: true,
  },
  editConfig: {
    mode: "cell",
    showStatus: true,
    enabled: true,
    trigger: "dblclick",
  },
  editRules: {
    name: [{ required: true, message: "请输入名称" }],
  },
  customConfig: {
    storage: true,
    allowResizable: true, // 调整列宽
  },
  mouseConfig: {
    area: true,
  },
  columnConfig: {
    // isCurrent: true,
    // isHover: true,
    // resizable: true,
    // useKey: true，
    drag: true,
  },
  // currentColumnConfig: {
  //   beforeSelectMethod ({ column }) {
  //     return false
  //   }
  // },
  // currentRowConfig: {
  //   beforeSelectMethod () {
  //     return true
  //   }
  // },
  toolbarConfig: {
    refresh: true,
    zoom: true,
    buttons: [
      {
        name: "新增",
        code: "insert_edit",
        status: "primary",
        icon: "vxe-icon-add",
      },
      {
        name: "标记/删除",
        code: "mark_cancel",
        status: "error",
        icon: "vxe-icon-delete",
      },
      {
        name: "保存",
        code: "save",
        status: "success",
        icon: "vxe-icon-save",
      },
    ],
    enabled: true,
    custom: true,
  },
  formConfig: {
    titleWidth: 80,
    titleAlign: "right",
    // collapseStatus: false,
    items: [
      {
        field: "name",
        title: "名称",
        span: 6,
        itemRender: { name: "VxeInput" },
      },
      {
        field: "nickname",
        title: "昵称",
        span: 6,
        itemRender: { name: "VxeInput" },
      },
      {
        field: "code",
        title: "编码",
        span: 6,
        itemRender: { name: "VxeInput" },
      },
      {
        field: "amount",
        title: "金额",
        span: 6,
        itemRender: { name: "VxeNumberInput" },
        folding: true,
      },
      {
        field: "startDate",
        title: "开始时间",
        span: 6,
        folding: true,
        itemRender: { name: "VxeDatePicker", props: { clearable: true } },
      },
      {
        field: "endDate",
        title: "结束时间",
        span: 6,
        folding: true,
        itemRender: { name: "VxeDatePicker", props: { clearable: true } },
      },
      {
        span: 6,
        align: "right",
        collapseNode: true,
        itemRender: { name: "ListSearchBtn" },
      },
    ],
  },
  pagerConfig: {},
  columns: [
    { type: "checkbox", width: 60 },
    { type: "seq", width: 70 },
    {
      field: "name",
      title: "名称",
      minWidth: 200,
      editRender: { name: "VxeInput" },
    },
    {
      field: "code",
      title: "编码",
      sortable: true,
      width: 200,
      editRender: { name: "VxeInput" },
    },
    {
      field: "amount",
      title: "金额",
      sortable: true,
      width: 200,
      editRender: { name: "VxeNumberInput" },
    },
    {
      field: "nickname",
      title: "昵称",
      sortable: true,
      width: 200,
      editRender: { name: "VxeInput" },
    },
    {
      field: "commenceDate",
      title: "开工日期",
      width: 200,
      editRender: { name: "VxeDatePicker" },
    },
    {
      field: "describe",
      title: "描述",
      width: 200,
      editRender: { name: "VxeInput" },
    },
    {
      field: "updateTime",
      title: "最后更新时间",
      width: 160,
      formatter: "FormatDateTime",
      sortable: true,
    },
    {
      field: "createTime",
      title: "创建时间",
      width: 160,
      formatter: "FormatDateTime",
      sortable: true,
    },
    {
      field: "action",
      title: "操作",
      fixed: "right",
      width: 160,
      slots: { default: "action" },
    },
  ],
  proxyConfig: {
    form: true,
    sort: true,
    ajax: {
      query({ page, form, sorts }) {
        const params = {
          ...page,
          ...form,
          orderBy: sorts.map((item) => `${item.field}|${item.order}`).join(","),
        };
        return getPubAdminDemoListPage(params);
      },
      save({ body }) {
        return postPubAdminDemoSaveBatch({
          ...body,
        });
      },
    },
  },
  menuConfig: {
    header: {
      options: [
        [
          {
            code: "exportAll",
            name: "导出所有.csv",
            prefixConfig: { icon: "vxe-icon-download" },
            visible: true,
            disabled: false,
          },
        ],
      ],
    },
    body: {
      options: [
        [
          {
            code: "copy",
            name: "复制内容（Ctrl+C）",
            prefixConfig: { icon: "vxe-icon-copy" },
            visible: true,
            disabled: false,
          },
          { code: "clear", name: "清除内容", visible: true, disabled: false },
          { code: "reload", name: "刷新表格", visible: true, disabled: false },
        ],
        [
          {
            code: "fixed",
            name: "冻结列",
            children: [
              { code: "cancelFixed", name: "取消冻结" },
              {
                code: "fixedLeft",
                name: "冻结在左侧",
                prefixConfig: { icon: "vxe-icon-fixed-left" },
              },
              {
                code: "fixedRight",
                name: "冻结在右侧",
                prefixConfig: { icon: "vxe-icon-fixed-right" },
              },
            ],
          },
        ],
        [
          {
            code: "myPrint",
            name: "打印（Ctrl+P）",
            prefixConfig: { icon: "vxe-icon-print" },
            visible: true,
            disabled: false,
          },
          {
            code: "myExport",
            name: "导出.csv",
            prefixConfig: { icon: "vxe-icon-download" },
            visible: true,
            disabled: false,
          },
        ],
      ],
    },
    footer: {
      options: [
        [
          {
            code: "exportAll",
            name: "导出所有.csv",
            prefixConfig: { icon: "vxe-icon-download" },
            visible: true,
            disabled: false,
          },
        ],
      ],
    },
  },
});
function menuClickHandler(params: any) {
  console.log(params);
}
</script>
<template>
  <div
    style="height: calc(-84px + 100vh); padding: 16px; box-sizing: border-box"
  >
    <x-table :options="gridOptions" @menu-click="menuClickHandler" />
  </div>
</template>
