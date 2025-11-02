<template>
  <view class="article-card" @click="goToDetail">
    <!-- 左侧内容区域 -->
    <view class="card-content">
      <view class="card-header">
        <view class="card-title-row">
          <text class="card-title">{{ article.title }}</text>
          <view v-if="article.categoryName" class="category-tag">
            {{ article.categoryName }}
          </view>
        </view>
        <text class="card-summary">{{
          filterSummary(article.summary || article.aiDescribe)
        }}</text>
      </view>

      <view class="card-footer">
        <!-- 第一行：作者和时间 -->
        <view class="footer-row">
          <view class="author-info">
            <image
              :src="article.avatar"
              mode="aspectFill"
              class="author-avatar"
            />
            <text class="author-name">{{ article.nickname }}</text>
          </view>
          <view class="card-meta">
            <text class="meta-text">{{ formatTime(article.createTime) }}</text>
          </view>
        </view>

        <!-- 第二行：元数据和标签 -->
        <view class="footer-row">
          <view class="card-stats">
            <view class="stat-item">
              <text class="stat-label">阅读</text>
              <text class="stat-value">{{
                formatNumber(article.quantity || 0)
              }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">评论</text>
              <text class="stat-value">{{
                formatNumber(article.comment || 0)
              }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">转发</text>
              <text class="stat-value">{{
                formatNumber(article.share || 0)
              }}</text>
            </view>
          </view>
          <view class="card-tags" v-if="article.tags && article.tags.length">
            <view
              v-for="tag in article.tags.slice(0, 3)"
              :key="tag.id || tag"
              class="tag-item"
              @click.stop="handleTagClick(tag)"
            >
              <text>{{ tag.name || tag }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 右侧图片区域 -->
    <view class="card-image">
      <image :src="article.cover" mode="aspectFill" class="card-image-img" />
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  article: {
    type: Object,
    required: true,
  },
});

// 跳转到文章详情
const goToDetail = () => {
  // 详情页暂时跳转，后续实现
  uni.showToast({
    title: "详情页开发中",
    icon: "none",
  });
  // uni.navigateTo({
  //   url: `/pages/article/detail?id=${props.article.id}`,
  // });
};

// 处理标签点击
const handleTagClick = (tag) => {
  // 标签页暂时不实现
  uni.showToast({
    title: "标签页开发中",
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
  return date.toLocaleDateString();
};

// 格式化数字
const formatNumber = (num) => {
  if (num >= 10000) return (num / 10000).toFixed(1) + "w";
  if (num >= 1000) return (num / 1000).toFixed(1) + "k";
  return num.toString();
};

// 过滤摘要内容，移除来源信息和图片链接
const filterSummary = (summary) => {
  if (!summary) return "";

  let filteredSummary = summary;

  // 移除"来源："开头的部分
  filteredSummary = filteredSummary.replace(/来源：.*?(?=\n|$)/g, "");

  // 移除微信公众号相关信息
  filteredSummary = filteredSummary.replace(/微信公众号.*?(?=\n|$)/g, "");

  // 移除日期格式（如：2019-06-11）
  filteredSummary = filteredSummary.replace(/\d{4}-\d{2}-\d{2}/g, "");

  // 移除图片链接（![描述](链接) 格式）
  filteredSummary = filteredSummary.replace(/!\[.*?\]\(.*?\)/g, "");

  // 移除单独的图片链接（http开头）
  filteredSummary = filteredSummary.replace(/https?:\/\/[^\s]+/g, "");

  // 移除多余的空白字符和换行
  filteredSummary = filteredSummary.replace(/\s+/g, " ").trim();

  return filteredSummary;
};
</script>

<style lang="scss" scoped>
.article-card {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  width: 100%;
  padding: 32rpx;
  border: 1px solid #f0f2f5;
  border-radius: 24rpx;
  background-color: #fff;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.05);
  margin-bottom: 24rpx;
  box-sizing: border-box;
  transition: all 0.3s ease;
}

.card-content {
  flex: 1;
  margin-right: 24rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}

.card-title-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12rpx;
  gap: 12rpx;
}

.card-title {
  flex: 1;
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.category-tag {
  padding: 4rpx 16rpx;
  font-size: 24rpx;
  background-color: #e6f7ff;
  color: #1890ff;
  border-radius: 8rpx;
  flex-shrink: 0;
}

.card-summary {
  margin: 0 0 24rpx 0;
  font-size: 30rpx;
  color: #666;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  flex: 1;
}

.card-footer {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 16rpx;
}

.footer-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.author-info {
  display: flex;
  align-items: center;
}

.author-avatar {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  margin-right: 12rpx;
}

.author-name {
  font-size: 26rpx;
  color: #666;
}

.card-meta {
  font-size: 26rpx;
  color: #999;
}

.meta-text {
  font-size: 26rpx;
  color: #999;
}

.card-stats {
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6rpx;
  font-size: 26rpx;
}

.stat-label {
  color: #999;
  font-size: 24rpx;
}

.stat-value {
  color: #666;
  font-size: 24rpx;
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8rpx;
  align-items: center;
  justify-content: flex-end;
}

.tag-item {
  padding: 4rpx 16rpx;
  font-size: 24rpx;
  background-color: #f5f7fa;
  color: #666;
  border: 1px solid #e5e6eb;
  border-radius: 8rpx;
}

.card-image {
  position: relative;
  width: 450rpx;
  height: 338rpx;
  border-radius: 16rpx;
  overflow: hidden;
  flex-shrink: 0;
}

.card-image-img {
  width: 100%;
  height: 100%;
}

/* 移动端适配 */
@media screen and (max-width: 750px) {
  .article-card {
    flex-direction: column;
    padding: 24rpx;
  }

  .card-image {
    order: -1;
    width: 100%;
    height: 400rpx;
    margin-bottom: 24rpx;
  }

  .card-content {
    margin-right: 0;
  }

  .card-title {
    font-size: 34rpx;
  }

  .card-summary {
    font-size: 28rpx;
  }

  .footer-row {
    flex-wrap: wrap;
    gap: 12rpx;
  }
}
</style>
