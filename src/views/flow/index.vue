<script setup lang="ts">
import FlowGraph from "@/components/FlowGraph/index.vue";
import { ref } from "vue";
const edit = ref(true);
let cacheData = localStorage.getItem("flowDataAutoSave");
if (cacheData) {
  cacheData = JSON.parse(cacheData);
}
const currFlowData = ref(cacheData || {});
const hasChange = ref(false);
const flowGraph = ref();
function historyChangeHandler(args: any) {
  console.log(args);
  hasChange.value = true;
  const flowData = flowGraph.value.getData();
  const flowDataStr = JSON.stringify(flowData);
  localStorage.setItem("flowDataAutoSave", flowDataStr);
}
</script>

<template>
  <div style="height: calc(-84px + 100vh)">
    <flow-graph
      ref="flowGraph"
      :editable="edit"
      :flow-data="currFlowData"
      @history:change="historyChangeHandler"
    />
  </div>
</template>

<style scoped lang="scss"></style>
