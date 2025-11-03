<template>
  <view class="files-container">
    <!-- 文件列表 -->
    <view class="files-list" v-if="files.length > 0">
      <view
        v-for="file in files"
        :key="file.id"
        class="file-item"
        @click="handleFileClick(file)"
      >
        <view class="file-icon">
          <uv-icon
            :name="getFileIcon(file.ext)"
            :color="getFileIconColor(file.ext)"
            size="48rpx"
          ></uv-icon>
        </view>
        <view class="file-info">
          <text class="file-name">{{ file.name }}</text>
          <text class="file-meta"
            >{{ formatFileSize(file.size) }} ·
            {{ formatTime(file.createTime) }}</text
          >
        </view>
        <view class="file-action">
          <uv-icon name="download" size="40rpx" color="#999"></uv-icon>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-else-if="!loading" class="empty-state">
      <text>暂无文件</text>
    </view>

    <!-- 加载中 -->
    <view v-if="loading && files.length === 0" class="loading-indicator">
      <text>加载中...</text>
    </view>
  </view>

  <!-- TabBar -->
  <TabBar />
</template>

<script setup>
import { ref, onMounted } from "vue";
import { onPullDownRefresh, onReachBottom } from "@dcloudio/uni-app";
import TabBar from "@/components/TabBar.vue";
import { getFileListApi, checkDownload } from "@/api/schoolFile/index.js";
import { formatDate } from "@/utils/index.js";

// 文件列表
const files = ref([]);
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 获取文件列表
const fetchFiles = async (page = 1, reset = false) => {
  if (loading.value) return;
  loading.value = true;
  try {
    const response = await getFileListApi({
      pageNum: page,
      pageSize: pageSize.value,
    });

    if (response.code === 200) {
      const data = response.data || { records: [], total: 0 };
      const records = data.records || [];

      if (reset) {
        files.value = records;
      } else {
        files.value.push(...records);
      }
      total.value = data.total || 0;
      currentPage.value = page;
    } else {
      uni.showToast({
        title: response.message || "获取文件列表失败",
        icon: "none",
      });
    }
  } catch (error) {
    console.error("获取文件列表失败:", error);
    uni.showToast({
      title: "加载失败，请稍后重试",
      icon: "none",
    });
  } finally {
    loading.value = false;
  }
};

// 获取文件图标名称（根据 ext 字段）
const getFileIcon = (ext) => {
  if (!ext) return "file";
  const type = ext.toLowerCase();
  const iconMap = {
    pdf: "file-text", // PDF 文件
    doc: "file-text", // Word 文档
    docx: "file-text", // Word 文档
    xls: "file-text", // Excel 表格（可用 grid 或 table 如果有）
    xlsx: "file-text", // Excel 表格
    ppt: "play-right", // PPT 演示文稿
    pptx: "play-right", // PPT 演示文稿
    zip: "folder", // 压缩包
    rar: "folder", // 压缩包
    txt: "file-text", // 文本文件
    default: "file", // 默认文件
  };
  return iconMap[type] || iconMap.default;
};

// 获取文件图标颜色（根据 ext 字段）
const getFileIconColor = (ext) => {
  if (!ext) return "#666";
  const type = ext.toLowerCase();
  const colorMap = {
    pdf: "#E53E3E", // 红色
    doc: "#3182CE", // 蓝色
    docx: "#3182CE", // 蓝色
    xls: "#38A169", // 绿色
    xlsx: "#38A169", // 绿色
    ppt: "#D69E2E", // 黄色
    pptx: "#D69E2E", // 黄色
    zip: "#805AD5", // 紫色
    rar: "#805AD5", // 紫色
    txt: "#718096", // 灰色
    default: "#666", // 默认灰色
  };
  return colorMap[type] || colorMap.default;
};

// 格式化文件大小
const formatFileSize = (size) => {
  if (!size) return "未知";
  const units = ["B", "KB", "MB", "GB"];
  let index = 0;
  let fileSize = size;
  while (fileSize >= 1024 && index < units.length - 1) {
    fileSize /= 1024;
    index++;
  }
  return `${fileSize.toFixed(1)} ${units[index]}`;
};

// 格式化时间
const formatTime = (time) => {
  if (!time) return "";
  return formatDate(time, "MM-DD");
};

// 点击文件（下载文件）
const handleFileClick = async (file) => {
  if (!file.id || !file.url) {
    uni.showToast({
      title: "文件信息不完整",
      icon: "none",
    });
    return;
  }

  // 显示加载提示
  uni.showLoading({
    title: "准备下载...",
    mask: true,
  });

  try {
    // 先检查下载权限
    const checkRes = await checkDownload(file.id);

    if (checkRes.code === 200 && checkRes.data) {
      // 有权限，开始下载
      uni.downloadFile({
        url: file.url,
        success: (downloadRes) => {
          if (downloadRes.statusCode === 200) {
            uni.hideLoading();
            // 下载成功，尝试打开文件
            uni.openDocument({
              filePath: downloadRes.tempFilePath,
              fileType: file.ext?.toLowerCase() || "",
              success: () => {
                console.log("打开文档成功");
              },
              fail: (err) => {
                console.error("打开文档失败:", err);
                // 如果打开失败，提示下载成功
                uni.showToast({
                  title: "文件已下载",
                  icon: "success",
                });
              },
            });
          } else {
            uni.hideLoading();
            uni.showToast({
              title: "下载失败",
              icon: "none",
            });
          }
        },
        fail: (err) => {
          uni.hideLoading();
          console.error("下载文件失败:", err);

          // #ifdef H5
          // H5 环境直接打开链接
          window.open(file.url, "_blank");
          // #endif

          // #ifndef H5
          uni.showToast({
            title: "下载失败，请稍后重试",
            icon: "none",
          });
          // #endif
        },
      });
    } else {
      uni.hideLoading();
      uni.showToast({
        title: checkRes.message || "无下载权限",
        icon: "none",
      });
    }
  } catch (error) {
    uni.hideLoading();
    console.error("检查下载权限失败:", error);
    uni.showToast({
      title: "下载请求异常",
      icon: "none",
    });
  }
};

// 下拉刷新
onPullDownRefresh(() => {
  currentPage.value = 1;
  fetchFiles(1, true).finally(() => {
    uni.stopPullDownRefresh();
  });
});

// 上拉加载更多
onReachBottom(() => {
  if (files.value.length < total.value) {
    currentPage.value += 1;
    fetchFiles(currentPage.value, false);
  }
});

// 初始化
onMounted(() => {
  fetchFiles(1, true);
});
</script>

<style lang="scss" scoped>
.files-container {
  min-height: 100vh;
  background-color: #fafafa;
  padding-bottom: 200rpx;
}

.files-list {
  padding: 24rpx 32rpx;
}

.file-item {
  display: flex;
  align-items: center;
  background-color: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;

  &:active {
    opacity: 0.8;
  }
}

.file-icon {
  width: 80rpx;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f5f5;
  border-radius: 12rpx;
  margin-right: 24rpx;
}

.file-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.file-name {
  font-size: 32rpx;
  font-weight: 500;
  color: #333;
}

.file-meta {
  font-size: 24rpx;
  color: #999;
}

.file-action {
  margin-left: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 200rpx 0;
  color: #999;
  font-size: 28rpx;
}

.loading-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60rpx 0;
  color: #999;
  font-size: 28rpx;
}
</style>
