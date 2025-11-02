<template>
  <view class="search-container">
    <!-- 搜索框 -->
    <view class="search-header">
      <view class="search-box">
        <input
          v-model="searchKeyword"
          class="search-input"
          placeholder="搜索新闻..."
          @confirm="handleSearch"
          @input="onInput"
        />
        <view class="search-btn" @click="handleSearch">
          <text class="search-btn-text">搜索</text>
        </view>
      </view>
    </view>

    <!-- 搜索结果 -->
    <view v-if="hasSearched" class="search-results">
      <view v-if="loading" class="loading-indicator">
        <text>搜索中...</text>
      </view>
      <view v-else-if="articles.length === 0" class="empty-state">
        <text>暂无搜索结果</text>
      </view>
      <view v-else>
        <view class="result-info">
          <text>找到 {{ total }} 个结果</text>
        </view>
        <ArticleCard
          v-for="article in articles"
          :key="article.id"
          :article="article"
        />
        <view v-if="loading" class="loading-indicator">
          <text>加载中...</text>
        </view>
        <view v-if="!hasMore && articles.length > 0" class="no-more">
          <text>没有更多内容了</text>
        </view>
      </view>
    </view>

    <!-- 搜索建议/热门搜索 -->
    <view v-else class="search-suggestions">
      <view class="section-title">热门搜索</view>
      <view class="hot-search-list">
        <view
          v-for="(keyword, index) in hotSearchList"
          :key="index"
          class="hot-search-item"
          @click="searchHotKeyword(keyword)"
        >
          <text>{{ keyword }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { onPullDownRefresh, onReachBottom } from "@dcloudio/uni-app";
import ArticleCard from "@/components/ArticleCard.vue";
import { searchArticleListApi, getHotSearchApi } from "@/api/article/index.js";

const searchKeyword = ref("");
const articles = ref([]);
const loading = ref(false);
const hasSearched = ref(false);
const page = ref(1);
const currentPage = ref(page.value);
const pageSize = ref(10);
const total = ref(0);
const hotSearchList = ref([]);

// 计算是否还有更多数据
const hasMore = computed(() => {
  return articles.value.length < total.value;
});

// 输入处理
const onInput = (e) => {
  searchKeyword.value = e.detail.value;
};

// 搜索处理
const handleSearch = async () => {
  if (!searchKeyword.value.trim()) {
    uni.showToast({
      title: "请输入搜索关键词",
      icon: "none",
    });
    return;
  }

  hasSearched.value = true;
  currentPage.value = page.value;
  await searchArticles(page.value, true);
};

// 搜索文章
const searchArticles = async (pageNum = page.value, reset = false) => {
  if (loading.value) return;
  loading.value = true;
  try {
    const response = await searchArticleListApi({
      keyword: searchKeyword.value.trim(),
      pageNum: pageNum,
      pageSize: pageSize.value,
    });

    const data = response.data || { records: [], total: 0 };

    if (reset) {
      articles.value = data.records || [];
    } else {
      articles.value.push(...(data.records || []));
    }

    total.value = data.total || 0;
    currentPage.value = pageNum;
  } catch (error) {
    console.error("搜索失败:", error);
    uni.showToast({
      title: "搜索失败",
      icon: "none",
    });
  } finally {
    loading.value = false;
  }
};

// 点击热门搜索
const searchHotKeyword = (keyword) => {
  searchKeyword.value = keyword;
  handleSearch();
};

// 加载更多
const loadMore = () => {
  if (loading.value || !hasMore.value) return;
  currentPage.value += 1;
  searchArticles(currentPage.value, false);
};

// 获取热门搜索
const getHotSearch = async () => {
  try {
    const response = await getHotSearchApi("article");
    if (response.data && Array.isArray(response.data)) {
      hotSearchList.value = response.data.slice(0, 10);
    }
  } catch (error) {
    console.error("获取热门搜索失败:", error);
  }
};

// 下拉刷新
onPullDownRefresh(async () => {
  if (hasSearched.value && searchKeyword.value.trim()) {
    // 如果已经搜索过，刷新搜索结果
    currentPage.value = page.value;
    try {
      await searchArticles(page.value, true);
    } finally {
      uni.stopPullDownRefresh();
    }
  } else {
    // 如果没有搜索过，刷新热门搜索
    try {
      await getHotSearch();
    } finally {
      uni.stopPullDownRefresh();
    }
  }
});

// 上拉加载更多
onReachBottom(() => {
  if (hasSearched.value) {
    loadMore();
  }
});

// 初始化
getHotSearch();
</script>

<style lang="scss" scoped>
.search-container {
  min-height: 100vh;
  background-color: #fafafa;
  padding-bottom: env(safe-area-inset-bottom);
}

.search-header {
  background-color: #fff;
  padding: 24rpx 32rpx;
  margin-bottom: 24rpx;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 20rpx;
}

.search-input {
  flex: 1;
  height: 80rpx;
  background-color: #f5f5f5;
  border-radius: 40rpx;
  padding: 0 32rpx;
  font-size: 28rpx;
}

.search-btn {
  padding: 0 32rpx;
  height: 80rpx;
  background-color: #1890ff;
  border-radius: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.search-btn-text {
  color: #fff;
  font-size: 28rpx;
  font-weight: 500;
}

.search-results {
  padding: 0 32rpx 32rpx;
}

.result-info {
  padding: 24rpx 0;
  color: #999;
  font-size: 24rpx;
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

.no-more {
  text-align: center;
  padding: 60rpx 0;
  color: #c0c4cc;
  font-size: 28rpx;
}

.search-suggestions {
  padding: 32rpx;
}

.section-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 24rpx;
}

.hot-search-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.hot-search-item {
  padding: 12rpx 24rpx;
  background-color: #fff;
  border-radius: 40rpx;
  font-size: 26rpx;
  color: #666;
  border: 1rpx solid #e0e0e0;
}

.hot-search-item:active {
  background-color: #f0f0f0;
}
</style>
