<script lang="ts" setup>
import { ref, reactive, onBeforeUnmount, nextTick, onMounted } from "vue";
import { VxeGridInstance, VxeGridProps } from "vxe-table";
import { VxeUI } from "vxe-pc-ui";
import {
  DemoVO,
  getPubAdminDemoListPage,
  postPubAdminDemoSaveBatch,
  deletePubAdminDemoDelete,
} from "@/api/demo";
// import { deepClone } from "@/utils/index";
import { deepClone } from "@/utils/common";
import XEClipboard from "xe-clipboard";
import { VxeGrid } from "vxe-table";
import "vxe-table/lib/style.css";
import "vxe-pc-ui/lib/style.css";

const props = defineProps({
  options: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(["menuClick"]);

const gridRef = ref<VxeGridInstance<DemoVO>>();
const boxSelection = computed(() => {
  return props.options?.mouseConfig?.area || false;
});

const removeRow = async (row: DemoVO) => {
  const $grid = gridRef.value;
  if ($grid && $grid.isInsertByRow(row)) {
    $grid.remove(row);
    return;
  }
  const type = await VxeUI.modal.confirm({
    content: `请确认是否删除 “ ${row.name} ”？`,
  });
  if (type === "confirm") {
    deletePubAdminDemoDelete({ _id: row._id }).then(() => {
      if ($grid) {
        $grid.commitProxy("query");
      }
      VxeUI.modal.message({
        content: "删除成功",
        status: "success",
      });
    });
  }
};

// 选择功能
// #region 以下是鼠标选中功能

// 鼠标滑动选中
const isSelecting = ref(false); // 是否正在进行选择操作,默认为false
let selectionStart = reactive({ rowIndex: -1, cellIndex: -1 }); // 选择操作起始单元格位置
let selectionEnd = reactive({ rowIndex: -1, cellIndex: -1 }); // 选择操作结束单元格位置

// 获取页面ref节点
// 获取vxetable表格节点
// let xGrid = ref();
const cellarea = ref();
const leftfixedcellarea = ref();
const rightfixedcellarea = ref();

const isEditView = ref(true);
const lineHeight = ref(35);

// 返回table的ref名称
const getTablexGrid = (): any => {
  return gridRef.value;
};
// 监听复制事件
function copyEventHandler(event: any) {
  if (selectionEnd.rowIndex === -1) {
  } else {
    event.preventDefault();
    const paste = (event.clipboardData || window.clipboardData).getData("text");
    if (isEditView.value) {
      pasteEvent(paste);
    }
  }
}
// 删除所选单元格的值
const deleteEventHandler = function (event: any) {
  console.log(event);
  console.log(selectionStart, selectionEnd);
  const rowStartIndex = Math.min(
    selectionStart.rowIndex,
    selectionEnd.rowIndex
  );
  const rowEndIndex = Math.max(selectionStart.rowIndex, selectionEnd.rowIndex);
  const colStartIndex = Math.min(
    selectionStart.cellIndex,
    selectionEnd.cellIndex
  );
  const colEndIndex = Math.max(
    selectionStart.cellIndex,
    selectionEnd.cellIndex
  );
  const $grid = getTablexGrid();
  const tableColumn = $grid.getTableColumn().visibleColumn;
  const tableData = $grid.getTableData().visibleData;

  // 遍历行
  for (let i = rowStartIndex; i <= rowEndIndex; i++) {
    // 遍历列
    for (let j = colStartIndex; j <= colEndIndex; j++) {
      // 获取列配置
      const column = tableColumn[j];
      if (column.editRender) {
        const row = tableData[i];
        row[column.field] = "";
      }
    }
  }
};
const tableCopy = (event) => {
  if (event.ctrlKey && event.key === "c") {
    console.log("Ctrl + C event triggered!");
    if (selectionEnd.rowIndex !== -1) {
      copyEvent(event);
    }
  } else if (event.ctrlKey && event.key === "v") {
    window.addEventListener("paste", copyEventHandler);
  }
  // 方向键
  if (
    event.key === "ArrowUp" ||
    event.key === "ArrowDown" ||
    event.key === "ArrowLeft" ||
    event.key === "ArrowRight"
  ) {
    if (selectionEnd.rowIndex !== -1) {
      if (cellMenuVisible.value) {
        return;
      }
      arrowKeyEvent(event);
    }
  }
  // delete
  if (event.key === "Delete") {
    deleteEventHandler(event);
  }
};
// 方向键
const arrowKeyEvent = (event: any) => {
  // 判断聚焦元素是否在表格内
  console.log("方向键", event);
  if (selectionStart.rowIndex === -1) {
    return;
  }
  console.log("selectionStart", selectionStart);
  console.log("selectionEnd", selectionEnd);
  // selectionStart.rowIndex = selectionStart.rowIndex - 1
  switch (event.code) {
    case "ArrowUp":
      selectionStart.rowIndex = selectionStart.rowIndex - 1;
      break;
    case "ArrowDown":
      selectionStart.rowIndex = selectionStart.rowIndex + 1;
      break;
    case "ArrowLeft":
      selectionStart.cellIndex = selectionStart.cellIndex - 1;
      break;
    case "ArrowRight":
      selectionStart.cellIndex = selectionStart.cellIndex + 1;
      break;
  }
  if (selectionStart.rowIndex < 0) {
    selectionStart.rowIndex = 0;
  }
  if (selectionStart.cellIndex < 0) {
    selectionStart.cellIndex = 0;
  }
  if (
    selectionStart.rowIndex >
    getTablexGrid().$el.querySelector(".vxe-table--main-wrapper table tbody")
      .rows.length -
      1
  ) {
    selectionStart.rowIndex =
      getTablexGrid().$el.querySelector(".vxe-table--main-wrapper table tbody")
        .rows.length - 1;
  }
  if (
    selectionStart.cellIndex >
    getTablexGrid().$el.querySelector(".vxe-table--main-wrapper table tbody")
      .rows[0].cells.length -
      1
  ) {
    selectionStart.cellIndex =
      getTablexGrid().$el.querySelector(".vxe-table--main-wrapper table tbody")
        .rows[0].cells.length - 1;
  }
  selectionEnd.rowIndex = selectionStart.rowIndex;
  selectionEnd.cellIndex = selectionStart.cellIndex;
  setselectedCellArea();
  // event.preventDefault()
};
// 添加事件
const addListener = () => {
  // 添加多选列
  nextTick(() => {
    if (getTablexGrid()?.$el) {
      // window.addEventListener('mousedown', tableOutDestroyAreaBox); //给window添加鼠标按下事件,判断是否在表格外,是销毁
      window.addEventListener("mouseup", tbodymouseup); // 给window添加鼠标松开事件
      window.addEventListener("keydown", tableCopy); // 给window添加键盘按下事件
      const tbody =
        getTablexGrid() &&
        getTablexGrid().$el.querySelector(
          ".vxe-table--main-wrapper table tbody"
        ); // 获取tbody区域

      if (tbody) {
        tbody.addEventListener("mousedown", tbodymousedown); // 给表格中的tbody添加鼠标按下事件
        tbody.addEventListener("mousemove", tbodymousemove); // 给表格中的tbody添加鼠标移动事件
        tbody.addEventListener("mouseout", throttle(tbodymouseout, 50)); // 给表格中的tbody添加鼠标移出事件
        tbody.addEventListener("click", tableCellClick); // 添加左键单击事件
        // tbody.addEventListener('copy', (event) => {
        //     copyEvent(event);
        // });
        tbody.oncontextmenu = tableCellMenuClick; // 添加右键菜单事件
      }

      const bodyWrapper = getTablexGrid().$el.querySelector(
        ".vxe-table--main-wrapper .vxe-table--body-wrapper"
      ); // 获取正常区域的body
      if (bodyWrapper && cellarea.value) {
        // 注意这里的ref名称，这里是非fixed区域的框的名称
        bodyWrapper.appendChild(cellarea.value); // 添加范围框元素
      }
      setTimeout(() => {
        // #region 左侧固定列
        const leftfixedtbody = getTablexGrid().$el.querySelector(
          ".vxe-table--fixed-wrapper .vxe-table--fixed-left-wrapper .vxe-table--body-wrapper table tbody"
        ); // 获取fixedtbody区域

        if (leftfixedtbody) {
          leftfixedtbody.addEventListener("mousedown", tbodymousedown); // 给表格中的leftfixedtbody添加鼠标按下事件
          leftfixedtbody.addEventListener("mousemove", tbodymousemove); // 给表格中的leftfixedtbody添加鼠标移动事件
          leftfixedtbody.addEventListener(
            "mouseout",
            throttle(tbodymouseout, 50)
          ); // 给表格中的leftfixedtbody添加鼠标移出事件
          leftfixedtbody.addEventListener("click", tableCellClick); // 添加单击事件
          leftfixedtbody.oncontextmenu = tableCellMenuClick; // 添加右键菜单事件
        }

        const leftFixedBodyWrapper = getTablexGrid().$el.querySelector(
          ".vxe-table--fixed-wrapper .vxe-table--fixed-left-wrapper .vxe-table--body-wrapper"
        );
        if (leftFixedBodyWrapper && leftfixedcellarea.value) {
          // 注意这里的ref名称，这里是fixed区域的框的名称
          leftFixedBodyWrapper.appendChild(leftfixedcellarea.value);
        }
        // #endregion

        // #region 右侧固定列
        const rightfixedtbody = getTablexGrid().$el.querySelector(
          ".vxe-table--fixed-wrapper .vxe-table--fixed-right-wrapper .vxe-table--body-wrapper table tbody"
        ); // 获取fixedtbody区域

        if (rightfixedtbody) {
          rightfixedtbody.addEventListener("mousedown", tbodymousedown); // 给表格中的rightfixedtbody添加鼠标按下事件
          rightfixedtbody.addEventListener("mousemove", tbodymousemove); // 给表格中的rightfixedtbody添加鼠标移动事件
          rightfixedtbody.addEventListener(
            "mouseout",
            throttle(tbodymouseout, 50)
          ); // 给表格中的rightfixedtbody添加鼠标移出事件
          rightfixedtbody.addEventListener("click", tableCellClick); // 添加单击事件
          rightfixedtbody.oncontextmenu = tableCellMenuClick; // 添加右键菜单事件
        }

        const rightFixedBodyWrapper = getTablexGrid().$el.querySelector(
          ".vxe-table--fixed-wrapper .vxe-table--fixed-right-wrapper .vxe-table--body-wrapper"
        );
        if (rightFixedBodyWrapper && rightfixedcellarea.value) {
          // 注意这里的ref名称，这里是fixed区域的框的名称
          rightFixedBodyWrapper.appendChild(rightfixedcellarea.value);
        }
        // #endregion
      }, 100);
    }
  });
};
// 移除事件
const removeListener = () => {
  // 添加多选列
  nextTick(() => {
    if (getTablexGrid()?.$el) {
      // window.removeEventListener('mousedown', tableOutDestroyAreaBox); //给window添加鼠标按下事件,判断是否在表格外,是销毁
      window.removeEventListener("mouseup", tbodymouseup); // 给window添加鼠标松开事件
      window.removeEventListener("keydown", tableCopy); // 给window添加键盘按下事件
      window.removeEventListener("paste", copyEventHandler);
      const tbody =
        getTablexGrid() &&
        getTablexGrid().$el.querySelector(
          ".vxe-table--main-wrapper table tbody"
        ); // 获取tbody区域

      if (tbody) {
        tbody.removeEventListener("mousedown", tbodymousedown); // 给表格中的tbody添加鼠标按下事件
        tbody.removeEventListener("mousemove", tbodymousemove); // 给表格中的tbody添加鼠标移动事件
        tbody.removeEventListener("mouseout", throttle(tbodymouseout, 50)); // 给表格中的tbody添加鼠标移出事件
        tbody.removeEventListener("click", tableCellClick); // 添加左键单击事件
        tbody.oncontextmenu = tableCellMenuClick; // 添加右键菜单事件
      }

      const bodyWrapper = getTablexGrid().$el.querySelector(
        ".vxe-table--main-wrapper .vxe-table--body-wrapper"
      ); // 获取正常区域的body
      if (bodyWrapper && cellarea.value) {
        // 注意这里的ref名称，这里是非fixed区域的框的名称
        bodyWrapper.appendChild(cellarea.value); // 添加范围框元素
      }
      setTimeout(() => {
        // #region 左侧固定列
        const leftfixedtbody = getTablexGrid().$el.querySelector(
          ".vxe-table--fixed-wrapper .vxe-table--fixed-left-wrapper .vxe-table--body-wrapper table tbody"
        ); // 获取fixedtbody区域

        if (leftfixedtbody) {
          leftfixedtbody.removeEventListener("mousedown", tbodymousedown); // 给表格中的leftfixedtbody添加鼠标按下事件
          leftfixedtbody.removeEventListener("mousemove", tbodymousemove); // 给表格中的leftfixedtbody添加鼠标移动事件
          leftfixedtbody.removeEventListener(
            "mouseout",
            throttle(tbodymouseout, 50)
          ); // 给表格中的leftfixedtbody添加鼠标移出事件
          leftfixedtbody.removeEventListener("click", tableCellClick); // 添加单击事件
          leftfixedtbody.oncontextmenu = tableCellMenuClick; // 添加右键菜单事件
        }

        const leftFixedBodyWrapper = getTablexGrid().$el.querySelector(
          ".vxe-table--fixed-wrapper .vxe-table--fixed-left-wrapper .vxe-table--body-wrapper"
        );
        if (leftFixedBodyWrapper && leftfixedcellarea.value) {
          // 注意这里的ref名称，这里是fixed区域的框的名称
          leftFixedBodyWrapper.appendChild(leftfixedcellarea.value);
        }
        // #endregion

        // #region 右侧固定列
        const rightfixedtbody = getTablexGrid().$el.querySelector(
          ".vxe-table--fixed-wrapper .vxe-table--fixed-right-wrapper .vxe-table--body-wrapper table tbody"
        ); // 获取fixedtbody区域

        if (rightfixedtbody) {
          rightfixedtbody.removeEventListener("mousedown", tbodymousedown); // 给表格中的rightfixedtbody添加鼠标按下事件
          rightfixedtbody.removeEventListener("mousemove", tbodymousemove); // 给表格中的rightfixedtbody添加鼠标移动事件
          rightfixedtbody.removeEventListener(
            "mouseout",
            throttle(tbodymouseout, 50)
          ); // 给表格中的rightfixedtbody添加鼠标移出事件
          rightfixedtbody.removeEventListener("click", tableCellClick); // 添加单击事件
          rightfixedtbody.oncontextmenu = tableCellMenuClick; // 添加右键菜单事件
        }

        const rightFixedBodyWrapper = getTablexGrid().$el.querySelector(
          ".vxe-table--fixed-wrapper .vxe-table--fixed-right-wrapper .vxe-table--body-wrapper"
        );
        if (rightFixedBodyWrapper && rightfixedcellarea.value) {
          // 注意这里的ref名称，这里是fixed区域的框的名称
          rightFixedBodyWrapper.appendChild(rightfixedcellarea.value);
        }
        // #endregion
      }, 100);
    }
  });
};
// 鼠标在填充柄按下事件
const isExtendSelecting = ref(false); // 是否正在进行选择操作,默认为false
let selectionExtendOldStart = reactive({ rowIndex: -1, cellIndex: -1 }); // 选择操作起始单元格位置
let selectionExtendOldEnd = reactive({ rowIndex: -1, cellIndex: -1 }); // 选择操作结束单元格位置
let selectionExtendStart = reactive({ rowIndex: -1, cellIndex: -1 }); // 选择操作起始单元格位置
let selectionExtendEnd: { rowIndex: any; cellIndex: any } | boolean = reactive({
  rowIndex: -1,
  cellIndex: -1,
}); // 选择操作结束单元格位置
const extendmousedown = (event: MouseEvent) => {
  // event.stopPropagation() // 阻止冒泡
  // 左键0,中键1,右键2
  if (event.button === 0) {
    // debugger
    // 左键按下
    // 记录当前选框的位置
    selectionExtendOldStart = deepClone(selectionStart);
    selectionExtendOldEnd = deepClone(selectionEnd);
    selectionExtendStart = deepClone(selectionStart);
    selectionExtendOldEnd.rowIndex = selectionEnd.rowIndex;
    selectionExtendOldEnd.cellIndex = selectionEnd.cellIndex;
    isExtendSelecting.value = true; // 标记为正在选择操作
  }
};
// 鼠标按下事件
const tbodymousedown = (event: MouseEvent) => {
  if (!boxSelection.value) {
    return;
  }
  cellMenuVisible.value = false;
  event.stopPropagation(); // 阻止冒泡
  // getTablexGrid().closeMenu(); //手动关闭右键菜单
  // 左键0,中键1,右键2
  if (event.button === 0) {
    // 左键按下
    // 记录选择操作起始位置
    selectionStart = getCellPosition(event.target); // 设置选择操作起始单元格位置
    if (!isExtendSelecting.value) {
      isSelecting.value = true; // 标记为正在选择操作
    }
  }
};
// 显示范围框
const openAreaBox = () => {
  let element = getTablexGrid()?.$el.querySelector(
    ".vxe-table--main-wrapper .vxe-table--body-wrapper .vxe-table--cell-area"
  );
  if (element) {
    element.style.display = "block";
  }
  element = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-left-wrapper .vxe-table--body-wrapper .vxe-table--cell-area"
  );
  if (element) {
    element.style.display = "block";
  }
  element = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-right-wrapper .vxe-table--body-wrapper .vxe-table--cell-area"
  );
  if (element) {
    element.style.display = "block";
  }
};
// 鼠标移动事件
let selectionExtendEndBefore = {};
// todo 这里要节流操作,只在结束时触发一次
const tbodymousemove = (event: MouseEvent) => {
  if (!boxSelection.value) {
    return;
  }
  if (event.button === 0) {
    if (isExtendSelecting.value) {
      selectionExtendEnd = getCellExtendPosition(event.target);
      if (selectionExtendEnd) {
        // 设置样式 打开extend弹窗
        console.log(
          "设置样式 打开extend弹窗",
          selectionExtendEnd,
          selectionExtendOldEnd
        );
        if (
          JSON.stringify(selectionExtendEndBefore) !==
          JSON.stringify(selectionExtendEnd)
        ) {
          selectionExtendEndBefore = { ...selectionExtendEnd };
          setselectedExtendCellArea();
        }
      } else {
        destroyExtendAreaBox();
      }
      return;
    }
    // 左键移动
    if (isSelecting.value) {
      // 记录选择操作结束位置
      selectionEnd = getCellPosition(event.target);
      // 设置样式,并显示范围框
      setselectedCellArea();
    }
  }
};
// 判断是否为等差数列
function isArithmeticSequence(arr) {
  if (arr.length < 2) return false;

  // 转换数组元素为数字（处理字符串数字、布尔值等情况）
  const numArr: number[] = [];
  for (const item of arr) {
    // 特殊处理布尔值
    if (typeof item === "boolean") {
      numArr.push(item ? 1 : 0);
    } else if (typeof item === "string" && item.trim() !== "") {
      // 处理字符串数字
      const num = Number(item);
      if (isNaN(num)) return false;
      numArr.push(num);
    } else if (typeof item === "number") {
      // 处理其他数字类型
      if (isNaN(item)) return false;
      numArr.push(item);
    } else {
      // 其他无法转换为数字的类型
      return false;
    }
  }

  // 浮点数比较辅助函数
  const approximatelyEqual = (a, b) => {
    const epsilon = 1e-10;
    return Math.abs(a - b) < epsilon;
  };

  // 计算公差
  const commonDiff = numArr[1] - numArr[0];

  // 检查是否构成等差数列
  for (let i = 2; i < numArr.length; i++) {
    const currentDiff = numArr[i] - numArr[i - 1];
    if (!approximatelyEqual(currentDiff, commonDiff)) {
      return false;
    }
  }

  return commonDiff;
}

