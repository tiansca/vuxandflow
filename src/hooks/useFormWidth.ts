import { useDebounceFn } from "@vueuse/core";
export const useFormWidth = (
  targetElement: any, // form
  container: any, // box
  showAll: any
) => {
  function elIsInner(el: any, containerSize: any) {
    const elSize = el.getBoundingClientRect();
    // console.log(elSize);
    return (
      elSize.top >= containerSize.top &&
      elSize.top + elSize.height <= containerSize.top + containerSize.height
    );
  }
  const running = ref(false);
  const showCount = ref(1);
  const formHeight = ref(0);
  const first = ref(true);
  function calculate(
    target: HTMLElement,
    container: HTMLElement,
    showAll: any
  ) {
    // console.log("更新form");
    const formItems = target.querySelectorAll(".el-form-item");
    const containerSize = container.getBoundingClientRect();
    // console.log(showAll);
    let find = false;
    if (formItems?.length && !showAll.value) {
      // 展示全部时不更新
      for (let a = 0; a < formItems.length; a++) {
        const isInner = elIsInner(formItems[a], containerSize);
        // console.log(isInner, formItems[a], a);
        if (!isInner) {
          showCount.value = a;
          // console.log("第几个", running.value, a);
          find = true;
          break;
        }
      }
      if (!find) {
        // console.log("全部可见");
        showCount.value = formItems.length;
      }
    }
    running.value = false;
  }
  const debouncedFn = useDebounceFn(() => {
    resizeHandler();
  }, 100);
  onMounted(() => {
    if (!targetElement.value || !targetElement.value.$el) {
      console.log("form不存在");
      return { running, showCount };
    }
    targetElement = targetElement.value.$el;
    container = container.value;
    // resizeObserver.observe(container);
    window.removeEventListener("resize", debouncedFn);
    window.addEventListener("resize", debouncedFn);
    resizeHandler();
    console.log("mounted");
  });
  onActivated(() => {
    if (!first.value) {
      window.removeEventListener("resize", debouncedFn);
      window.addEventListener("resize", debouncedFn);
      resizeHandler();
      console.log("active");
    } else {
      first.value = false;
    }
  });
  onDeactivated(() => {
    window.removeEventListener("resize", debouncedFn);
  });
  const sleep = (time = 100) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(time);
      }, time);
    });
  };
  const resizeHandler = async () => {
    running.value = true;
    await sleep(50);
    formHeight.value = Math.floor(targetElement.getBoundingClientRect().height);
    // console.log(formHeight.value);
    if (formHeight.value === 0) {
      running.value = false;
      return;
    }
    calculate(targetElement, container, showAll);
  };
  return { running, showCount, formHeight };
};
