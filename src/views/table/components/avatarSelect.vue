<template>
  <div>
    <el-upload
      class="avatar-uploader"
      ref="fileInput"
      type="file"
      :on-change="onFileChange"
      :show-file-list="false"
      :file-list="fileList"
      :auto-upload="false"
      v-if="!imageSrc"
    >
      <img v-if="croppedImage && confirm" :src="croppedImage" class="avatar" />
      <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
    </el-upload>
    <Cropper
      v-if="imageSrc && !confirm"
      :src="imageSrc"
      :stencil-props="{ aspectRatio: 1, maxWidth: '100px' }"
      @change="onCrop"
    />
    <el-button
      v-if="croppedImage && !confirm"
      @click="uploadAvatar"
      size="small"
    >
      确认上传
    </el-button>
  </div>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { Cropper } from "vue-advanced-cropper";
import "vue-advanced-cropper/dist/style.css";
import { Plus } from "@element-plus/icons-vue";

const props = defineProps({
  modelValue: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:modelValue"]);

const imageSrc = ref(null);
const croppedImage = ref<string | null>(null);
const confirm = ref(false);
const fileInput = ref(null);
const fileList = ref([]);

const onFileChange = (e) => {
  if (e && e.raw) {
    confirm.value = false;
    imageSrc.value = URL.createObjectURL(e.raw);
    emit("update:modelValue", "tailoring");
  }
};

const onCrop = ({ canvas }) => {
  // 创建新的canvas，并将裁剪后的图像绘制到canvas上
  canvas.toBlob((blob: Blob) => {
    const resBlob = URL.createObjectURL(blob);
    const image = new Image();
    image.src = resBlob;
    image.style.width = "80px";
    image.style.height = "80px";
    image.onload = () => {
      // 创建一个新的canvas，并将裁剪后的图像绘制到canvas上
      const croppedCanvas = document.createElement("canvas");
      croppedCanvas.width = 80;
      croppedCanvas.height = 80;
      const croppedCtx = croppedCanvas.getContext("2d");
      croppedCtx?.drawImage(image, 0, 0, 80, 80);
      croppedImage.value = croppedCanvas.toDataURL("image/jpeg", 0.75);
    };
  });
};

const uploadAvatar = () => {
  if (croppedImage.value) {
    console.log(croppedImage.value);
    console.log(croppedImage.value?.length);
    confirm.value = true;
    imageSrc.value = null;
    // 上传 croppedImage.value 到服务器
    emit("update:modelValue", croppedImage.value);
  }
};

watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal && newVal !== "tailoring") {
      croppedImage.value = newVal;
      confirm.value = true;
    } else {
      croppedImage.value = null;
    }
  },
  { immediate: true }
);
function isNotUpload() {
  return croppedImage.value && !confirm.value;
}
defineExpose({
  isNotUpload,
});
</script>
<style lang="scss" scoped>
.avatar-uploader .avatar {
  width: 100px;
  height: 100px;
  display: block;
}
</style>

<style>
.avatar-uploader .el-upload {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.avatar-uploader .el-upload:hover {
  border-color: var(--el-color-primary);
}

.el-icon.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  text-align: center;
}
</style>
