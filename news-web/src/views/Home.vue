<template>
  <div class="home" style="top: 64px">
    <!-- 轮播图区域 -->
    <section class="hero-section">
      <div class="container">
        <el-carousel height="350px" :interval="5000" arrow="always" indicator-position="outside">
          <el-carousel-item v-for="article in featuredArticles" :key="article.id">
            <div class="hero-slide" @click="goToArticle(article.id)">
              <img :src="article.cover" :alt="article.title" class="hero-image" />
              <div class="hero-overlay">
                <div class="hero-content">
                  <div class="hero-text">
                    <h2 class="hero-title">{{ article.title }}</h2>
                    <p class="hero-summary">{{ article.summary || article.aiDescribe }}</p>
                  </div>
                </div>
              </div>
            </div>
          </el-carousel-item>
        </el-carousel>
      </div>
    </section>

    <!-- 分类导航 -->
    <section class="category-section">
      <div class="container">
        <div class="category-nav" v-loading="categoriesLoading">
          <!-- 全部（对应additionalCategory=all） -->
          <div
            class="nav-item"
            :class="{ active: isActive(null, 'all') }"
            @click="handleCategoryClick(null, 'all')"
          >
            全部
          </div>
          <!-- 热度（对应additionalCategory=hot） -->
          <div
            class="nav-item"
            :class="{ active: isActive(null, 'hot') }"
            @click="handleCategoryClick(null, 'hot')"
          >
            热度
          </div>
          <!-- 推荐（对应additionalCategory=recommend） -->
          <div
            class="nav-item"
            :class="{ active: isActive(null, 'recommend') }"
            @click="handleCategoryClick(null, 'recommend')"
          >
            推荐
          </div>
          <!-- 具体分类（对应categoryId，additionalCategory为null） -->
          <div
            v-for="category in categories"
            :key="category.id"
            class="nav-item"
            :class="{ active: isActive(category.id, null) }"
            @click="handleCategoryClick(category.id, null)"
          >
            {{ category.name }}
          </div>
        </div>
      </div>
    </section>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <div class="container">
        <div class="content-layout">
          <!-- 左侧内容 -->
          <main class="main-column">
            <!-- 文章列表 -->
            <section class="articles-section">
              <div class="section-header" />

              <div class="articles-grid">
                <ArticleCard v-for="article in articles" :key="article.id" :article="article" />
              </div>

              <!-- 底部加载指示器 -->
              <div class="loading-indicator" v-if="loading">
                <el-icon class="is-loading">
                  <Loading />
                </el-icon>
                <span>加载中...</span>
              </div>
              <!-- 没有更多内容提示（已禁用） -->
              <!-- <div class="no-more" v-if="!hasMore && articles.length > 0">
                <span>没有更多内容了</span>
              </div> -->
            </section>
          </main>

          <!-- 右侧边栏 -->
          <aside class="sidebar-column">
            <Sidebar />
          </aside>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed } from "vue";
import { useRouter } from "vue-router";
import { Loading } from "@element-plus/icons-vue";

import ArticleCard from "@/components/Article/ArticleCard.vue";
import Sidebar from "@/components/Layout/Sidebar.vue";
import {
  getCategoryAllApi,
  getArticleListApi, // 对接后端/getList接口
  getCarouselArticleApi,
} from "@/api/article/index.js";

const router = useRouter();
// 文章列表相关
const articles = ref([]);
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(6);
const total = ref(0);

// 分类相关
const categories = ref([]);
const categoriesLoading = ref(false);
const selectedCategory = ref(null); // 选中的分类ID（具体分类时生效）
const selectedAdditionalCategory = ref("all"); // 选中的额外分类（all/hot/recommend）

// 轮播图文章
const featuredArticles = ref([]);

// 计算是否还有更多数据（已禁用）
// const hasMore = computed(() => {
//   return articles.value.length < total.value;
// });

// 判断分类是否选中（统一激活状态判断逻辑）
const isActive = (categoryId, additionalCategory) => {
  return (
    selectedCategory.value === categoryId && selectedAdditionalCategory.value === additionalCategory
  );
};