const isUp = ref(false);
const isLeft = ref(false);
// 填充柄填充数据方法，复制
const fillDatas = () => {
  console.log(selectionExtendOldStart, selectionExtendOldEnd);
  console.log(selectionStart, selectionEnd);
  const tableData = getTablexGrid().getTableData().visibleData;
  const tableColumn = getTablexGrid().getTableColumn().visibleColumn;
  // 复制的数据集
  const copydata = getDataByArea(
    selectionExtendOldStart,
    selectionExtendOldEnd,
    true
  );
  // copydata = copydata.reduce((a: string, b) => a + b.join('\t') + '\n', '').slice(0, -1);
  // copydata = copydata.replace(/^\r\n+|\r\n+$/g, '');
  // let snsArr = copydata.split(/\r\n+/);
  // let tArr = snsArr.map((value) => {
  //     return value.split('\t');
  // });
  // console.log(snsArr, tArr);
  console.log(copydata);
  const lines = copydata.length;
  const cells = copydata[0].length;
  console.log(lines, cells);
  // 往纵向复制
  if (selectionExtendOldEnd.cellIndex === selectionEnd.cellIndex) {
    // 判断每一列是否为等差数列
    const isArithmetic: (number | false)[] = [];
    // 遍历每一列
    for (let i = 0; i < cells; i++) {
      isArithmetic.push(
        isArithmeticSequence(copydata.map((value) => value[i]))
      );
    }
    if (selectionExtendOldEnd.rowIndex < selectionEnd.rowIndex) {
      // 往下复制
      // 最开始填充的行数
      const needFillStartSelectionRowIndex =
        Math.max(
          selectionExtendOldEnd.rowIndex,
          selectionExtendOldStart.rowIndex
        ) + 1;
      // 需要填充的总行数
      const needFillLines =
        selectionEnd.rowIndex - needFillStartSelectionRowIndex + 1;
      for (let i = 0; i < needFillLines; i++) {
        // 获取到被复制的某一行
        const line = copydata[i % lines];
        if (selectionStart.rowIndex + i > tableData.length - 1) break;
        const row = tableData[needFillStartSelectionRowIndex + i];
        if (!row) {
          continue;
        }
        for (let j = 0; j < line.length; j++) {
          if (selectionStart.cellIndex + j > tableColumn.length - 1) break;
          const column = tableColumn[selectionStart.cellIndex + j];
          if (isArithmetic[j] && column.editRender) {
            // 等差数列，计算i行j列的值，公差为isArithmetic[j]
            // 获取第一行，j列的值
            const firstValue = copydata[0][j];
            row[column.field] =
              (copydata.length + i) * (isArithmetic[j] as number) +
              Number(firstValue);
          } else if (column.editRender) {
            // 非等差数列
            row[column.field] = line[j];
          }
        }
      }
    } else if (selectionEnd.rowIndex < selectionExtendOldEnd.rowIndex) {
      isUp.value = true;
      // 往上复制
      console.log("往上复制");
      // debugger
      // 最开始填充的行数
      const needFillStartSelectionRowIndex =
        Math.min(
          selectionExtendOldEnd.rowIndex,
          selectionExtendOldStart.rowIndex
        ) - 1;
      // 需要填充的总行数
      const needFillLines =
        selectionStart.rowIndex - needFillStartSelectionRowIndex + 1;
      for (
        let i = needFillStartSelectionRowIndex;
        i >= selectionEnd.rowIndex;
        i--
      ) {
        // 获取到被复制的某一行
        const line =
          copydata[lines - ((needFillStartSelectionRowIndex - i) % lines) - 1];
        if (i < 0) break;
        const row = tableData[i];
        for (let j = 0; j < line.length; j++) {
          if (selectionStart.cellIndex + j > tableColumn.length - 1) break;
          const column = tableColumn[selectionStart.cellIndex + j];
          // 等差数列
          if (isArithmetic[j] && column.editRender) {
            // 获取最后一行，j列的值
            const lastValue = copydata[0][j];
            row[column.field] =
              -(needFillStartSelectionRowIndex - i + 1) *
                (isArithmetic[j] as number) +
              Number(lastValue);
          } else if (column.editRender) {
            row[column.field] = line[j];
          }
        }
      }
    }
  } else {
    // 判断每一列是否为等差数列
    const isArithmetic: (number | false)[] = [];
    // 遍历每一列
    for (let i = 0; i < lines; i++) {
      isArithmetic.push(isArithmeticSequence(copydata[i]));
    }
    // 横向复制
    if (selectionExtendOldEnd.cellIndex < selectionEnd.cellIndex) {
      console.log("往右复制");
      // 往右复制
      // 最开始填充的列数
      const needFillStartSelectionCellIndex =
        Math.max(
          selectionExtendOldEnd.cellIndex,
          selectionExtendOldStart.cellIndex
        ) + 1;
      // 需要填充的总列数
      const needFillLines =
        selectionEnd.cellIndex - needFillStartSelectionCellIndex + 1;
      // 需要填充的总行数
      // const needFillLinesCount = selectionEnd.rowIndex - selectionStart.rowIndex;
      for (let i = 0; i < lines; i++) {
        // 获取到被复制的某一行
        // let line = copydata[i % needFillLinesCount];
        if (selectionStart.rowIndex + i > tableData.length - 1) break;
        const row = tableData[selectionStart.rowIndex + i];
        for (let j = 0; j < needFillLines; j++) {
          if (needFillStartSelectionCellIndex + j > tableColumn.length - 1)
            break;
          const column = tableColumn[needFillStartSelectionCellIndex + j];
          if (isArithmetic[i] && column.editRender) {
            row[column.field] =
              (needFillStartSelectionCellIndex + j - 2) *
                (isArithmetic[i] as number) +
              Number(copydata[i][0]);
          } else if (column.editRender) {
            row[column.field] = copydata[i][j % cells];
          }
        }
      }
    } else if (selectionEnd.cellIndex < selectionExtendOldEnd.cellIndex) {
      isLeft.value = true;
      // 往左复制
      console.log("往左复制");
      // 最开始填充的列数
      const needFillStartSelectionCellIndex =
        Math.min(
          selectionExtendOldEnd.cellIndex,
          selectionExtendOldStart.cellIndex
        ) - 1;
      // 需要填充的总列数
      const needFillLines =
        needFillStartSelectionCellIndex - selectionEnd.cellIndex + 1;
      // 需要填充的总行数
      // const needFillLinesCount = selectionEnd.rowIndex - selectionStart.rowIndex;
      for (let i = 0; i < lines; i++) {
        // 获取到被复制的某一行
        // let line = copydata[i % needFillLinesCount];
        if (selectionStart.rowIndex + i > tableData.length - 1) break;
        const row = tableData[selectionStart.rowIndex + i];
        for (let j = 0; j < needFillLines; j++) {
          if (needFillStartSelectionCellIndex + j > tableColumn.length - 1)
            break;
          const column = tableColumn[needFillStartSelectionCellIndex - j];
          if (isArithmetic[i] && column.editRender) {
            console.log("首项", copydata[i][0]);
            console.log("差项", j + 1);
            row[column.field] =
              -(j + 1) * (isArithmetic[i] as number) + Number(copydata[i][0]);
          } else if (column.editRender) {
            row[column.field] = copydata[i][cells - (j % cells) - 1];
          }
        }
      }
    }
  }
  // emit('afterPasteMethod', getTablexGrid().getUpdateRecords());
  nextTick(() => {
    getTablexGrid().getUpdateRecords();
  });
};
// 鼠标按键结束事件,添加在了window中
const tbodymouseup = (event: MouseEvent) => {
  if (!boxSelection.value) {
    return;
  }
  if (event.button === 0) {
    if (!getTablexGrid()?.$el.contains(event.target as Node)) {
      selectionStart.rowIndex = -1;
      selectionEnd.rowIndex = -1;
      selectionStart.cellIndex = -1;
      selectionEnd.cellIndex = -1;
      destroyExtendAreaBox();
      destroyAreaBox();
      return;
    }
    // 左键松开
    isSelecting.value = false; // 标记为停止选择操作
    if (isExtendSelecting.value) {
      if (isUp.value) {
        selectionStart = selectionExtendOldEnd;
      } else {
        selectionStart = selectionExtendOldStart;
      }

      if (isLeft.value) {
        selectionStart = selectionExtendOldEnd;
      } else {
        selectionStart = selectionExtendOldStart;
      }

      if (selectionExtendEnd) {
        selectionEnd.rowIndex = selectionExtendEnd.rowIndex;
        selectionEnd.cellIndex = selectionExtendEnd.cellIndex;
        fillDatas();
        setselectedCellArea();
        destroyExtendAreaBox();
      }
      isExtendSelecting.value = false;
      isUp.value = false;
      isLeft.value = false;
    }
  }
};

