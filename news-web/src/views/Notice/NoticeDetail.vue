<template>
  <div class="notice-detail-page">
    <div class="content-layout">
      <!-- 主内容区域 -->
      <div class="main-content">
        <!-- 面包屑导航 -->
        <div class="breadcrumb">
          <el-breadcrumb separator="/" style="margin-left: 16px">
            <el-breadcrumb-item :to="{ path: '/' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item :to="{ path: '/notices' }">公告列表</el-breadcrumb-item>
            <el-breadcrumb-item>公告详情</el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <!-- 加载状态 -->
        <div v-if="loading" class="loading-container">
          <el-skeleton :rows="8" animated />
        </div>

        <!-- 公告详情内容 -->
        <div v-else-if="noticeDetail" class="notice-detail">
          <!-- 公告头部 -->
          <div class="notice-header">
            <h1 class="notice-title">{{ noticeDetail.title }}</h1>
            <!-- 提取的第一个标签作为h1标题 -->
            <h1 v-if="getFirstTag(noticeDetail.content)" style="text-align: center">
              {{ getFirstTag(noticeDetail.content) }}
            </h1>
          </div>

          <!-- 元数据 -->
          <div class="notice-meta">
            <div class="meta-item">
              <el-icon><User /></el-icon>
              <span>发布人：{{ noticeDetail.createBy || "系统管理员" }}</span>
            </div>
            <div class="meta-item">
              <el-icon><Calendar /></el-icon>
              <span>发布时间：{{ formatTime(noticeDetail.createTime) }}</span>
            </div>
          </div>

          <!-- 公告内容 -->
          <div class="notice-content">
            <div class="content-body" v-html="getContentWithoutFirstTag(noticeDetail.content)" />
          </div>

          <!-- 附件列表 -->
          <div
            v-if="noticeDetail.attachments && noticeDetail.attachments.length > 0"
            class="attachments"
          >
            <h3 class="attachments-title">
              <el-icon><Paperclip /></el-icon>
              相关附件
            </h3>
            <div class="attachment-list">
              <div
                v-for="(attachment, index) in noticeDetail.attachments"
                :key="index"
                class="attachment-item"
                @click="downloadAttachment(attachment)"
              >
                <el-icon><Document /></el-icon>
                <span class="attachment-name">{{ attachment.name }}</span>
                <span class="attachment-size">{{ formatFileSize(attachment.size) }}</span>
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="notice-actions">
            <el-button @click="goBack" icon="ArrowLeft">返回列表</el-button>
            <el-button type="primary" @click="printNotice" icon="Printer">打印</el-button>
          </div>
        </div>

        <!-- 错误状态 -->
        <div v-else class="error-state">
          <el-empty description="公告不存在或已被删除">
            <el-button type="primary" @click="goBack">返回列表</el-button>
          </el-empty>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";

import { getNoticeDetailApi } from "@/api/notice/index.js";

const router = useRouter();
const route = useRoute();

// 响应式数据
const loading = ref(false);
const noticeDetail = ref(null);

// 获取公告详情
const getNoticeDetail = async (id) => {
  if (!id) {
    ElMessage.error("公告ID不能为空");
    return;
  }

  loading.value = true;
  try {
    const res = await getNoticeDetailApi(id);
    if (res.code === 200) {
      noticeDetail.value = res.data;
    } else {
      ElMessage.error(res.message || "获取公告详情失败");
    }
  } catch (err) {
    ElMessage.error("网络错误，请稍后重试");
    console.error("获取公告详情失败:", err);
  } finally {
    loading.value = false;
  }
};

// 返回列表
const goBack = () => {
  router.push("/notices");
};

// 打印公告
const printNotice = () => {
  window.print();
};

// 下载附件
const downloadAttachment = (attachment) => {
  if (attachment.url) {
    window.open(attachment.url, "_blank");
  } else {
    ElMessage.warning("附件链接不可用");
  }
};

// 格式化时间
const formatTime = (time) => {
  if (!time) return "";
  return dayjs(time).format("YYYY-MM-DD HH:mm:ss");
};

// 格式化文件大小
const formatFileSize = (size) => {
  if (!size) return "";
  const units = ["B", "KB", "MB", "GB"];
  let index = 0;
  let fileSize = size;

  while (fileSize >= 1024 && index < units.length - 1) {
    fileSize /= 1024;
    index++;
  }

  return `${fileSize.toFixed(1)} ${units[index]}`;
};

// 获取第一个标签的文本内容
const getFirstTag = (content) => {
  if (!content) return "";

  // 匹配第一个HTML标签的内容
  const match = content.match(/<[^>]+>([^<]*)<\/[^>]+>/);
  if (match && match[1]) {
    return match[1].trim();
  }

  return "";
};

// 过滤 br 标签的函数
const filterBrTags = (content) => {
  if (!content) return "";

  // 移除所有的 <br> 和 <br/> 标签
  return content.replace(/<br\s*\/?>/gi, "");
};

// 获取移除第一个标签后的内容
const getContentWithoutFirstTag = (content) => {
  if (!content) return "";

  // 移除第一个HTML标签
  let filteredContent = content.replace(/<[^>]+>([^<]*)<\/[^>]+>/, "");

  // 同时过滤 br 标签
  return filterBrTags(filteredContent);
};

// 页面加载时获取数据
onMounted(() => {
  const id = route.params.id;
  getNoticeDetail(id);
});
</script>

<style scoped lang="scss">
// 页面整体样式
.notice-detail-page {
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 0;
  width: 60%;
  margin-left: auto;
  margin-right: auto;
  box-sizing: border-box;
  overflow-x: hidden;

  @media (max-width: 768px) {
    overflow-x: hidden;
    width: 100%;
  }
}

