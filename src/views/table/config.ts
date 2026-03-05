// import DibInputNumber from "@/components/DibInputNumber/proxy.vue";
import avatarSelect from "@/views/table/components/avatarSelect.vue";
import UserAPI from "@/api/user";

export const addFormItems = [
  {
    type: "input",
    label: "用户名",
    prop: "username",
    placeholder: "请输入用户名",
    // 必填，长度4-16位
    rules: [
      { required: true, message: "请输入用户名", trigger: "blur" },
      { min: 2, max: 16, message: "长度在 2 到 16 个字符", trigger: "blur" },
      // 只能包含 字母、数字、下划线
      { pattern: /^[a-zA-Z0-9_]+$/, message: "只能包含 字母、数字、下划线" },
    ],
  },
  {
    type: "input",
    label: "密码",
    prop: "password",
    placeholder: "请输入密码",
    // 必填，长度6-16位
    rules: [
      { required: true, message: "请输入密码", trigger: "blur" },
      { min: 6, max: 16, message: "长度在 6 到 16 个字符", trigger: "blur" },
    ],
  },
  {
    type: "input",
    label: "邮箱",
    prop: "email",
    placeholder: "请输入电子邮箱",
    rules: [
      { required: true, message: "请输入邮箱", trigger: "blur" },
      {
        type: "email",
        message: "请输入正确的邮箱地址",
        trigger: ["blur", "change"],
      },
    ],
  },
  {
    type: "input",
    label: "昵称",
    prop: "nickname",
    placeholder: "请输入昵称",
    rules: [
      { min: 2, max: 16, message: "长度在 2 到 16 个字符", trigger: "blur" },
    ],
  },
  {
    type: "custom",
    prop: "avatar",
    label: "头像",
    component: avatarSelect,
    rules: [
      {
        validator: (rule: any, value: any, callback: any) => {
          if (value === "tailoring") {
            callback(new Error("请确认上传头像"));
          } else {
            callback();
          }
        },
        trigger: "blur",
      },
    ],
  },
];

export const editFormItems = [
  {
    type: "input",
    label: "用户名",
    prop: "username",
    placeholder: "请输入用户名",
    // 必填，长度4-16位
    rules: [
      { required: true, message: "请输入用户名", trigger: "blur" },
      { min: 2, max: 16, message: "长度在 2 到 16 个字符", trigger: "blur" },
    ],
  },
  {
    type: "input",
    label: "密码",
    prop: "password",
    placeholder: "不修改密码则留空",
    // 必填，长度6-16位
    rules: [
      { min: 6, max: 16, message: "长度在 6 到 16 个字符", trigger: "blur" },
    ],
  },
  {
    type: "input",
    label: "邮箱",
    prop: "email",
    placeholder: "请输入电子邮箱",
    rules: [
      { required: true, message: "请输入邮箱", trigger: "blur" },
      {
        type: "email",
        message: "请输入正确的邮箱地址",
        trigger: ["blur", "change"],
      },
    ],
  },
  {
    type: "select",
    label: "状态",
    prop: "status",
    clearable: false,
    getDicFn: async () => {
      return [
        {
          label: "启用",
          value: 1,
        },
        {
          label: "禁用",
          value: 0,
        },
      ];
    },
  },
  {
    type: "input",
    label: "昵称",
    prop: "nickname",
    placeholder: "请输入昵称",
    rules: [
      { min: 2, max: 16, message: "长度在 2 到 16 个字符", trigger: "blur" },
    ],
  },
  {
    type: "custom",
    prop: "avatar",
    label: "头像",
    component: avatarSelect,
    // 不能为tailoring
    rules: [
      {
        validator: (rule: any, value: any, callback: any) => {
          if (value === "tailoring") {
            callback(new Error("请确认上传头像"));
          } else {
            callback();
          }
        },
        trigger: "blur",
      },
    ],
  },
];

export const addPermissionItems = [
  {
    type: "input",
    label: "权限名",
    prop: "name",
    placeholder: "请输入权限名",
    // 必填，长度4-16位
    rules: [
      { required: true, message: "请输入权限名", trigger: "blur" },
      { min: 2, max: 16, message: "长度在 2 到 16 个字符", trigger: "blur" },
    ],
  },
  {
    type: "input",
    label: "权限标识",
    prop: "key",
    placeholder: "请输入权限标识",
    // 必填，长度4-16位
    rules: [
      { required: true, message: "请输入权限标识", trigger: "blur" },
      { min: 2, max: 50, message: "长度在 2 到 50 个字符", trigger: "blur" },
    ],
  },
  {
    type: "select",
    label: "权限类型",
    prop: "type",
    clearable: false,
    rules: [{ required: true, message: "请选择权限类型", trigger: "blur" }],
    getDicFn: async () => {
      return permissionTypeList;
    },
  },
  {
    type: "select",
    label: "权限状态",
    prop: "status",
    clearable: false,
    getDicFn: async () => {
      return [
        {
          label: "启用",
          value: 1,
        },
        {
          label: "禁用",
          value: 0,
        },
      ];
    },
  },
];

export const permissionTypeList = [
  {
    label: "系统",
    value: 1,
  },
  {
    label: "页面",
    value: 2,
  },
  {
    label: "按钮",
    value: 3,
  },
  {
    label: "Api",
    value: 4,
  },
];

export const addRoleFormItems = [
  {
    label: "角色名称",
    prop: "name",
    type: "input",
    placeholder: "请输入角色名称",
    rules: [
      {
        required: true,
        message: "请输入角色名称",
        trigger: "blur",
      },
      {
        min: 2,
        max: 16,
        message: "长度在 2 到 16 个字符",
        trigger: "blur",
      },
    ],
  },
  {
    label: "角色标识",
    prop: "key",
    type: "input",
    placeholder: "请输入角色标识",
    rules: [
      {
        required: true,
        message: "请输入角色标识",
        trigger: "blur",
      },
      {
        min: 2,
        max: 16,
        message: "长度在 2 到 16 个字符",
        trigger: "blur",
      },
    ],
  },
  {
    label: "角色权限",
    prop: "permissionIds",
    type: "cascade",
    placeholder: "请选择角色权限",
    props: {
      children: "children",
      label: "name",
      value: "id",
    },
    getDicFn: async () => {
      const res = await UserAPI.getPermissionTree({});
      console.log(res);
      return res.data;
    },
    multiple: true,
    showAllValueLevels: false,
    collapseTags: false,
  },
  {
    label: "角色状态",
    prop: "status",
    type: "select",
    placeholder: "请选择角色状态",
    getDicFn: () => {
      return [
        {
          label: "启用",
          value: 1,
        },
        {
          label: "禁用",
          value: 0,
        },
      ];
    },
  },
  {
    label: "默认角色",
    prop: "isDefault",
    type: "select",
    placeholder: "是否将本角色设置为默认角色",
    clearable: false,
    getDicFn: () => {
      return [
        {
          label: "是",
          value: 1,
        },
        {
          label: "否",
          value: 0,
        },
      ];
    },
  },
];

export const editRoleFormItems = [
  {
    label: "角色",
    prop: "roleIds",
    type: "select",
    placeholder: "请选择角色名称",
    multiple: true,
    getDicFn: async () => {
      const res = await UserAPI.getRoleList({ pageSize: 100 });
      if (!res.data) {
        return [];
      }
      return res.data.map((item: any) => {
        return {
          label: item.name,
          value: item.id,
        };
      });
    },
    // 不折叠
    collapseTags: false,
  },
];