const outevent = ref(); // 移动事件,不保存,循环定时器内无法监听到新的事件

// 鼠标移出表格事件,只在移动的时候会触发,暂停移动不触发
const tbodymouseout = (event: MouseEvent) => {
  outevent.value = event; // 保存移动事件

  if (isSelecting.value) {
    // 如果正在执行选中操作
    const timer = setInterval(() => {
      // 开启循环定时器
      if (isSelecting.value) {
        // 判断当前是否正在选择
        // 获取表格元素
        const table = getTablexGrid().$el.querySelector(
          ".vxe-table--body-wrapper table"
        ); // 获取非固定列(和固定列)的table元素
        if (
          outevent.value.clientX >
          table.parentElement.getBoundingClientRect().right - 30
        ) {
          // 判断鼠标x轴是否超出表格右侧,向右滚动
          const maxScrollPosition =
            table.parentElement.scrollWidth - table.parentElement.clientWidth; // 获取滚动条最大位置
          if (table.parentElement.scrollLeft < maxScrollPosition) {
            // 如果没到滚动条最大位置,执行滚动
            table.parentElement.scrollLeft += 10; // 执行水平滚动条向右滚动
          }
        } else if (
          outevent.value.clientX <
          table.parentElement.getBoundingClientRect().left + 30
        ) {
          // 判断鼠标x轴是否超出表格左侧,向左滚动
          if (table.parentElement.scrollLeft > 0) {
            // 如果没到滚动条最大位置,执行滚动
            // 鼠标移出表格，滚动水平滚动条
            table.parentElement.scrollLeft -= 10; // 执行水平滚动条向右滚动
          }
        }
      } else {
        clearInterval(timer); // 清除循环定时器
      }
    }, 200); // 这里设置滑动速度
  }
};

