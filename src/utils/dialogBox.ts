// import { createApp } from "vue";
import Dialog from "@/components/Dialog/index.vue";

export default ({
  title,
  render,
  width,
  renderProps,
  headerSlot,
  footerSlot,
}: any) => {
  return new Promise((resolve, reject) => {
    const mountNode = document.createElement("div");
    const visible = ref(true);
    const instance = createApp(Dialog, {
      title,
      modelValue: visible,
      "onUpdate:modelValue": (val: any) => {
        visible.value = val;
      },
      render,
      width,
      renderProps,
      onCancel: (error: any) => {
        setTimeout(() => {
          instance.unmount();
          document.body.removeChild(mountNode);
        }, 300);
        reject(error || "cancel");
      },
      onConfirm: async (value: any) => {
        setTimeout(() => {
          instance.unmount();
          document.body.removeChild(mountNode);
        }, 300);
        resolve(value);
      },
      headerSlot,
      footerSlot,
    });

    document.body.appendChild(mountNode);
    instance.mount(mountNode);
  });
};
