<template>
  <view class="notice-detail-container">
    <!-- 加载状态 -->
    <view v-if="loading" class="loading-container">
      <text>加载中...</text>
    </view>

    <!-- 公告详情内容 -->
    <view v-else-if="noticeDetail" class="notice-detail">
      <!-- 公告头部 -->
      <view class="notice-header">
        <!-- 提取的第一个标签作为主标题（居中，蓝色） -->
        <text
          v-if="getFirstTag(noticeDetail.content)"
          class="notice-title-extracted"
          >{{ getFirstTag(noticeDetail.content) }}</text
        >
        <!-- 如果没有提取的标签，显示默认标题 -->
        <text v-else class="notice-title">{{
          noticeDetail.title || "公告标题"
        }}</text>
      </view>

      <!-- 元数据 -->
      <view class="notice-meta">
        <view class="meta-item">
          <uv-icon name="account" size="32rpx" class="meta-icon"></uv-icon>
          <text class="meta-text"
            >发布人：{{ noticeDetail.createBy || "系统管理员" }}</text
          >
        </view>
        <view class="meta-item">
          <uv-icon name="calendar" size="32rpx" class="meta-icon"></uv-icon>
          <text class="meta-text"
            >发布时间：{{ formatTime(noticeDetail.createTime) }}</text
          >
        </view>
      </view>

      <!-- 公告内容 -->
      <view class="notice-content">
        <rich-text
          class="content-body"
          :nodes="
            processHtmlContent(getContentWithoutFirstTag(noticeDetail.content))
          "
        ></rich-text>
      </view>

      <!-- 附件列表 -->
      <view
        v-if="noticeDetail.attachments && noticeDetail.attachments.length > 0"
        class="attachments"
      >
        <view class="attachments-title">
          <uv-icon
            name="file-text"
            size="32rpx"
            class="attachment-icon"
          ></uv-icon>
          <text>相关附件</text>
        </view>
        <view class="attachment-list">
          <view
            v-for="(attachment, index) in noticeDetail.attachments"
            :key="index"
            class="attachment-item"
            @click="downloadAttachment(attachment)"
          >
            <uv-icon
              name="file-text"
              size="32rpx"
              class="attachment-icon"
            ></uv-icon>
            <text class="attachment-name">{{ attachment.name }}</text>
            <text class="attachment-size">{{
              formatFileSize(attachment.size)
            }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 错误状态 -->
    <view v-else class="error-state">
      <text class="error-text">公告不存在或已被删除</text>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { getNoticeDetailApi } from "@/api/notice/index.js";
import { formatDate } from "@/utils/index.js";

// 响应式数据
const loading = ref(false);
const noticeDetail = ref(null);
const noticeId = ref(null);

// 获取公告详情
const getNoticeDetail = async (id) => {
  if (!id) {
    uni.showToast({
      title: "公告ID不能为空",
      icon: "none",
    });
    return;
  }

  loading.value = true;
  try {
    const res = await getNoticeDetailApi(id);
    if (res.code === 200) {
      noticeDetail.value = res.data;
    } else {
      uni.showToast({
        title: res.message || "获取公告详情失败",
        icon: "none",
      });
    }
  } catch (err) {
    console.error("获取公告详情失败:", err);
    uni.showToast({
      title: "网络错误，请稍后重试",
      icon: "none",
    });
  } finally {
    loading.value = false;
  }
};

// 下载附件
const downloadAttachment = (attachment) => {
  if (attachment.url) {
    // #ifdef H5
    window.open(attachment.url, "_blank");
    // #endif
    // #ifndef H5
    uni.downloadFile({
      url: attachment.url,
      success: (res) => {
        if (res.statusCode === 200) {
          uni.openDocument({
            filePath: res.tempFilePath,
            success: () => {
              console.log("打开文档成功");
            },
            fail: (err) => {
              console.error("打开文档失败:", err);
              uni.showToast({
                title: "打开文档失败",
                icon: "none",
              });
            },
          });
        }
      },
      fail: (err) => {
        console.error("下载文件失败:", err);
        uni.showToast({
          title: "下载失败",
          icon: "none",
        });
      },
    });
    // #endif
  } else {
    uni.showToast({
      title: "附件链接不可用",
      icon: "none",
    });
  }
};

// 格式化时间
const formatTime = (time) => {
  if (!time) return "";
  return formatDate(time, "YYYY-MM-DD HH:mm:ss");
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

// 处理HTML内容 - 适配移动端
const processHtmlContent = (html) => {
  if (!html) return "";
  // 适配移动端图片
  return html.replace(
    /<img([^>]*?)>/gi,
    '<img$1 style="max-width:100%;height:auto;margin:20rpx auto;display:block;" />'
  );
};

// 页面加载时获取数据
onLoad((options) => {
  if (options.id) {
    noticeId.value = options.id;
    getNoticeDetail(options.id);
  } else {
    uni.showToast({
      title: "缺少公告ID",
      icon: "none",
    });
  }
});
</script>

<style lang="scss" scoped>
.notice-detail-container {
  min-height: 100vh;
  background-color: #f5f7fa;
  padding: 0 40rpx; /* 对应 news-web 的 0 20px */
  box-sizing: border-box;
}

.loading-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 200rpx 0;
  color: #999;
  font-size: 28rpx;
}

.notice-detail {
  background-color: #fff;
  border-radius: 16rpx;
  padding: 60rpx; /* 对应 news-web 的 30px */
  margin-top: 32rpx; /* 对应 news-web 的 16px */
  box-sizing: border-box;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
}

.notice-header {
  margin-bottom: 48rpx; /* 对应 news-web 的 24px */
  text-align: center; /* 标题居中显示 */

  .notice-title {
    font-size: 48rpx; /* 对应 news-web 的 24px */
    font-weight: 600;
    color: #333; /* 对应 news-web 的颜色 */
    line-height: 1.4; /* 对应 news-web 的行高 */
    word-break: break-word;
    text-align: center;
    display: block;
    margin-bottom: 32rpx; /* 对应 news-web 的 16px */
  }

  /* 从内容中提取的标题样式（蓝色，居中） */
  .notice-title-extracted {
    font-size: 48rpx; /* 对应 news-web 的 24px */
    font-weight: 500;
    color: #409eff; /* 蓝色主题色，与news-web保持一致 */
    line-height: 1.4; /* 对应 news-web 的行高 */
    word-break: break-word;
    text-align: center;
    display: block;
  }
}

.notice-meta {
  display: flex;
  flex-direction: column;
  gap: 16rpx; /* 移动端纵向排列，适当间距 */
  font-size: 28rpx; /* 对应 news-web 的 14px */
  color: #666;
  padding-bottom: 32rpx; /* 对应 news-web 的 16px */
  border-bottom: 1px solid #eee;
  margin-bottom: 48rpx; /* 对应 news-web 的 24px */

  .meta-item {
    display: flex;
    align-items: center;
    gap: 16rpx; /* 对应 news-web 的 8px（图标和文字之间） */

    .meta-icon {
      color: #666; /* 对应 news-web 的图标颜色 */
      font-size: 32rpx; /* 对应 news-web 的 16px */
    }

    .meta-text {
      color: #666;
    }
  }
}

.notice-content {
  margin-bottom: 0;

  .content-body {
    font-size: 32rpx; /* 对应 news-web 的 16px */
    color: #333;
    line-height: 1.8; /* 对应 news-web 的行高 1.8 */
    word-break: break-word;

    ::v-deep p {
      margin-bottom: 32rpx; /* 对应 news-web 的 16px */
      text-align: justify;
      word-wrap: break-word;
    }

    ::v-deep img {
      max-width: 100% !important;
      height: auto !important;
      border-radius: 8rpx;
      margin: 32rpx auto; /* 对应 news-web 的 16px */
      display: block;
    }

    ::v-deep ul,
    ::v-deep ol {
      padding-left: 24rpx; /* 对应 news-web 的 24px */
      margin-bottom: 8rpx; /* 缩小列表整体间距 */

      li {
        margin-bottom: 4rpx; /* 缩小列表项间距 */
      }

      /* 二级列表（嵌套列表）间距更紧凑 */
      ul,
      ol {
        margin-bottom: 0rpx; /* 二级列表整体间距减小 */

        li {
          margin-bottom: 0rpx; /* 二级列表项间距减半 */
        }
      }
    }

    ::v-deep h1,
    ::v-deep h2,
    ::v-deep h3,
    ::v-deep h4 {
      margin: 48rpx 0 32rpx; /* 对应 news-web 的 24px 0 16px */
      font-weight: 600;
      color: #333;
      word-wrap: break-word;
    }

    ::v-deep table {
      width: 100%;
      border-collapse: collapse;
      margin: 32rpx 0; /* 对应 news-web 的 16px */
      overflow-x: auto;
      display: block;

      th,
      td {
        border: 1px solid #eee;
        padding: 24rpx; /* 对应 news-web 的 12px */
        text-align: left;
        word-wrap: break-word;
      }

      th {
        background-color: #f9f9f9;
        font-weight: 500;
      }
    }

    ::v-deep blockquote {
      border-left: 8rpx solid #1890ff;
      padding-left: 32rpx;
      margin: 24rpx 0;
      color: #666;
      font-style: italic;
    }

    ::v-deep code {
      background-color: #f5f5f5;
      padding: 4rpx 8rpx;
      border-radius: 4rpx;
      font-family: "Courier New", monospace;
      font-size: 28rpx;
    }

    ::v-deep pre {
      background-color: #f5f5f5;
      padding: 24rpx;
      border-radius: 8rpx;
      overflow-x: auto;
      margin: 24rpx 0;

      code {
        background: none;
        padding: 0;
      }
    }
  }
}

.attachments {
  margin-top: 64rpx; /* 对应 news-web 的 32px */
  padding-top: 48rpx; /* 对应 news-web 的 24px */
  border-top: 1px solid #eee;

  .attachments-title {
    font-size: 36rpx; /* 对应 news-web 的 18px */
    font-weight: 500;
    color: #333;
    display: flex;
    align-items: center;
    gap: 16rpx;
    margin-bottom: 32rpx; /* 对应 news-web 的 16px */

    .attachment-icon {
      color: #409eff; /* 对应 news-web 的主题色 */
    }
  }

  .attachment-list {
    display: flex;
    flex-direction: column;
    gap: 24rpx; /* 对应 news-web 的 12px */
  }

  .attachment-item {
    display: flex;
    align-items: center;
    padding: 24rpx 32rpx; /* 对应 news-web 的 12px 16px */
    background-color: #f5f7fa; /* 对应 news-web 的背景色 */
    border-radius: 8rpx;

    .attachment-icon {
      color: #409eff; /* 对应 news-web 的主题色 */
      margin-right: 24rpx; /* 对应 news-web 的 12px */
    }

    .attachment-name {
      flex: 1;
      color: #333;
      font-size: 28rpx; /* 对应 news-web 的 14px */
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .attachment-size {
      font-size: 24rpx; /* 对应 news-web 的 12px */
      color: #666;
      margin-left: 32rpx; /* 对应 news-web 的 16px */
    }
  }
}

.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 200rpx 0;

  .error-text {
    color: #666;
    font-size: 28rpx;
    margin-bottom: 24rpx;
    text-align: center;
  }
}
</style>