// 节流函数,todo//改为全局
const throttle = (fn: Function, delay: number) => {
  const canRun = ref(true);
  return (...args: any[]) => {
    if (!canRun.value) return;
    canRun.value = false;
    setTimeout(() => {
      fn(...args);
      canRun.value = true;
    }, delay);
  };
};

// 获取单元格位置(rowIndex, cellIndex)
const getCellPosition = (cell: any) => {
  while (cell.tagName !== "TD") {
    // 将cell指向TD元素
    cell = cell.parentElement;
  }

  const visibleColumn = getTablexGrid().getTableColumn().visibleColumn; // 获取处理条件之后的全量表头列
  const cellIndex = visibleColumn.findIndex((col: { id: any }) => {
    // 返回colid相等的visibleColumn全量表头列的索引
    return col.id == cell.getAttribute("colid");
  });

  const visibleData = getTablexGrid().getTableData().visibleData; // 获取处理条件之后的全量表体数据

  const rowIndex = visibleData.findIndex((row: { Guid: any }) => {
    // debugger
    // 返回rowid相等的visibleData全量表体数据
    return row._X_ROW_KEY == cell.parentElement.getAttribute("rowid"); // 返回rowid相等的visibleData全量表体数据的索引
  });
  return { rowIndex, cellIndex };
};
// 获取单元格位置(rowIndex, cellIndex)
const getCellExtendPosition = (cell: any) => {
  while (cell.tagName !== "TD") {
    // 将cell指向TD元素
    cell = cell.parentElement;
  }
  console.log("mouseMove", cell.parentElement.getAttribute("rowid"));

  const visibleColumn = getTablexGrid().getTableColumn().visibleColumn; // 获取处理条件之后的全量表头列
  const cellIndex = visibleColumn.findIndex((col: { id: any }) => {
    // 返回colid相等的visibleColumn全量表头列的索引
    return col.id == cell.getAttribute("colid");
  });

  const visibleData = getTablexGrid().getTableData().visibleData; // 获取处理条件之后的全量表体数据

  const rowIndex = visibleData.findIndex((row: { Guid: any }) => {
    // 返回rowid相等的visibleData全量表体数据
    return row._X_ROW_KEY == cell.parentElement.getAttribute("rowid"); // 返回rowid相等的visibleData全量表体数据的索引
  });
  console.log(rowIndex, cellIndex, visibleData);
  if (
    cellIndex === selectionExtendOldEnd.cellIndex ||
    rowIndex === selectionExtendOldEnd.rowIndex
  ) {
    // if (cellIndex >= 0 || rowIndex >= 0) {
    return { rowIndex, cellIndex };
  } else if (
    cellIndex === selectionExtendOldStart.cellIndex ||
    rowIndex === selectionExtendOldStart.rowIndex
  ) {
    const oldStart = selectionExtendOldStart;
    selectionExtendOldStart = selectionExtendOldEnd;
    selectionExtendOldEnd = oldStart;
    return { rowIndex, cellIndex };
  } else {
    return false;
  }
};
// 设置框打开
const setselectedCellArea = () => {
  const activeElement = getTablexGrid().$el.querySelector(
    ".vxe-table--main-wrapper .vxe-table--body-wrapper .vxe-table--cell-active-area"
  ); // 正常区域选中边框激活的元素(仅是边框)
  const mainElement = getTablexGrid().$el.querySelector(
    ".vxe-table--main-wrapper .vxe-table--body-wrapper .vxe-table--cell-main-area"
  ); // 正常区域选中边框内整个范围的元素
  const mainElementBtn = getTablexGrid().$el.querySelector(
    ".vxe-table--main-wrapper .vxe-table--body-wrapper .vxe-table--cell-main-area-btn"
  ); // 正常区域选中边框内右下角的点

  const leftFixedActiveElement = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-left-wrapper .vxe-table--body-wrapper .vxe-table--cell-active-area"
  ); // 左侧固定列选中边框激活的元素(仅是边框)
  const leftFixedMainElement = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-left-wrapper .vxe-table--body-wrapper .vxe-table--cell-main-area"
  ); // 左侧固定列选中边框内整个范围的元素
  const leftFixedMainElementBtn = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-left-wrapper .vxe-table--body-wrapper .vxe-table--cell-main-area-btn"
  ); // 左侧固定列选中边框内整个范围的元素

  const rightFixedActiveElement = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-right-wrapper .vxe-table--body-wrapper .vxe-table--cell-active-area"
  ); // 右侧固定列选中边框激活的元素(仅是边框)
  const rightFixedMainElement = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-right-wrapper .vxe-table--body-wrapper .vxe-table--cell-main-area"
  ); // 右侧固定列选中边框内整个范围的元素
  const rightFixedMainElementBtn = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-right-wrapper .vxe-table--body-wrapper .vxe-table--cell-main-area-btn"
  ); // 右侧固定列选中边框内整个范围的元素

  const elements = [
    activeElement,
    mainElement,
    leftFixedActiveElement,
    leftFixedMainElement,
    rightFixedActiveElement,
    rightFixedMainElement,
  ];
  const elementsContens = [
    mainElementBtn,
    leftFixedMainElementBtn,
    rightFixedMainElementBtn,
  ];
  const area = getAreaBoxPosition();
  // debugger
  if (area) {
    var { width, height, left, top, right } = area;
  } else {
    return;
  }
  elements.forEach((element, index) => {
    if (element) {
      // 设置显示范围框的内部元素的样式
      element.style.width = `${width}px`;
      element.style.height = `${height}px`;
      element.style.top = `${top}px`;
      element.style.display = "block";
      if (index <= elements.length - 1 - 2) {
        // 如果不是rightFixedActiveElement或rightFixedMainElement
        element.style.left = `${left}px`;
      } else {
        element.style.right = `${right}px`;
      }
    }
  });
  elementsContens.forEach((element) => {
    if (element) {
      element.style.display = "block";
      if (isEditView.value) {
        element.addEventListener("mousedown", extendmousedown); // 给表格中的leftfixedtbody添加鼠标按下事件
      }

      // element.addEventListener('mousemove', extendmousemove); //给表格中的leftfixedtbody添加鼠标移动事件
      // element.addEventListener('mouseout', throttle(extendmouseout, 50)); //给表格中的leftfixedtbody添加鼠标移出事件
      // element.addEventListener('click', extendClick); //添加单击事件
    }
  });

  // 显示范围框
  openAreaBox();
};
// 设置extend框打开
const setselectedExtendCellArea = () => {
  const extendElement = getTablexGrid().$el.querySelector(
    ".vxe-table--main-wrapper .vxe-table--body-wrapper .vxe-table--cell-extend-area"
  );

  const leftFixedExtendElement = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-left-wrapper .vxe-table--body-wrapper .vxe-table--cell-extend-area"
  ); // 左侧固定列选中边框激活的元素(仅是边框)

  const rightFixedExtendElement = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-right-wrapper .vxe-table--body-wrapper .vxe-table--cell-extend-area"
  ); // 右侧固定列选中边框激活的元素(仅是边框)

  const elements = [
    extendElement,
    leftFixedExtendElement,
    rightFixedExtendElement,
  ];
  const area = getAreaBoxExtendPosition();
  if (area) {
    var { width, height, left, top, right } = area;
  } else {
    return;
  }
  console.log("elements", elements);
  elements.forEach((element, index) => {
    if (element) {
      // 设置显示范围框的内部元素的样式
      element.style.width = `${width}px`;
      element.style.height = `${height}px`;
      element.style.top = `${top}px`;
      element.style.display = "block";
      if (index <= elements.length - 1 - 1) {
        // 如果不是rightFixedActiveElement或rightFixedMainElement
        element.style.left = `${left}px`;
      } else {
        element.style.right = `${right}px`;
      }
    }
  });
};
// 取消extend监听
const removeExtendListener = () => {
  nextTick(() => {
    const mainElementBtn = getTablexGrid().$el.querySelector(
      ".vxe-table--main-wrapper .vxe-table--body-wrapper .vxe-table--cell-main-area-btn"
    ); // 正常区域选中边框内右下角的点
    const leftFixedMainElementBtn = getTablexGrid().$el.querySelector(
      ".vxe-table--fixed-wrapper .vxe-table--fixed-left-wrapper .vxe-table--body-wrapper .vxe-table--cell-main-area-btn"
    ); // 左侧固定列选中边框内整个范围的元素
    const rightFixedMainElementBtn = getTablexGrid().$el.querySelector(
      ".vxe-table--fixed-wrapper .vxe-table--fixed-right-wrapper .vxe-table--body-wrapper .vxe-table--cell-main-area-btn"
    ); // 右侧固定列选中边框内整个范围的元素
    const elementsContens = [
      mainElementBtn,
      leftFixedMainElementBtn,
      rightFixedMainElementBtn,
    ];
    elementsContens.forEach((element) => {
      if (element) {
        element.removeEventListener("mousedown", extendmousedown); // 给表格中的leftfixedtbody添加鼠标按下事件
        element.style.display = "none";

        // element.addEventListener('mousemove', extendmousemove); //给表格中的leftfixedtbody添加鼠标移动事件
        // element.addEventListener('mouseout', throttle(extendmouseout, 50)); //给表格中的leftfixedtbody添加鼠标移出事件
        // element.addEventListener('click', extendClick); //添加单击事件
      }
    });
  });
};
// 销毁范围框
const destroyExtendAreaBox = () => {
  let element = getTablexGrid()?.$el?.querySelector(
    ".vxe-table--main-wrapper .vxe-table--body-wrapper .vxe-table--cell-extend-area"
  );
  if (element) {
    element.style.display = "none";
  } else {
    return;
  }
  element = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-left-wrapper .vxe-table--body-wrapper .vxe-table--cell-extend-area"
  );
  if (element) {
    element.style.display = "none";
  }
  element = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-right-wrapper .vxe-table--body-wrapper .vxe-table--cell-extend-area"
  );
  if (element) {
    element.style.display = "none";
  }
};
// 根据开始位置和结束位置的索引计算框的width,height,left,top(左侧固定列和正常区域和右侧固定列使用)
const getAreaBoxPosition = () => {
  // debugger
  const startRowIndex = selectionStart.rowIndex; // 获取选中起始行索引
  let endRowIndex = selectionEnd.rowIndex; // 获取选中结束行索引
  const startColumnIndex = selectionStart.cellIndex; // 获取选中起始列索引
  let endColumnIndex = selectionEnd.cellIndex; // 获取选中结束列索引
  const visibleColumn = getTablexGrid().getTableColumn().visibleColumn; // 获取处理条件之后的全量表头列
  const visibleData = getTablexGrid().getTableData().visibleData; // 获取处理条件之后的全量表体数据
  if (
    startColumnIndex < 0 ||
    endColumnIndex < 0 ||
    startRowIndex < 0 ||
    endRowIndex < 0
  )
    return;
  const maxColumnIndex = visibleColumn.length - 1; // 最大列索引
  const maxRowIndex = visibleData.length - 1; // 最大行索引
  if (endColumnIndex > maxColumnIndex) {
    // 到最后一列,指向最后一列
    endColumnIndex = maxColumnIndex;
  }
  if (endRowIndex > maxRowIndex) {
    // 到最后一行,指向最后一行
    endRowIndex = maxRowIndex;
  }
  let width = 0;
  let height = 0;
  let left = 0;
  let top = 0;
  let right = 0;
  visibleColumn.forEach((col: { renderWidth: number }, index: number) => {
    if (startColumnIndex <= endColumnIndex) {
      // 开始列索引小于结束列索引,即从左往右选择
      if (index < startColumnIndex) {
        left += col.renderWidth; // 距离表格整体左侧边框距离
      }
      if (index > endColumnIndex) {
        // 数据索引大于结束列,这里获取距离后面数据的宽度
        right += col.renderWidth; // 距离表格整体右侧边框距离,加上当前列
      }
      if (startColumnIndex <= index && index <= endColumnIndex) {
        // 开始列索引大于数据索引 和 结束列索引小于数据索引,这里获取选中区域的宽度
        width += col.renderWidth; // 选中区域的宽度
      }
    } else {
      // 从右往左选择
      if (index < endColumnIndex) {
        left += col.renderWidth; // 距离表格整体左侧边框距离
      }
      if (index > startColumnIndex) {
        // 数据索引大于开始列,这里获取距离后面数据的宽度
        right += col.renderWidth; // 距离表格整体右侧边框距离,加上当前列
      }
      if (startColumnIndex >= index && index >= endColumnIndex) {
        // 开始列索引大于数据索引 和 结束列索引小于数据索引,这里获取选中区域的宽度
        width += col.renderWidth; // 选中区域的宽度
      }
    }
  });
  if (startRowIndex <= endRowIndex) {
    // 开始行索引小于结束行索引,即从上往下选择
    height = (endRowIndex - startRowIndex + 1) * lineHeight.value; // 选中区域的高度
    top = startRowIndex * lineHeight.value; // 距离表格整体顶部边框距离
  } else {
    height = (startRowIndex - endRowIndex + 1) * lineHeight.value; // 选中区域的高度
    if (isUp.value) {
      height =
        height +
        (selectionExtendOldEnd.rowIndex - selectionExtendOldStart.rowIndex) *
          lineHeight.value;
    }
    top = endRowIndex * lineHeight.value; // 距离表格整体顶部边框距离
  }
  // const scrollInfo = getTablexGrid().getScroll()

  return { width, height, left, top, right };
};
// 销毁范围框
const destroyAreaBox = () => {
  let element = getTablexGrid()?.$el?.querySelector(
    ".vxe-table--main-wrapper .vxe-table--body-wrapper .vxe-table--cell-area"
  );
  if (element) {
    element.style.display = "none";
  } else {
    return;
  }
  element = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-left-wrapper .vxe-table--body-wrapper .vxe-table--cell-area"
  );
  if (element) {
    element.style.display = "none";
  }
  element = getTablexGrid().$el.querySelector(
    ".vxe-table--fixed-wrapper .vxe-table--fixed-right-wrapper .vxe-table--body-wrapper .vxe-table--cell-area"
  );
  if (element) {
    element.style.display = "none";
  }
};

