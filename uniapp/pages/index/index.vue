<template>
  <view class="home-container">
    <!-- 搜索框区域 -->
    <view class="search-section">
      <view class="search-box" @click="handleSearchClick">
        <view class="search-icon-wrapper">
          <text class="search-icon">🔍</text>
        </view>
        <text class="search-placeholder">搜索新闻...</text>
      </view>
    </view>

    <!-- 分类导航 -->
    <view class="category-section">
      <scroll-view
        class="category-nav"
        scroll-x="true"
        :show-scrollbar="true"
        :scroll-with-animation="true"
        :enable-back-to-top="true"
      >
        <view
          class="nav-item"
          :class="{ active: isActive(null, 'all') }"
          @click="handleCategoryClick(null, 'all')"
        >
          <text>全部</text>
        </view>
        <view
          class="nav-item"
          :class="{ active: isActive(null, 'hot') }"
          @click="handleCategoryClick(null, 'hot')"
        >
          <text>热度</text>
        </view>
        <view
          class="nav-item"
          :class="{ active: isActive(null, 'recommend') }"
          @click="handleCategoryClick(null, 'recommend')"
        >
          <text>推荐</text>
        </view>
        <view
          v-for="category in categories"
          :key="category.id"
          class="nav-item"
          :class="{ active: isActive(category.id, null) }"
          @click="handleCategoryClick(category.id, null)"
        >
          <text>{{ category.name }}</text>
        </view>
      </scroll-view>
    </view>

    <!-- 文章列表 -->
    <view class="articles-section">
      <view v-if="articles.length === 0 && !loading" class="empty-state">
        <text>暂无文章</text>
      </view>
      <ArticleCard
        v-for="article in articles"
        :key="article.id"
        :article="article"
      />
      <view v-if="loading" class="loading-indicator">
        <text>加载中...</text>
      </view>
    </view>

    <!-- TabBar -->
    <TabBar />
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { onPullDownRefresh, onReachBottom } from "@dcloudio/uni-app";
import ArticleCard from "@/components/ArticleCard.vue";
import TabBar from "@/components/TabBar.vue";
import { getCategoryAllApi, getArticleListApi } from "@/api/article/index.js";

// 文章列表相关
const articles = ref([]);
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(6);
const total = ref(0);
const page = ref(1);

// 分类相关
const categories = ref([]);
const categoriesLoading = ref(false);
const selectedCategory = ref(null); // 选中的分类ID
const selectedAdditionalCategory = ref("all"); // 选中的额外分类（all/hot/recommend）

// 判断分类是否选中
const isActive = (categoryId, additionalCategory) => {
  return (
    selectedCategory.value === categoryId &&
    selectedAdditionalCategory.value === additionalCategory
  );
};

// 跳转到搜索页面
const handleSearchClick = () => {
  uni.navigateTo({
    url: "/pages/search/index",
  });
};

// 获取分类列表
const getCategories = async () => {
  categoriesLoading.value = true;
  try {
    const response = await getCategoryAllApi();
    categories.value = response.data || [];
  } catch (error) {
    console.error("获取分类列表失败:", error);
    categories.value = [];
  } finally {
    categoriesLoading.value = false;
  }
};

// 获取文章列表
const fetchArticleList = async (page = 1, reset = false) => {
  if (loading.value) return;
  loading.value = true;
  try {
    const response = await getArticleListApi({
      categoryId: selectedCategory.value,
      additionalCategory: selectedAdditionalCategory.value,
      pageNum: page,
      pageSize: pageSize.value,
    });

    const data = response.data || { records: [], total: 0 };

    if (reset) {
      articles.value = data.records;
    } else {
      articles.value.push(...data.records);
    }

    total.value = data.total || 0;
    currentPage.value = page;
  } catch (error) {
    console.error("获取文章列表失败:", error);
    uni.showToast({
      title: "加载失败",
      icon: "none",
    });
  } finally {
    loading.value = false;
  }
};

// 分类点击处理
const handleCategoryClick = (categoryId, additionalCategory) => {
  selectedCategory.value = categoryId;
  selectedAdditionalCategory.value = additionalCategory;
  currentPage.value = 1;
  fetchArticleList(1, true);
};

// 加载更多
const loadMore = () => {
  // 必需：防止在加载中时重复触发请求
  if (loading.value) return;

  currentPage.value += 1;
  fetchArticleList(currentPage.value, false);
};

// 跳转到文章详情
const goToArticle = (id) => {
  uni.showToast({
    title: "详情页开发中",
    icon: "none",
  });
  // uni.navigateTo({
  //   url: `/pages/article/detail?id=${id}`,
  // });
};

// 下拉刷新
onPullDownRefresh(() => {
  currentPage.value = 1;
  getCategories();
  fetchArticleList(1, true).finally(() => {
    uni.stopPullDownRefresh();
  });
});

// 上拉加载更多
onReachBottom(() => {
  loadMore();
});

// 初始化
onMounted(() => {
  getCategories();
  fetchArticleList(1, true);
});
</script>

<style lang="scss" scoped>
.home-container {
  min-height: 100vh;
  background-color: #fafafa;
}

/* 搜索框区域 */
.search-section {
  background-color: #fff;
  padding: 24rpx 32rpx;
  margin-bottom: 24rpx;
}

.search-box {
  display: flex;
  align-items: center;
  background-color: #f5f5f5;
  border-radius: 50rpx;
  padding: 20rpx 32rpx;
  height: 80rpx;
}

.search-icon-wrapper {
  margin-right: 20rpx;
}

.search-icon {
  font-size: 32rpx;
}

.search-placeholder {
  flex: 1;
  font-size: 28rpx;
  color: #999;
}

/* 分类导航 */
.category-section {
  background-color: #fff;
  padding: 0 32rpx;
  margin-bottom: 24rpx;
}

.category-nav {
  white-space: nowrap;
  height: 80rpx;
}

.nav-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 24rpx;
  height: 80rpx;
  font-size: 32rpx;
  font-weight: 500;
  color: #666;
  position: relative;
  margin-right: 8rpx;

  &.active {
    color: #1890ff;
    font-weight: 600;

    &::after {
      content: "";
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 6rpx;
      background: #1890ff;
      border-radius: 4rpx 4rpx 0 0;
    }
  }
}

/* 文章列表 */
.articles-section {
  padding: 0 32rpx 32rpx;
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
</style>
