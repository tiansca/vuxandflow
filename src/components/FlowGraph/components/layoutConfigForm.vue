<script setup lang="ts">
import { ElInputNumber } from 'element-plus';
import { ElProForm } from 'el-pro-suite';

  const props = defineProps({
    configData: {
      type: Object,
      required: true
    }
  })
  const selfForm = ref({...props.configData})
  const formRef = ref()
  const columns = [
    { 
      label: '布局方向',
      prop: 'rankdir',
      type: 'select',
      getDicFn: function() {
        return [
          { label: '从上到下', value: 'TB' },
          { label: '从左到右', value: 'LR' },
          { label: '从下到上', value: 'BT' },
          { label: '从右到左', value: 'RL' }
        ]
      },
      rules: [
        { required: true, message: '请选择布局方向', trigger: 'change' }
      ]
    },
    { 
      label: '对齐方式',
      prop: 'align',
      type: 'select',
      getDicFn: function() {
        // 节点对齐方式，'UL'(上左), 'UR'(上右), 'DL'(下左), 'DR'(下右)
        return [
          { label: '居中', value: 'default' },
          { label: '上左', value: 'UL' },
          { label: '上右', value: 'UR' },
          { label: '下左', value: 'DL' },
          { label: '下右', value: 'DR' }
        ]
      },
      rules: [
        { required: true, message: '请选择对齐方式', trigger: 'change' }
      ]
    },
    { 
      label: '节点间距',
      prop: 'nodesep',
      type: 'custom',
      component: ElInputNumber,
      componentProps: {
        placeholder: '请输入节点间距',
        min: 50,
        max: 300,
        step: 5,
      },
      rules: [
        { required: true, message: '请输入节点间距', trigger: 'change' }
      ]
    },
    { 
      label: '层级间距',
      prop: 'ranksep',
      type: 'custom',
      component: ElInputNumber,
      componentProps: {
        placeholder: '请输入层级间距',
        min: 50,
        max: 300,
        step: 5,
      },
      rules: [
        { required: true, message: '请输入层级间距', trigger: 'change' }
      ]
    }
  ]
  const validator = async () => {
  await formRef.value.validator()
}
  // 获取表单数据
  const getValue = () => {
  return selfForm.value
}
  defineExpose({ validator, getValue })
</script>

<template> 
 <el-pro-form
    ref="formRef"
    v-model="selfForm"
    :columnData="columns"
    label-width="100px"
    type="form"
  />
</template>