// 表格单元格点击事件
const tableCellClick = (e: MouseEvent) => {
  if (!isSelecting.value) {
    // 非选中状态
    try {
      selectionStart = getCellPosition(e.target); // 获取单元格位置
      selectionEnd = selectionStart; // 结束位置也是自己
      console.log(selectionStart, selectionEnd);
      // 设置样式
      setselectedCellArea();
    } catch (error) {}
  }
};

// 表格右键点击事件
const tableCellMenuClick = (e: MouseEvent) => {
  // 阻止默认事件
  e.preventDefault();
  if (!isSelecting.value) {
    // 非选中状态
    const currentCellPosition = getCellPosition(e.target); // 获取单元格位置
    let horizontalFlag; // 是否在范围框的水平判断标记
    let verticalFlag; // 是否在范围框的垂直判断标记
    if (selectionStart.cellIndex <= selectionEnd.cellIndex) {
      // 如果是从左往右选取
      horizontalFlag =
        selectionStart.cellIndex <= currentCellPosition.cellIndex &&
        currentCellPosition.cellIndex <= selectionEnd.cellIndex;
    } else {
      // 从右往左选取
      horizontalFlag =
        selectionEnd.cellIndex <= currentCellPosition.cellIndex &&
        currentCellPosition.cellIndex <= selectionStart.cellIndex;
    }
    if (selectionStart.rowIndex <= selectionEnd.rowIndex) {
      // 如果是从上往下选取
      verticalFlag =
        selectionStart.rowIndex <= currentCellPosition.rowIndex &&
        currentCellPosition.rowIndex <= selectionEnd.rowIndex;
    } else {
      // 从下往上选取
      verticalFlag =
        selectionEnd.rowIndex <= currentCellPosition.rowIndex &&
        currentCellPosition.rowIndex <= selectionStart.rowIndex;
    }

    if (horizontalFlag && verticalFlag) {
      // 判断如果不在选中区域内,触发表格左键单击事件,更新截取单元格,否则如果在正常触发右键菜单
    } else {
      // selectionStart = getCellPosition(e.target) // 获取单元格位置
      // selectionEnd = selectionStart // 结束位置也是自己
      // // 设置样式
      // setselectedCellArea()
    }
  }
};
// 获取复制的数据，从上到下，从左到右
const getDataByArea = (start, end, event) => {
  // 如果start.rowIndex > end.rowIndex,对调
  start = { ...start };
  end = { ...end };
  if (start.rowIndex > end.rowIndex) {
    const startRowIndex = start.rowIndex;
    start.rowIndex = end.rowIndex;
    end.rowIndex = startRowIndex;
  }
  // 如果start.cellIndex > end.cellIndex,对调
  if (start.cellIndex > end.cellIndex) {
    const startCellIndex = start.cellIndex;
    start.cellIndex = end.cellIndex;
    end.cellIndex = startCellIndex;
  }
  const data = [];
  // if (start.rowIndex > end.rowIndex) {
  //   for (let i = start.rowIndex; i >= end.rowIndex; i--) {
  //     const row = []
  //     for (let j = start.cellIndex; j <= end.cellIndex; j++) {
  //       const data = getTablexGrid() && getTablexGrid().getTableData().visibleData[i]
  //       const head = getTablexGrid() && getTablexGrid().getTableColumn().visibleColumn[j]
  //       row.push(data[head.field])
  //     }
  //     data.push(row)
  //   }
  // } else {
  for (let i = start.rowIndex; i <= end.rowIndex; i++) {
    const row = [];
    for (let j = start.cellIndex; j <= end.cellIndex; j++) {
      const data =
        getTablexGrid() && getTablexGrid().getTableData().visibleData[i];
      const head =
        getTablexGrid() && getTablexGrid().getTableColumn().visibleColumn[j];
      row.push(data[head.field]);
    }
    data.push(row);
  }
  // }
  return data;
};
const copyEvent = async (event: any) => {
  // 我给大家打印处理:
  console.log("是否正在进行滑动选中操作：", isSelecting.value);
  // 左上角坐标
  console.log("单元格起始位置：索引:", selectionStart);
  // 右下角坐标
  console.log("单元格结束位置：索引:", selectionEnd);

  // 这里需要是visibleData
  // let tableData = getTablexGrid().getTableData().visibleData; //获取处理条件之后的全量表体数据
  // let rowStart = selectionStart.rowIndex; //获取选中起始行索引
  // let rowEnd = selectionEnd.rowIndex; //获取选中结束行索引
  // let selectRows = tableData.filter((col, index: number) => {
  //     //col参数不能改否则会获取不到数据
  //     //这里修改从右下往左上拖动的数据显示
  //     if (rowStart <= rowEnd) {
  //         return rowStart <= index && rowEnd >= index;
  //     } else {
  //         return rowStart >= index && rowEnd <= index;
  //     }
  // });
  // console.log('鼠标选中行:', JSON.stringify(selectRows));

  // //这里需要是visibleColumn
  // let colStart = selectionStart.cellIndex; //获取选中起始列索引
  // let colEnd = selectionEnd.cellIndex; //获取选中结束列索引
  // let tableColumn = getTablexGrid().getTableColumn().visibleColumn; //获取处理条件之后的全量表头列
  // let selectCols = tableColumn.filter((col, index: number) => {
  //     //col参数不能改否则会获取不到数据
  //     //这里修改从右下往左上拖动的数据显示
  //     if (colStart <= colEnd) {
  //         return colStart <= index && colEnd >= index;
  //     } else {
  //         return colStart >= index && colEnd <= index;
  //     }
  // });
  // console.log('鼠标选中列:', JSON.stringify(selectCols));.
  if (gridRef.value) {
    const data = getDataByArea(selectionStart, selectionEnd, event);
    const result = data
      .reduce((a: string, b) => a + b.join("\t") + "\n", "")
      .slice(0, -1);
    // event.clipboardData.setData('text/plain', result);
    if (XEClipboard.copy(result)) {
      VxeUI.modal.message({
        status: "success",
        content: "复制成功",
      });
    }
    if (
      getTablexGrid() &&
      getTablexGrid().$el &&
      getTablexGrid().$el.querySelector(".vxe-table--render-wrapper")
    ) {
      selectionStart.cellIndex = -1;
      selectionStart.rowIndex = -1;
      selectionEnd.cellIndex = -1;
      selectionEnd.rowIndex = -1;
      destroyAreaBox();
    }
  }

  // await toClipboard(result);
  // VXETable.modal.message({
  //     status: 'success',
  //     content: '复制成功'
  // });

  // 复制成功取消区域选择框
  // destroyAreaBox();
};
const pasteEvent = async (text: any) => {
  if (text && gridRef.value) {
    const tableData =
      getTablexGrid() && getTablexGrid().getTableData().visibleData;
    const tableColumn =
      getTablexGrid() && getTablexGrid().getTableColumn().visibleColumn; // 获取处理条件之后的全量表头列
    // 去除首尾换行
    text = text.replace(/^\r\n+|\r\n+$/g, "");
    const snsArr = text.split(/\r\n+/);
    const tArr = snsArr.map((value) => {
      return value.split("\t");
    });
    for (let i = 0; i < tArr.length; i++) {
      const line = tArr[i];
      if (selectionStart.rowIndex + i > tableData.length - 1) break;
      const row = tableData[selectionStart.rowIndex + i];
      for (let j = 0; j < line.length; j++) {
        if (selectionStart.cellIndex + j > tableColumn.length - 1) break;
        const column = tableColumn[selectionStart.cellIndex + j];
        if (column.editRender) {
          row[column.field] = line[j];
        }
      }
    }
    // 粘贴事件完成以后 你自己的逻辑
  }
};
const getAreaBoxExtendPosition = () => {
  const startRowIndex = selectionStart.rowIndex; // 获取选中起始行索引
  let endRowIndex = selectionExtendEnd.rowIndex; // 获取选中结束行索引
  const startColumnIndex = selectionStart.cellIndex; // 获取选中起始列索引
  let endColumnIndex = selectionExtendEnd.cellIndex; // 获取选中结束列索引
  const oldEndRowIndex = selectionEnd.rowIndex; // 获取选中结束行索引
  const oldEndColumnIndex = selectionEnd.cellIndex; // 获取选中结束行索引
  const oldStartRowIndex = selectionStart.rowIndex;
  const oldStartColumnIndex = selectionStart.cellIndex;
  let flag = false;
  if (
    endColumnIndex === oldStartColumnIndex ||
    endRowIndex === oldStartRowIndex
  ) {
    const cacheStart = selectionStart;
    selectionStart = selectionEnd;
    selectionEnd = cacheStart;
    flag = true;
  }
  if (
    endColumnIndex === oldEndColumnIndex ||
    endRowIndex === oldEndRowIndex ||
    flag
  ) {
    const visibleColumn = getTablexGrid().getTableColumn().visibleColumn; // 获取处理条件之后的全量表头列
    const visibleData = getTablexGrid().getTableData().visibleData; // 获取处理条件之后的全量表体数据
    if (
      startColumnIndex < 0 ||
      endColumnIndex < 0 ||
      startRowIndex < 0 ||
      endRowIndex < 0
    )
      return;
    const maxColumnIndex = visibleColumn.length - 1; // 最大列索引
    const maxRowIndex = visibleData.length - 1; // 最大行索引
    if (endColumnIndex > maxColumnIndex) {
      // 到最后一列,指向最后一列
      endColumnIndex = maxColumnIndex;
    }
    if (endRowIndex > maxRowIndex) {
      // 到最后一行,指向最后一行
      endRowIndex = maxRowIndex;
    }
    let width = 0;
    let height = 0;
    let left = 0;
    let top = 0;
    let right = 0;
    visibleColumn.forEach((col: { renderWidth: number }, index: number) => {
      if (startColumnIndex <= endColumnIndex) {
        // 开始列索引小于结束列索引,即从左往右选择
        if (index < startColumnIndex) {
          left += col.renderWidth; // 距离表格整体左侧边框距离
        }
        if (index > endColumnIndex) {
          // 数据索引大于结束列,这里获取距离后面数据的宽度
          right += col.renderWidth; // 距离表格整体右侧边框距离,加上当前列
        }
        if (startColumnIndex <= index && index <= endColumnIndex) {
          // 开始列索引大于数据索引 和 结束列索引小于数据索引,这里获取选中区域的宽度
          width += col.renderWidth; // 选中区域的宽度
        }
      } else {
        // 从右往左选择
        if (index < endColumnIndex) {
          left += col.renderWidth; // 距离表格整体左侧边框距离
        }
        if (index > startColumnIndex) {
          // 数据索引大于开始列,这里获取距离后面数据的宽度
          right += col.renderWidth; // 距离表格整体右侧边框距离,加上当前列
        }
        if (startColumnIndex >= index && index >= endColumnIndex) {
          // 开始列索引大于数据索引 和 结束列索引小于数据索引,这里获取选中区域的宽度
          width += col.renderWidth; // 选中区域的宽度
        }
      }
    });
    if (startRowIndex <= endRowIndex) {
      // 开始行索引小于结束行索引,即从上往下选择
      height = (endRowIndex - startRowIndex + 1) * lineHeight.value; // 选中区域的高度
      top = startRowIndex * lineHeight.value; // 距离表格整体顶部边框距离
    } else {
      height = (startRowIndex - endRowIndex + 1) * lineHeight.value; // 选中区域的高度
      if (isUp.value) {
        height =
          height +
          (selectionExtendOldEnd.rowIndex - selectionExtendOldStart.rowIndex) *
            lineHeight.value;
      }
      top = endRowIndex * lineHeight.value; // 距离表格整体顶部边框距离
    }
    // const scrollInfo = getTablexGrid().getScroll()

    return { width, height, left, top, right };
  }
};
// 表头点击
const headerCellClick = (params: any) => {
  console.log(params);
};
onMounted(() => {
  setTimeout(() => {
    addListener();
  }, 200);
});
// 在某个时刻不要忘记取消监听
onBeforeUnmount(() => {
  removeListener();
  if (
    getTablexGrid() &&
    getTablexGrid().$el &&
    getTablexGrid().$el.querySelector(".vxe-table--render-wrapper")
  ) {
    removeExtendListener();
  }
});
let cellMenuVisible = ref(false);
const gridEvents = ref({
  cellMenu: (params: any) => {
    console.log(params);
    cellMenuVisible.value = true;
  },
  menuClick: (params: any) => {
    emit("menuClick", params);
    cellMenuVisible.value = false;
  },
});
</script>
<template>
  <div style="height: 100%; box-sizing: border-box">
    <div class="vxe-table--cell-area" ref="cellarea" v-if="boxSelection">
      <span class="vxe-table--cell-main-area"></span>
      <span class="vxe-table--cell-active-area"></span>
    </div>
    <!-- 左侧fixed区域的框 -->
    <div
      class="vxe-table--cell-area"
      ref="leftfixedcellarea"
      v-if="boxSelection"
    >
      <span class="vxe-table--cell-main-area"></span>
      <span class="vxe-table--cell-active-area"></span>
    </div>
    <!-- 右侧fixed区域的框 -->
    <div
      class="vxe-table--cell-area"
      ref="rightfixedcellarea"
      v-if="boxSelection"
    >
      <span class="vxe-table--cell-main-area"></span>
      <span class="vxe-table--cell-active-area"></span>
    </div>
    <vxe-grid
      ref="gridRef"
      v-bind="props.options"
      @header-cell-click="headerCellClick"
      @scroll="setselectedCellArea"
      @column-resizable-change="setselectedCellArea"
      @column-dragend="destroyAreaBox"
      @edit-activated="destroyAreaBox"
      v-on="gridEvents"
    >
      <template #action="{ row }">
        <vxe-link
          status="primary"
          icon="vxe-icon-association-form"
          :router-link="{ name: 'DemoOneDetails', query: { id: row._id } }"
          permission-code="DemoOneDetails"
        >
          详情
        </vxe-link>
        <vxe-button
          mode="text"
          status="error"
          icon="vxe-icon-delete"
          @click="removeRow(row)"
          permission-code="demoOneActionDelete"
        >
          删除
        </vxe-button>
      </template>
    </vxe-grid>
  </div>
</template>
