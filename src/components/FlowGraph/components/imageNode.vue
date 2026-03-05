<script setup lang="ts">
const { proxy } = getCurrentInstance() as ComponentInternalInstance;
import { getFileUrl } from "../ts/util";
import { globalHeaders } from "@/utils/request";
import { useUserStore } from "@/store/modules/user";
// import customNode from '@/components/FlowGraph/components/customNode.vue';

const baseNode = ref();
const imgEl = ref();
const minWidth = ref(80);
const minHeight = ref(40);
const emit = defineEmits(["imgLoad"]);
const baseNodeProperties = computed(() => {
  return baseNode.value?.properties;
});
const editable = inject("editable");
const ratio = ref(1);
const style = computed(() => {
  if (!baseNodeProperties.value) {
    return {
      width: "100%",
      height: "100%",
    };
  }
  return {
    width:
      baseNodeProperties.value?.width -
      (baseNodeProperties.value?.borderWidth * 2 || 0) +
      "px",
    height:
      baseNodeProperties.value?.height -
      (baseNodeProperties.value?.borderWidth * 2 || 0) +
      "px",
  };
});
const nodeTxet = computed(() => {
  return baseNodeProperties.value?.text;
});
watch(nodeTxet, () => {
  if (baseNode.value && !baseNodeProperties.value.loaded) {
    console.error("重新计算宽度", baseNodeProperties.value);
    const text = baseNodeProperties.value.text;
    if (!text) {
      return { width: "100%", height: "100%" };
    }
    // 获取text链接图片的宽度和高度
    const image = new Image();
    image.src = getFileUrl(text);
    image.onload = () => {
      ratio.value = image.width / image.height;
      console.log("imageSize", image.width, image.height);
      let width = image.width;
      let height = image.height;
      if (width > 2000) {
        width = 2000;
        height = 2000 / ratio.value;
      }
      baseNode.value.updateProperties({
        loaded: true,
      });
    };
    return;
    // if (width > minWidth.value)
    // }
  }
});
const getStyle: any = computed(() => {});
const getBorderStyle: any = computed(() => {
  if (baseNode.value) {
    const { width, height } = baseNode.value.properties;
    return {
      width: width + "px",
      height: height + "px",
    };
  }
  return {
    width: minWidth.value + "px",
    height: minHeight.value + "px",
  };
});
const getImgStyle: any = computed(() => {
  if (baseNodeProperties.value) {
    const { width, height } = baseNodeProperties.value;
    return {
      width: width - (baseNodeProperties.value?.borderWidth * 2 || 0) + "px",
      height: height - (baseNodeProperties.value?.borderWidth * 2 || 0) + "px",
    };
  }
  return {
    width: "100%",
    height: "100%",
  };
});

function imgMounseDown(event: MouseEvent) {
  // 阻止默认事件
  event.preventDefault();
  // event.stopPropagation();
}
function imgLoad() {
  emit("imgLoad");
  setTimeout(() => {
    baseNode.value?.translateCenter();
  }, 100);
}
watch(
  () => baseNodeProperties.value?.borderWidth,
  (newVal) => {
    const imageWidth = imgEl.value?.offsetWidth;
    const imageHeight = imgEl.value?.offsetHeight;
    if (imageWidth && imageHeight) {
      baseNode.value?.updateSize(imageWidth, imageHeight);
    }
    console.log("imageSize", imageWidth, imageHeight);
  }
);
// 文件上传
const upload = reactive<UploadOption>({
  headers: globalHeaders(),
  url: import.meta.env.VITE_APP_BASE_API + "/resource/oss/upload",
});
const userStore = useUserStore();
const router = useRouter();
// 图片上传成功返回图片地址
const handleUploadSuccess = (res: any) => {
  // 如果上传成功
  if (res.code === 200) {
    // 获取富文本实例
    console.log(res.data.url);
    proxy?.$modal.closeLoading();
    // 设置节点图片地址
    baseNode.value?.updateText(res.data.url);
  } else {
    if (res.code === 401) {
      proxy?.$modal.closeLoading();
      proxy?.$modal.msgError("登录已过期，请重新登录");
      userStore.logout().then(() => {
        router.replace({
          path: "/login",
          query: {
            redirect: encodeURIComponent(
              router.currentRoute.value.fullPath || "/"
            ),
          },
        });
        proxy?.$tab.closeAllPage();
      });
      return;
    }
    proxy?.$modal.msgError("图片插入失败");
    proxy?.$modal.closeLoading();
  }
};

// 图片上传前拦截
const handleBeforeUpload = (file: any) => {
  const type = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  const isJPG = type.includes(file.type);
  //检验文件格式
  if (!isJPG) {
    proxy?.$modal.msgError(`图片格式错误!`);
    return false;
  }
  const maxSize = 5;
  // 校检文件大小
  const isLt = file.size / 1024 / 1024 < maxSize;
  if (!isLt) {
    proxy?.$modal.msgError(`上传文件大小不能超过 ${maxSize} MB!`);
    return false;
  }
  proxy?.$modal.loading("正在上传文件，请稍候...");
  return true;
};

// 图片失败拦截
const handleUploadError = (err: any) => {
  console.log(err);
  debugger;
  proxy?.$modal.msgError("上传文件失败");
};
</script>

<template>
  <custom-node ref="baseNode" boxSize="content">
    <template
      #default="{ text, color, backgroundColor, borderColor, borderWidth }"
    >
      <div class="task-wrap">
        <div
          class="start-text node-text-content"
          :style="{ ...style, color: color }"
        >
          <img
            v-if="text"
            ref="imgEl"
            @dblclick.stop
            @mousedown="imgMounseDown"
            @load="imgLoad"
            :src="getFileUrl(text)"
            alt="image"
            style="width: 100%; height: 100%; object-fit: contain"
          />
          <el-upload
            v-else-if="editable"
            class="avatar-uploader"
            :action="upload.url"
            :show-file-list="false"
            :headers="upload.headers"
            :before-upload="handleBeforeUpload"
            :on-success="handleUploadSuccess"
            :on-error="handleUploadError"
            accept="image/jpeg, image/jpg, image/png, image/webp, .jpg, .jpeg, .png, webp"
          >
            <el-button
              plain
              icon="Plus"
              type="primary"
              :style="{ ...getImgStyle }"
              style="font-size: 20px"
            >
              上传
            </el-button>
          </el-upload>
        </div>
      </div>
    </template>
  </custom-node>
</template>

<style scoped lang="scss">
.task-wrap {
  align-items: center;
  justify-content: center;
  .start-text {
    font-size: 12px;
    text-align: left;
    line-height: 1.5;
    display: inline-block;
    margin: 0;
    // position: relative;
    // 强制换行
    overflow-wrap: break-word;
    word-break: break-word;
    white-space: normal; /* 确保不会阻止换行 */
    border: none;
    padding: 0;
  }
}
</style>