// 获取轮播图推荐文章
const getFeaturedArticles = async () => {
  try {
    const response = await getCarouselArticleApi();
    featuredArticles.value = response.data || [];
  } catch (error) {
    console.error("获取轮播图文章失败:", error);
    featuredArticles.value = [];
  }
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

// 统一获取文章列表（对接后端/getList接口）
const fetchArticleList = async (page = 1, reset = false) => {
  if (loading.value) return;
  loading.value = true;
  try {
    // 调用后端接口，传递参数：categoryId、additionalCategory、page、pageSize
    const response = await getArticleListApi({
      categoryId: selectedCategory.value,
      additionalCategory: selectedAdditionalCategory.value,
      pageNum: page,
      pageSize: pageSize.value,
    });

    const data = response.data || { records: [], total: 0 };

    if (reset) {
      // 重置列表（首次加载或切换分类）
      articles.value = data.records;
    } else {
      // 追加数据（加载更多）
      articles.value.push(...data.records);
    }

    currentPage.value = page;
  } catch (error) {
    console.error("获取文章列表失败:", error);
  } finally {
    loading.value = false;
  }
};

// 分类点击处理（核心：更新选中状态并重新加载列表）
const handleCategoryClick = (categoryId, additionalCategory) => {
  // 更新选中状态
  selectedCategory.value = categoryId;
  selectedAdditionalCategory.value = additionalCategory;
  // 重置页码并重新加载第一页
  currentPage.value = 1;
  fetchArticleList(1, true);
};

// 加载更多（滚动触发）
const loadMore = () => {
  if (loading.value) return; // 只判断是否正在加载
  currentPage.value += 1;
  fetchArticleList(currentPage.value, false);
};

// 跳转到文章详情
const goToArticle = (id) => {
  router.push(`/article/${id}`);
};

// 滚动监听（用于加载更多）
const handleScroll = () => {
  const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
  const windowHeight = window.innerHeight;
  const documentHeight = document.documentElement.scrollHeight;

  // 距离底部100px时加载更多
  if (scrollTop + windowHeight >= documentHeight - 100) {
    loadMore();
  }
};

// 初始化
onMounted(() => {
  getFeaturedArticles(); // 加载轮播图
  getCategories(); // 加载分类
  fetchArticleList(1, true); // 初始加载文章列表（默认"全部"）
  window.addEventListener("scroll", handleScroll); // 监听滚动
});

// 清理
onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>

<style scoped lang="scss">
/* 样式保持不变，省略重复部分 */
.sidebar-column {
  margin-top: 16px;
}
.home {
  @media (max-width: 768px) {
    .hero-section {
      display: none;
    }
  }
  .hero-section {
    padding: 0 16px;
    margin-bottom: 0;
    border-radius: 0;
    overflow: hidden;
    box-shadow: none;
    background: transparent;

    .container {
      background: transparent;
      padding: 0;
      max-width: 1168px;
      margin: 0 auto;
    }

    :deep(.el-carousel) {
      background: transparent;
    }

    :deep(.el-carousel__container) {
      background: transparent;
    }

    .hero-slide {
      position: relative;
      height: 350px;
      cursor: pointer;
      overflow: hidden;

      .hero-image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.3s ease;
      }

      .hero-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(135deg, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0.3) 100%);
        display: flex;
        align-items: flex-end;
        justify-content: flex-start;

        .hero-content {
          width: 100%;
          color: white;
          padding: var(--spacing-xl);
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: var(--spacing-lg);

          .hero-text {
            flex: 1;
            min-width: 0;

            .hero-title {
              font-size: 1.6rem;
              font-weight: var(--font-weight-bold);
              margin: 0 0 var(--spacing-sm) 0;
              line-height: 1.2;
              text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
            }

            .hero-summary {
              font-size: 0.9rem;
              margin: 0;
              line-height: 1.4;
              opacity: 0.95;
              text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
              display: -webkit-box;
              -webkit-line-clamp: 2;
              line-clamp: 2;
              -webkit-box-orient: vertical;
              overflow: hidden;
            }
          }
        }
      }

      &:hover {
        .hero-image {
          transform: scale(1.05);
        }
      }
    }
  }

  .category-section {
    background: transparent;
    margin-top: 0;
    padding: 0;
    border-bottom: none;
    margin-bottom: 0;
    .container {
      background: transparent;
      padding: 0;
      max-width: 1168px;
      margin: 0 auto;
    }

    .category-nav {
      display: flex;
      align-items: center;
      background: transparent;
      padding: 0;
      min-height: 60px;
      overflow-x: auto;
      white-space: nowrap;

      .nav-item {
        position: relative;
        padding: 0 20px;
        height: 60px;
        line-height: 60px;
        font-size: 16px;
        font-weight: 500;

        color: #121316cc;
        cursor: pointer;
        transition: all 0.3s ease;
        border-bottom: 3px solid transparent;
        flex-shrink: 0;

        &:hover {
          color: #409eff;
        }

        &.active {
          color: #409eff;
          border-bottom-color: #409eff;
          font-weight: 600;
        }

        &.active::after {
          content: "";
          position: absolute;
          bottom: -1px;
          left: 0;
          right: 0;
          height: 3px;
          background: #409eff;
          border-radius: 2px 2px 0 0;
        }
      }

      &::-webkit-scrollbar {
        height: 4px;
      }

      &::-webkit-scrollbar-track {
        background: #f1f1f1;
      }

      &::-webkit-scrollbar-thumb {
        background: #c1c1c1;
        border-radius: 2px;
      }

      &::-webkit-scrollbar-thumb:hover {
        background: #a8a8a8;
      }
    }
  }

  .main-content {
    margin: 0;
    .content-layout {
      display: grid;
      grid-template-columns: 1fr 350px;
      gap: var(--spacing-lg);
      max-width: 1200px;
      margin: 0 auto;
      padding: 0;

      @media (max-width: 1199px) {
        grid-template-columns: 1fr 300px;
      }

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
        gap: 0;
        padding: var(--spacing-sm) var(--spacing-sm) 0;
      }
    }

    .articles-section {
      .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: var(--spacing-base);

        .section-title {
          font-size: var(--font-size-xl);
          font-weight: var(--font-weight-bold);
          color: var(--text-primary);
          margin: 0;
        }
      }

      .articles-grid {
        display: flex;
        flex-direction: column;
        gap: var(--spacing-base);
        margin-bottom: var(--spacing-lg);
        max-width: 100%;
        width: 100%;
      }

      .loading-indicator {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 30px 0;
        color: #909399;
        font-size: 14px;

        .el-icon {
          margin-right: 8px;
          font-size: 16px;
        }
      }

      .no-more {
        text-align: center;
        padding: 30px 0;
        color: #c0c4cc;
        font-size: 14px;
      }
    }
  }
}
</style>