// 内容布局容器
.content-layout {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
  width: 100%;
  box-sizing: border-box;

  @media (max-width: 768px) {
    padding: 0 var(--spacing-sm);
    max-width: 100%;
    overflow-x: hidden;
    width: 100%;
  }
}

// 主内容区域
.main-content {
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
}

// 面包屑导航样式
.breadcrumb {
  padding: 10px 0 20px;
  font-size: 14px;
  color: #666;

  ::v-deep .el-breadcrumb__item {
    &:last-child {
      color: #409eff; // 最后一项（当前页）用主题色
      font-weight: 600;
    }
  }
}

// 加载状态容器
.loading-container {
  background-color: #fff;
  border-radius: 8px;
  padding: 30px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

// 公告详情核心区域
.notice-detail {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  padding: 30px;
  margin-top: 16px;
  width: 100%;
  max-width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
}

// 公告头部（标题+标签）
.notice-header {
  text-align: center;
  margin-bottom: 24px;

  .notice-title {
    font-size: 24px;
    font-weight: 600;
    color: #333;
    margin-bottom: 16px;
    line-height: 1.4;
  }

  // 提取的第一个标签样式
  h1:nth-child(2) {
    font-weight: 500;
    color: #409eff;
    line-height: 1.4;
  }
}

// 元数据（发布人/时间）
.notice-meta {
  display: flex;
  align-items: center;
  gap: 24px;
  font-size: 14px;
  color: #666;
  padding-bottom: 16px;
  border-bottom: 1px solid #eee;
  margin-bottom: 24px;

  .meta-item {
    display: flex;
    align-items: center;
    gap: 8px;

    ::v-deep .el-icon {
      font-size: 16px;
    }
  }
}

// 公告内容区域（富文本适配）
.notice-content {
  .content-body {
    font-size: 16px;
    color: #333;
    line-height: 1.8;

    // 富文本内部元素样式统一
    p {
      margin-bottom: 16px;
      text-align: justify;
    }

    img {
      max-width: 100%;
      height: auto;
      border-radius: 4px;
      margin: 16px auto;
      display: block;
    }

    ul,
    ol {
      padding-left: 24px;
      margin-bottom: 16px;

      li {
        margin-bottom: 8px;
      }
    }

    h2,
    h3,
    h4 {
      margin: 24px 0 16px;
      font-weight: 600;
      color: #333;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin: 16px 0;

      th,
      td {
        border: 1px solid #eee;
        padding: 12px;
        text-align: left;
      }

      th {
        background-color: #f9f9f9;
        font-weight: 500;
      }
    }
  }
}

// 附件区域
.attachments {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #eee;

  .attachments-title {
    font-size: 18px;
    font-weight: 500;
    color: #333;
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 16px;

    ::v-deep .el-icon {
      color: #409eff;
      font-size: 18px;
    }
  }

  .attachment-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .attachment-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    background-color: #f5f7fa;
    border-radius: 4px;
    cursor: pointer;
    transition: background-color 0.3s ease;

    &:hover {
      background-color: #eef2f7;
    }

    ::v-deep .el-icon {
      color: #409eff;
      font-size: 16px;
      margin-right: 12px;
    }

    .attachment-name {
      flex: 1;
      color: #333;
      font-size: 14px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .attachment-size {
      font-size: 12px;
      color: #666;
      margin-left: 16px;
    }
  }
}

// 操作按钮区域
.notice-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 36px;

  ::v-deep .el-button {
    padding: 8px 24px;
    font-size: 14px;
  }
}

// 错误状态（公告不存在）
.error-state {
  margin-top: 40px;
  text-align: center;

  ::v-deep .el-empty {
    .el-empty__description {
      color: #666;
      font-size: 14px;
    }

    .el-button {
      margin-top: 20px;
      padding: 8px 24px;
    }
  }
}

// 打印样式适配（隐藏无关元素）

// 响应式适配（移动端）
@media (max-width: 768px) {
  .notice-detail-page {
    padding: 10px 0;
    width: 100%;
    overflow-x: hidden;
  }

  .content-layout {
    padding: 0 var(--spacing-sm);
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }

  .main-content {
    width: 100%;
    max-width: 100%;
  }

  .notice-detail {
    padding: 20px 16px;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    border-radius: 0; /* 移动端移除圆角 */
  }

  .notice-header {
    .notice-title {
      font-size: 20px;
      word-break: break-word;
    }

    h1:nth-child(2) {
      font-size: 18px;
      word-break: break-word;
    }
  }

  .notice-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 16px;
    width: 100%;
  }

  .notice-content {
    width: 100%;
    max-width: 100%;

    .content-body {
      font-size: 14px;
      line-height: 1.6;
      word-break: break-word;
      overflow-wrap: break-word;
      width: 100%;
      max-width: 100%;
      box-sizing: border-box;

      img {
        max-width: 100% !important;
        height: auto !important;
      }

      table {
        width: 100% !important;
        max-width: 100% !important;
        display: block !important;
        overflow-x: auto !important;
        -webkit-overflow-scrolling: touch;
      }
    }
  }

  .attachments {
    margin-top: 24px;
    padding-top: 16px;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }

  .notice-actions {
    flex-direction: row;
    justify-content: center;
    gap: 12px;
    width: 100%;

    ::v-deep .el-button {
      width: auto;
      min-width: 100px;
      box-sizing: border-box;
    }
  }
}
</style>

<style lang="scss">
@media print {
  .breadcrumb,
  .notice-actions {
    display: none !important;
  }
  .main-content {
    margin-top: 0 !important;
  }
  .notice-detail {
    box-shadow: none;
    padding: 0;
    margin: 0;
  }
  header,  // 若使用<header>标签
    .header  // 若使用类名.header
  {
    display: none !important;
  }

  body {
    background-color: #fff;
  }
}
</style>
