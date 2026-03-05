<script>
import { ElInput } from "element-plus";

export default {
  name: "DibInputNumber",
  components: { ElInput },
  props: {
    modelValue: {
      type: [String, Number],
      default: "",
    },
    precision: {
      type: [Number, undefined],
      default: undefined,
    },
    placeholder: {
      type: String,
      default: "",
    },
    min: {
      type: Number,
      default: 0,
    },
    max: {
      type: Number,
      default: 99999999999,
    },
    emptyValue: {
      type: [String, null],
      default: () => {
        return null;
      },
    },
  },
  data() {
    return {
      selfValue: "",
      flag: false, // 显示input-number
      needFocus: false,
      inputIsFocus: false,
    };
  },
  watch: {
    modelValue: {
      handler(n, o) {
        this.selfValue = n;
        if (o === "" && n) {
          setTimeout(() => {
            if (this.needFocus) {
              // this.$refs.input.focus()
              this.needFocus = false;
            }
          });
        }
        if (n === "") {
          this.flag = false;
        } else if (!this.inputIsFocus) {
          this.flag = true;
        }
      },
      immediate: true,
    },
    selfValue(n) {
      // this.$emit("update:model-value", n);
    },
  },
  mounted() {
    setTimeout(() => {
      if (this.modelValue === "" || this.modelValue === null) {
        console.log("update input");
        this.$emit("update:modelValue", this.emptyValue);
      }
    }, 100);
  },
  methods: {
    inputFocus() {
      // this.focus = true
      this.needFocus = true;
      this.inputIsFocus = true;
    },
    inputBlur() {
      // this.focus = false
      this.flag = true;
      this.inputIsFocus = false;
      // setTimeout(() => {
      // const inputNumberValue =
      //   this.$refs.inputNumber.$el.querySelector("input").value;
      // if (inputNumberValue) {
      console.log(this.selfValue);
      if (this.selfValue === "" || this.selfValue === null) {
        return this.$emit("update:modelValue", this.emptyValue);
      }
      this.selfValue = isNaN(Number(this.selfValue))
        ? null
        : Number(this.selfValue);
      this.$emit("update:modelValue", this.selfValue);
      // }
      // });
      // this.$emit("blur");
    },
    inputNumberBlur(e) {
      this.$emit("blur");
      this.$emit("update:modelValue", this.selfValue);
    },
    changeHandler(e) {
      this.$emit("valueChange", e);
    },
  },
};
</script>

<template>
  <div class="input-number-wrap">
    <el-input
      ref="inputNumber"
      v-model="selfValue"
      :placeholder="placeholder"
      @blur="inputBlur"
      @focus="inputFocus"
      @change="changeHandler"
      v-bind="$attrs"
    >
      <template v-if="$slots.prefix" #prefix>
        <slot name="prefix"></slot>
      </template>
      <template v-if="$slots.suffix" #suffix>
        <slot name="suffix"></slot>
      </template>
    </el-input>
  </div>
</template>

<style scoped lang="scss">
.input-number-wrap {
  width: 100%;
  height: 32px;
  font-size: 0;
}
.el-input-number {
  //line-height: 32px;
  width: 100%;
  &.align-left {
    :deep(.el-input__wrapper) {
      //padding: 2px 11px 1px;
      padding-left: 11px;
      padding-right: 11px;
      input {
        text-align: left;
        //height: 100%;
      }
    }
  }
}
</style>
