<template>
  <view class="article-detail">
    <!-- 加载状态 -->
    <view v-if="loading" class="loading-container">
      <text class="loading-text">加载中...</text>
    </view>

    <!-- 文章内容 -->
    <view v-else-if="article" class="article-content">
      <!-- 文章头部 -->
      <view class="article-header">
        <text class="article-title">{{ article.title }}</text>

        <!-- 文章元信息 -->
        <view class="article-meta">
          <view class="meta-row">
            <view class="author-info">
              <image
                :src="article.avatar || '/static/img/default-avatar.png'"
                mode="aspectFill"
                class="author-avatar"
              />
              <text class="author-name">{{
                article.nickname || "系统管理员"
              }}</text>
            </view>
            <text class="meta-time">{{ formatTime(article.createTime) }}</text>
          </view>

          <view class="meta-row stats-row">
            <view class="stat-item">
              <text class="stat-icon">👁</text>
              <text class="stat-value">{{
                formatNumber(article.quantity || 0)
              }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-icon">💬</text>
              <text class="stat-value">{{
                formatNumber(article.comment || 0)
              }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-icon">👍</text>
              <text class="stat-value">{{
                formatNumber(article.likes || 0)
              }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-icon">⭐</text>
              <text class="stat-value">{{
                formatNumber(article.favorite || 0)
              }}</text>
            </view>
          </view>

          <!-- 分类和标签 -->
          <view
            class="meta-row"
            v-if="article.categoryName || (article.tags && article.tags.length)"
          >
            <view v-if="article.categoryName" class="category-tag">
              <text>{{ article.categoryName }}</text>
            </view>
            <view
              class="tags-container"
              v-if="article.tags && article.tags.length"
            >
              <view
                v-for="tag in article.tags"
                :key="tag.id || tag"
                class="tag-item"
              >
                <text>{{ tag.name || tag }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 文章摘要 -->
        <view v-if="getArticleSummary()" class="article-summary">
          <text>{{ getArticleSummary() }}</text>
        </view>
      </view>

      <!-- 文章封面 -->
      <view v-if="article.cover" class="article-cover">
        <image :src="article.cover" mode="aspectFill" class="cover-image" />
      </view>

      <!-- 文章正文 -->
      <view class="article-body">
        <rich-text :nodes="getRichTextNodes()" class="content-html"></rich-text>
      </view>

      <!-- 底部操作栏 -->
      <view class="action-bar">
        <view class="action-item" @click="toggleLike">
          <text class="action-icon" :class="{ active: article.isLike }">
            {{ article.isLike ? "👍" : "👍" }}
          </text>
          <text class="action-text">点赞</text>
          <text class="action-count">{{
            formatNumber(article.likes || 0)
          }}</text>
        </view>
        <view class="action-item" @click="toggleFavorite">
          <text class="action-icon" :class="{ active: article.isFavorite }">
            {{ article.isFavorite ? "⭐" : "☆" }}
          </text>
          <text class="action-text">收藏</text>
          <text class="action-count">{{
            formatNumber(article.favorite || 0)
          }}</text>
        </view>
        <view class="action-item" @click="handleShare">
          <text class="action-icon">🔗</text>
          <text class="action-text">分享</text>
        </view>
      </view>
    </view>

    <!-- 错误状态 -->
    <view v-else class="error-container">
      <text class="error-text">文章不存在或已被删除</text>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import {
  getArticleDetailApi,
  likeArticleApi,
  favoriteArticleApi,
} from "@/api/article/index.js";

// 文章数据
const article = ref(null);
const loading = ref(false);
const articleId = ref(null);

// 获取文章详情
const getArticleDetail = async () => {
  if (!articleId.value) return;

  loading.value = true;
  try {
    const response = await getArticleDetailApi(articleId.value);
    if (response.code === 200) {
      article.value = response.data;
      // 处理HTML内容，适配移动端
      if (article.value.content) {
        article.value.content = processHtmlContent(article.value.content);
      }
    } else {
      uni.showToast({
        title: response.message || "获取文章失败",
        icon: "none",
      });
    }
  } catch (error) {
    console.error("获取文章详情失败:", error);
    uni.showToast({
      title: "获取文章失败",
      icon: "none",
    });
  } finally {
    loading.value = false;
  }
};

// 处理HTML内容，确保图片适配移动端
const processHtmlContent = (html) => {
  if (!html) return "";

  // 将图片设置为最大宽度100%，自适应
  let processedHtml = html.replace(
    /<img([^>]*?)>/gi,
    '<img$1 style="max-width:100%;height:auto;display:block;" />'
  );

  return processedHtml;
};

// 获取rich-text组件的nodes
const getRichTextNodes = () => {
  if (!article.value || !article.value.content) return "";

  // uniapp的rich-text组件支持HTML字符串
  // 如果需要更复杂的处理，可以使用第三方库如mp-html
  return processHtmlContent(article.value.content);
};

// 获取文章摘要
const getArticleSummary = () => {
  if (!article.value) return "";
  return article.value.summary || article.value.aiDescribe || "";
};

// 切换点赞
const toggleLike = async () => {
  if (!article.value) return;

  // 检查登录状态（可以根据实际情况调整）
  const token = uni.getStorageSync("news_token");
  if (!token) {
    uni.showToast({
      title: "请先登录",
      icon: "none",
    });
    return;
  }

  try {
    const response = await likeArticleApi(article.value.id);
    if (response.code === 200) {
      article.value.isLike = !article.value.isLike;
      article.value.likes = article.value.isLike
        ? (article.value.likes || 0) + 1
        : Math.max((article.value.likes || 0) - 1, 0);
      uni.showToast({
        title: article.value.isLike ? "点赞成功" : "取消点赞",
        icon: "success",
        duration: 1500,
      });
    } else {
      uni.showToast({
        title: response.message || "操作失败",
        icon: "none",
      });
    }
  } catch (error) {
    console.error("点赞失败:", error);
    uni.showToast({
      title: "操作失败，请稍后重试",
      icon: "none",
    });
  }
};

// 切换收藏
const toggleFavorite = async () => {
  if (!article.value) return;

  // 检查登录状态
  const token = uni.getStorageSync("news_token");
  if (!token) {
    uni.showToast({
      title: "请先登录",
      icon: "none",
    });
    return;
  }

  try {
    const response = await favoriteArticleApi(article.value.id);
    if (response.code === 200) {
      article.value.isFavorite = !article.value.isFavorite;
      article.value.favorite = article.value.isFavorite
        ? (article.value.favorite || 0) + 1
        : Math.max((article.value.favorite || 0) - 1, 0);
      uni.showToast({
        title: article.value.isFavorite ? "收藏成功" : "取消收藏",
        icon: "success",
        duration: 1500,
      });
    } else {
      uni.showToast({
        title: response.message || "操作失败",
        icon: "none",
      });
    }
  } catch (error) {
    console.error("收藏失败:", error);
    uni.showToast({
      title: "操作失败，请稍后重试",
      icon: "none",
    });
  }
};

// 分享文章
const handleShare = () => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
  // 或者使用自定义分享
  uni.showToast({
    title: "分享功能开发中",
    icon: "none",
  });
};

// 格式化时间
const formatTime = (time) => {
  if (!time) return "";
  const date = new Date(time);
  const now = new Date();
  const diff = now - date;

  if (diff < 60000) return "刚刚";
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`;
  return date.toLocaleDateString("zh-CN");
};

// 格式化数字
const formatNumber = (num) => {
  if (num >= 10000) return (num / 10000).toFixed(1) + "w";
  if (num >= 1000) return (num / 1000).toFixed(1) + "k";
  return num.toString();
};

// 页面加载时获取文章ID
onLoad((options) => {
  if (options.id) {
    articleId.value = options.id;
    getArticleDetail();
  } else {
    uni.showToast({
      title: "文章ID不存在",
      icon: "none",
    });
    setTimeout(() => {
      uni.navigateBack();
    }, 1500);
  }
});
</script>

<style lang="scss" scoped>
.article-detail {
  min-height: 100vh;
  background-color: #fafafa;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 100rpx 0;
}

.loading-text {
  font-size: 32rpx;
  color: #999;
}

.article-content {
  background-color: #fff;
  padding-bottom: 140rpx; /* 为底部操作栏留出空间 */
}

.article-header {
  padding: 40rpx 32rpx 24rpx;
}

.article-title {
  font-size: 44rpx;
  font-weight: 600;
  color: #333;
  line-height: 1.5;
  display: block;
  margin-bottom: 24rpx;
}

.article-meta {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.meta-row {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 12rpx;
  flex: 1;
}

.author-avatar {
  width: 56rpx;
  height: 56rpx;
  border-radius: 50%;
}

.author-name {
  font-size: 28rpx;
  color: #666;
}

.meta-time {
  font-size: 26rpx;
  color: #999;
}

.stats-row {
  padding: 16rpx 0;
  border-top: 1px solid #f0f2f5;
  border-bottom: 1px solid #f0f2f5;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6rpx;
  font-size: 26rpx;
}

.stat-icon {
  font-size: 28rpx;
}

.stat-value {
  color: #666;
  font-size: 26rpx;
}

.category-tag {
  padding: 8rpx 20rpx;
  font-size: 24rpx;
  background-color: #e6f7ff;
  color: #1890ff;
  border-radius: 8rpx;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
  flex: 1;
}

.tag-item {
  padding: 8rpx 20rpx;
  font-size: 24rpx;
  background-color: #f5f7fa;
  color: #666;
  border: 1px solid #e5e6eb;
  border-radius: 8rpx;
}

.article-summary {
  margin-top: 24rpx;
  padding: 24rpx;
  background-color: #f8f9fa;
  border-left: 4rpx solid #1890ff;
  border-radius: 8rpx;
}

.article-summary text {
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
}

.article-cover {
  width: 100%;
  margin: 0 0 32rpx 0;
}

.cover-image {
  width: 100%;
  height: 400rpx;
}

.article-body {
  padding: 0 32rpx 32rpx;
  line-height: 1.8;
  color: #333;
  font-size: 32rpx;
}

.content-html {
  :deep(img) {
    max-width: 100% !important;
    height: auto !important;
    display: block;
    margin: 24rpx auto;
    border-radius: 8rpx;
  }

  :deep(p) {
    margin-bottom: 24rpx;
    word-wrap: break-word;
  }

  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4),
  :deep(h5),
  :deep(h6) {
    margin: 32rpx 0 16rpx;
    font-weight: 600;
    color: #333;
  }

  :deep(blockquote) {
    border-left: 4rpx solid #1890ff;
    padding-left: 24rpx;
    margin: 24rpx 0;
    color: #666;
    font-style: italic;
  }

  :deep(code) {
    background-color: #f5f7fa;
    padding: 4rpx 8rpx;
    border-radius: 4rpx;
    font-family: "Courier New", monospace;
    font-size: 28rpx;
  }

  :deep(pre) {
    background-color: #f5f7fa;
    padding: 24rpx;
    border-radius: 8rpx;
    overflow-x: auto;
    margin: 24rpx 0;
  }

  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 24rpx 0;
    overflow-x: auto;
    display: block;
  }
}

.action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 24rpx 0;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  background-color: #fff;
  border-top: 1px solid #f0f2f5;
  box-shadow: 0 -4rpx 16rpx rgba(0, 0, 0, 0.05);
  z-index: 100;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  flex: 1;
  padding: 8rpx;
}

.action-icon {
  font-size: 48rpx;
  transition: all 0.3s;

  &.active {
    filter: brightness(1.2);
  }
}

.action-text {
  font-size: 24rpx;
  color: #666;
}

.action-count {
  font-size: 20rpx;
  color: #999;
}

.error-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 100rpx 0;
}

.error-text {
  font-size: 32rpx;
  color: #999;
}
</style>
