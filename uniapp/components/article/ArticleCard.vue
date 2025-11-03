<template>
  <view class="article-card" @click="goToDetail">
    <!-- 左侧内容区域 -->
    <view class="card-content">
      <view class="card-header">
        <text class="card-title">{{ article.title }}</text>
        <text class="card-summary">{{
          filterSummary(article.summary || article.aiDescribe)
        }}</text>
      </view>

      <view class="card-footer">
        <!-- 作者和时间 -->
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
  uni.navigateTo({
    url: `/pages/article/detail?id=${props.article.id}`,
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
  overflow: hidden;
}

.card-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  margin-bottom: 12rpx;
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
  margin-top: auto;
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

.card-image {
  position: relative;
  width: 280rpx;
  height: 210rpx;
  border-radius: 16rpx;
  overflow: hidden;
  flex-shrink: 0;
  background-color: #f5f5f5;
}

.card-image-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 移动端适配 - 保持左右布局 */
@media screen and (max-width: 750px) {
  .article-card {
    padding: 24rpx;
  }

  .card-image {
    width: 240rpx;
    height: 180rpx;
  }

  .card-content {
    margin-right: 16rpx;
  }

  .card-title {
    font-size: 32rpx;
    -webkit-line-clamp: 2;
  }

  .card-summary {
    font-size: 26rpx;
    -webkit-line-clamp: 2;
  }
}
</style>
