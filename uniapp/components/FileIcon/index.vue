<template>
  <i
    :class="['mdi', iconClass]"
    :style="{
      fontSize: size || '36px',
      width: size || '36px', // 新增：宽 = size
      height: size || '36px', // 新增：高 = size
      lineHeight: size || '36px', // 新增：让图标垂直居中（消除字体基线空白）
      display: 'inline-flex', // 新增：让宽高生效（行内元素默认不支持宽高）
      alignItems: 'center', // 新增：图标在容器内垂直居中
      justifyContent: 'center', // 新增：图标在容器内水平居中
      color: iconColor,
      ...customStyle,
    }"
    :title="fileType"
  />
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  fileType: {
    type: String,
    required: true,
    // 统一转为小写，兼容后端传参大小写（注：validator应返回布尔值，原逻辑可能存在问题，此处保持原意）
    validator: (value) => value.trim().toLowerCase(),
  },
  size: {
    type: String,
    default: "24px",
  },
  customStyle: {
    type: Object,
    default: () => ({}),
  },
});

// 核心：文件类型与图标/颜色映射（移除图片类，视频改为蓝色，简化注释）
const fileTypeMap = {
  // 文档类
  pdf: { icon: "mdi-file-pdf-box", color: "#E53935" }, // PDF 红
  doc: { icon: "mdi-file-word", color: "#2196F3" }, // Word 蓝
  docx: { icon: "mdi-file-word", color: "#2196F3" }, // Word 蓝
  xls: { icon: "mdi-file-excel", color: "#4CAF50" }, // Excel 绿
  xlsx: { icon: "mdi-file-excel", color: "#4CAF50" }, // Excel 绿
  ppt: { icon: "mdi-file-powerpoint", color: "#F57C00" }, // PPT 橙
  pptx: { icon: "mdi-file-powerpoint", color: "#F57C00" }, // PPT 橙
  csv: { icon: "mdi-file-delimited", color: "#4CAF50" }, // CSV 绿

  // 视频类（颜色改为蓝色，与Word同色系，视觉统一）
  mp4: { icon: "mdi-file-video", color: "#2196F3" }, // 视频蓝
  avi: { icon: "mdi-file-video", color: "#2196F3" }, // 视频蓝
  mov: { icon: "mdi-file-video", color: "#2196F3" }, // 视频蓝
  mkv: { icon: "mdi-file-video", color: "#2196F3" }, // 视频蓝
  flv: { icon: "mdi-file-video", color: "#2196F3" }, // 视频蓝
  wmv: { icon: "mdi-file-video", color: "#2196F3" }, // 视频蓝
};

// 动态匹配图标类名（未匹配时显示默认文件图标）
const iconClass = computed(() => {
  const type = props.fileType.trim().toLowerCase();
  return fileTypeMap[type]?.icon || "mdi-file";
});

// 动态匹配图标颜色（未匹配时默认灰色）
const iconColor = computed(() => {
  const type = props.fileType.trim().toLowerCase();
  return fileTypeMap[type]?.color || "#666666";
});
</script>
