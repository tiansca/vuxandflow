import avatarSelect from "@/views/table/components/avatarSelect.vue";
import AvatarImage from "./components/avatarImage.vue";

export const editFormItems = [
  {
    type: "input",
    label: "用户名",
    prop: "username",
    placeholder: "请输入用户名",
    // 必填，长度4-16位
    rules: [
      { required: true, message: "请输入用户名", trigger: "blur" },
      { min: 4, max: 16, message: "长度在 4 到 16 个字符", trigger: "blur" },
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

export const detailFormItems = [
  {
    type: "input",
    label: "用户名",
    prop: "username",
    placeholder: "",
    disabled: true,
    // 必填，长度4-16位
  },
  {
    type: "input",
    label: "昵称",
    prop: "nickname",
    placeholder: " ",
    disabled: true,
  },
  {
    type: "custom",
    prop: "avatar",
    label: "头像",
    component: AvatarImage,
  },
];
