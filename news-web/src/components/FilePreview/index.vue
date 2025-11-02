<template>
  <div v-loading="loading" class="file-preview-container">
    <!-- 文件预览组件 -->
    <component
      :is="currentComponent"
      :src="src"
      :options="computedOptions"
      :style="componentStyle"
      @rendered="handleRendered"
      @error="handleError"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
// 引入相关组件和样式
import VueOfficeDocx from "@vue-office/docx";
import VueOfficeExcel from "@vue-office/excel";
import VueOfficePdf from "@vue-office/pdf";
import "@vue-office/docx/lib/index.css";
import "@vue-office/excel/lib/index.css";

// 定义组件接收的props
const props = defineProps({
  // 文件类型：docx, excel, xlsx, pdf
  type: {
    type: String,
    required: true,
    validator: (value) => ["docx", "excel", "xlsx", "pdf"].includes(value),
  },
  // 文件地址
  src: {
    type: String,
    required: true,
  },
  // 额外配置项，主要用于excel
  options: {
    type: Object,
    default: () => ({}),
  },
  // 组件高度，默认为100vh
  height: {
    type: String,
    default: "100vh",
  },
});

// 定义组件要触发的事件
const emit = defineEmits(["update:modelValue"]);

// 加载状态
const loading = ref(true);
// 超时定时器
let timeoutTimer = null;

// 根据文件类型选择当前要渲染的组件
const currentComponent = computed(() => {
  switch (props.type) {
  case 'docx':
    return VueOfficeDocx;
  case "excel":
    return VueOfficeExcel;
  case 'xlsx':
    return VueOfficeExcel;
  case "pdf":
    return VueOfficePdf;
  default:
    return null;
  }
});

// 计算最终的配置项（合并默认配置和用户传入配置）
const computedOptions = computed(() => {
  if (props.type !== "excel" && props.type !== "xlsx") return {};

  // Excel默认配置
  const defaultOptions = {
    xls: true,
    minColLength: 0,
    minRowLength: 0,
    widthOffset: 10,
    heightOffset: 10,
    maxRows: 1000, // 限制最大行数
    maxCols: 50,
    beforeTransformData: (workbookData) => workbookData,
    transformData: (workbookData) => workbookData,
  };

  return { ...defaultOptions, ...props.options };
});

// 组件样式
const componentStyle = computed(() => ({
  height: props.height,
}));


// 设置超时定时器
const startTimeout = () => {
  clearTimeout(timeoutTimer);
  timeoutTimer = setTimeout(() => {
    if (loading.value) {
      loading.value = false;
      // 通过 v-model 更新超时状态
      emit("update:modelValue", {
        status: 'timeout',
        loading: false,
        error: '文件加载超时',
        timestamp: new Date().toISOString()
      });
    }
  }, 10000); // 10秒超时
};

// 清除超时定时器
const clearTimeoutTimer = () => {
  if (timeoutTimer) {
    clearTimeout(timeoutTimer);
    timeoutTimer = null;
  }
};

// 监听src变化，处理不同文件类型
watch(() => props.src, async (newSrc) => {
  if (!newSrc) return;

  // 重置状态
  loading.value = true;

  // 开始超时计时
  startTimeout();
}, { immediate: true });

// 处理渲染完成事件
const handleRendered = () => {
  clearTimeoutTimer();
  loading.value = false;
  // 通过 v-model 更新渲染完成状态
  emit("update:modelValue", {
    status: 'rendered',
    loading: false,
    success: true,
    timestamp: new Date().toISOString()
  });
};

// 处理错误事件
const handleError = (error) => {
  clearTimeoutTimer();
  loading.value = false;
  // 通过 v-model 更新错误状态
  emit("update:modelValue", {
    status: 'error',
    loading: false,
    error: error.message || error,
    timestamp: new Date().toISOString()
  });
};

// 组件卸载时清理定时器
onUnmounted(() => {
  clearTimeoutTimer();
});

</script>

<style scoped>
.file-preview-container {
  width: 100%;
  overflow: auto;
}

</style>
