<template>
  <div class="search-page">
    <div class="container">
      <div class="content-layout">
        <!-- 左侧内容 -->
        <main class="main-column">
          <!-- 搜索框 -->
          <section class="search-section">
            <div class="search-header">
              <h1 class="page-title">新闻搜索</h1>
              <!-- 调整搜索结果文案，与示例一致 -->
              <p class="search-info" v-if="searchKeyword">
                搜索 {{ searchKeyword }} 约 {{ total }} 个结果
              </p>
            </div>

            <div class="search-form">
              <el-form @submit.prevent="handleSearch">
                <el-form-item>
                  <el-input
                    v-model="searchForm.keyword"
                    placeholder="请输入搜索关键词..."
                    size="large"
                    @keyup.enter="handleSearch"
                  >
                    <template #append>
                      <el-button type="primary" @click="handleSearch" :loading="loading">
                        <el-icon><Search /></el-icon>
                        搜索
                      </el-button>
                    </template>
                  </el-input>
                </el-form-item>
              </el-form>
            </div>
          </section>

          <!-- 移动端分类筛选（显示在搜索框下方） -->
          <section class="mobile-category-section">
            <div class="category-list">
              <div
                v-for="category in categories"
                :key="category.id"
                class="category-item"
                :class="{ active: selectedCategory === category.id }"
                @click="selectCategory(category.id)"
              >
                {{ category.name }}
              </div>
            </div>
          </section>

          <!-- 搜索筛选 -->
          <section class="filter-section" v-if="searchKeyword">
            <div class="filter-tabs">
              <el-tabs v-model="activeTab" @tab-change="handleTabChange">
                <el-tab-pane label="文章" name="article">
                  <div class="tab-content">
                    <!-- 排序方式改为下拉菜单 -->
                    <div class="filter-options">
                      <el-dropdown @command="changeSort">
                        <span class="el-dropdown-link">
                          排序方式
                          <el-icon class="el-icon--right"><ArrowDown /></el-icon>
                        </span>
                        <template #dropdown>
                          <el-dropdown-menu>
                            <el-dropdown-item command="readCount">Star数</el-dropdown-item>
                            <el-dropdown-item command="createTime">更新时间</el-dropdown-item>
                            <el-dropdown-item command="match">最佳匹配</el-dropdown-item>
                          </el-dropdown-menu>
                        </template>
                      </el-dropdown>
                    </div>

                    <div class="search-results">
                      <div
                        v-for="article in articles"
                        :key="article.id"
                        class="article-card"
                        @click="goToArticle(article.id)"
                      >
                        <div class="article-content">
                          <div class="article-text">
                            <h3 class="article-title">{{ article.title }}</h3>
                            <p class="article-summary">{{ article.summary }}</p>
                            <div class="article-meta">
                              <span class="article-time">
                                <el-icon><Clock /></el-icon>
                                {{ formatDate(article.createTime) }}
                              </span>
                              <span class="article-views">
                                <el-icon><View /></el-icon>
                                {{ article.quantity || 0 }} 阅读
                              </span>
                              <span class="article-favorites">
                                <el-icon><Star /></el-icon>
                                {{ article.favorite || 0 }} 收藏
                              </span>
                              <span class="article-shares">
                                <el-icon><Share /></el-icon>
                                {{ article.share || 0 }} 分享
                              </span>
                            </div>
                          </div>
                          <div class="article-image" v-if="article.cover">
                            <img :src="article.cover" :alt="article.title" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <!-- 分页 -->
                    <div class="pagination-wrapper" v-if="total > 0">
                      <el-pagination
                        v-model:current-page="currentPage"
                        v-model:page-size="pageSize"
                        :page-sizes="[10, 20, 50, 100]"
                        :total="total"
                        layout="total, sizes, prev, pager, next, jumper"
                        @size-change="handleSizeChange"
                        @current-change="handleCurrentChange"
                        :disabled="loading"
                      />
                    </div>

                    <!-- 空状态 -->
                    <div v-if="!loading && articles.length === 0" class="empty-state">
                      <el-empty description="没有找到相关文章" />
                    </div>
                  </div>
                </el-tab-pane>
              </el-tabs>
            </div>
          </section>
        </main>

        <!-- 右侧边栏 -->
        <aside class="sidebar-column">
          <!-- 分类筛选 -->
          <div class="sidebar-section">
            <h3 class="sidebar-title">分类筛选</h3>
            <div class="category-list">
              <div
                v-for="category in categories"
                :key="category.id"
                class="category-item"
                :class="{ active: selectedCategory === category.id }"
                @click="selectCategory(category.id)"
              >
                {{ category.name }}
              </div>
            </div>
          </div>

          <!-- 标签筛选 -->
          <div class="sidebar-section">
            <h3 class="sidebar-title">标签筛选</h3>
            <div class="tag-list">
              <el-tag
                v-for="tag in tags"
                :key="tag.id"
                :class="{ active: selectedTags.includes(tag.id) }"
                @click="toggleTag(tag.id)"
                class="tag-item"
              >
                {{ tag.name }}
              </el-tag>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, reactive, onMounted, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
// 引入下拉箭头图标
import { Search, Clock, View, Star, Share, ArrowDown } from "@element-plus/icons-vue";
import {
  searchArticleListApi,
  getArticleListApi,
  getCategoryAllApi,
  getArticleTagApi,
} from "@/api/article/index.js";

const route = useRoute();
const router = useRouter();

// 响应式数据
const searchForm = ref({
  keyword: "",
});

const searchKeyword = ref("");
const articles = ref([]);
const categories = ref([]);
const tags = ref([]);
const loading = ref(false);
const activeTab = ref("article");
const sortBy = ref("createTime"); // 默认排序：更新时间
const selectedCategory = ref("all");
const selectedTags = ref([]);
const currentPage = ref(1);
const pageSize = ref(6);
const total = ref(0);

// 获取分类列表
const getCategories = async () => {
  try {
    const response = await getCategoryAllApi();
    if (response.code === 200) {
      categories.value = response.data || [];
    }
  } catch (error) {
    console.error("获取分类失败:", error);
  }
};

// 获取标签列表
const getTags = async () => {
  try {
    const response = await getArticleTagApi();
    if (response.code === 200) {
      tags.value = response.data || [];
    }
  } catch (error) {
    console.error("获取标签失败:", error);
  }
};

// 搜索文章
const searchArticles = async (page = 1, reset = false) => {
  if (loading.value) return;

  loading.value = true;
  try {
    const params = {
      pageNum: page,
      pageSize: pageSize.value,
      keyword: searchKeyword.value,
      sortBy: sortBy.value,
    };

    // 添加分类筛选
    if (selectedCategory.value !== "all") {
      params.categoryId = selectedCategory.value;
    }

    // 添加标签筛选
    if (selectedTags.value.length > 0) {
      params.tagIds = selectedTags.value.join(",");
    }

    const response = await searchArticleListApi(params);
    if (response.code === 200) {
      const data = response.data;
      articles.value = data.records || data.data || [];
      total.value = data.total || 0;
      currentPage.value = page;
    }
  } catch (error) {
    console.error("搜索文章失败:", error);
    ElMessage.error("搜索失败，请重试");
  } finally {
    loading.value = false;
  }
};

// 执行搜索
const handleSearch = () => {
  if (!searchForm.value.keyword.trim()) return;

  searchKeyword.value = searchForm.value.keyword.trim();
  currentPage.value = 1;
  selectedCategory.value = "all";
  selectedTags.value = [];

  // 更新URL
  router.push({
    path: "/search",
    query: { search: searchKeyword.value },
  });

  // 执行搜索
  searchArticles(1, true);
};

// 切换标签页
const handleTabChange = (tab) => {
  // 目前只有文章标签页
};

// 改变排序方式（接收下拉菜单的command参数）
const changeSort = (newSortBy) => {
  if (sortBy.value === newSortBy) return;

  sortBy.value = newSortBy;
  currentPage.value = 1;
  searchArticles(1, true);
};

// 选择分类
const selectCategory = (categoryId) => {
  // 如果点击的是当前已选中的分类，则重置为 'all'
  if (selectedCategory.value === categoryId) {
    selectedCategory.value = "all";
  } else {
    // 否则选中该分类
    selectedCategory.value = categoryId;
  }
  currentPage.value = 1;
  searchArticles(1, true);
};

// 切换标签
const toggleTag = (tagId) => {
  const index = selectedTags.value.indexOf(tagId);
  if (index > -1) {
    selectedTags.value.splice(index, 1);
  } else {
    selectedTags.value.push(tagId);
  }
  currentPage.value = 1;
  searchArticles(1, true);
};

// 分页大小改变
const handleSizeChange = (val) => {
  pageSize.value = val;
  currentPage.value = 1;
  searchArticles(1, true);
};

// 当前页改变
const handleCurrentChange = (val) => {
  currentPage.value = val;
  searchArticles(val);
};

// 跳转到文章详情
const goToArticle = (articleId) => {
  if (articleId) {
    router.push(`/article/${articleId}`);
  }
};

// 格式化日期
const formatDate = (date) => {
  if (!date) return "";
  const d = new Date(date);
  const now = new Date();
  const diff = now - d;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (days === 0) {
    return "今天";
  } else if (days === 1) {
    return "昨天";
  } else if (days < 7) {
    return `${days}天前`;
  } else {
    return d.toLocaleDateString();
  }
};

// 监听路由变化
watch(
  () => route.query.search,
  (newQuery) => {
    if (newQuery) {
      searchForm.value.keyword = newQuery;
      searchKeyword.value = newQuery;
      searchArticles(1, true);
    }
  },
  { immediate: true }
);

onMounted(() => {
  getCategories();
  getTags();

  // 如果有搜索参数，执行搜索
  if (route.query.search) {
    searchForm.value.keyword = route.query.search;
    searchKeyword.value = route.query.search;
    searchArticles(1, true);
  }
});
</script>
<style scoped lang="scss">
.search-page {
  min-height: 100vh;
  background: #f5f5f5;

  .container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
  }

  .content-layout {
    display: grid;
    grid-template-columns: 1fr 300px;
    gap: 20px;

    @media (max-width: 1199px) {
      grid-template-columns: 1fr 250px;
      gap: 16px;
    }

    @media (max-width: 991px) {
      grid-template-columns: 1fr;
      gap: 16px;
    }
  }

  .search-section {
    background: white;
    border-radius: 12px;
    padding: 30px;
    margin-bottom: 20px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

    .search-header {
      margin-bottom: 20px;

      .page-title {
        font-size: 28px;
        font-weight: 600;
        color: #333;
        margin: 0 0 8px 0;
      }

      .search-info {
        color: #666;
        margin: 0;
        font-size: 14px;
      }
    }

    .search-form {
      .el-form-item {
        margin-bottom: 0;
      }
    }
  }

  // 桌面端隐藏移动端分类筛选
  .mobile-category-section {
    display: none;
  }

  .filter-section {
    background: white;
    border-radius: 12px;
    padding: 30px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

    .filter-tabs {
      .tab-content {
        margin-top: 20px;

        .filter-options {
          margin-bottom: 20px;
          /* 下拉组件样式微调 */
          .el-dropdown-link {
            cursor: pointer;
            color: #666;
            font-size: 14px;
          }
        }

        .search-results {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 20px;

          .article-card {
            padding: 20px;
            border: 1px solid #e8e8e8;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s ease;
            background: white;

            &:hover {
              border-color: #1890ff;
              box-shadow: 0 4px 12px rgba(24, 144, 255, 0.15);
              transform: translateY(-2px);
            }

            .article-content {
              display: flex;
              gap: 16px;
              align-items: flex-start;

              .article-text {
                flex: 1;
                min-width: 0;

                .article-title {
                  font-size: 18px;
                  font-weight: 600;
                  color: #333;
                  margin: 0 0 12px 0;
                  line-height: 1.4;
                  display: -webkit-box;
                  -webkit-line-clamp: 2;
                  line-clamp: 2;
                  -webkit-box-orient: vertical;
                  overflow: hidden;
                }

                .article-summary {
                  font-size: 14px;
                  color: #666;
                  margin: 0 0 12px 0;
                  line-height: 1.6;
                  display: -webkit-box;
                  -webkit-line-clamp: 3;
                  line-clamp: 3;
                  -webkit-box-orient: vertical;
                  overflow: hidden;
                }

                .article-meta {
                  display: flex;
                  align-items: center;
                  gap: 16px;
                  font-size: 12px;
                  color: #999;
                  flex-wrap: wrap;

                  span {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                  }
                }
              }

              .article-image {
                flex-shrink: 0;
                width: 120px;
                height: 80px;
                border-radius: 6px;
                overflow: hidden;

                img {
                  width: 100%;
                  height: 100%;
                  object-fit: cover;
                }
              }
            }
          }
        }

        .pagination-wrapper {
          display: flex;
          justify-content: center;
          padding: 20px 0;
          margin-top: 20px;
        }

        .empty-state {
          padding: 40px 0;
        }
      }
    }
  }

  .hot-search {
    background: white;
    border-radius: 12px;
    padding: 30px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

    .section-title {
      font-size: 20px;
      font-weight: 600;
      color: #333;
      margin: 0 0 20px 0;
    }

    .hot-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;

      .hot-tag {
        cursor: pointer;
        transition: all 0.3s ease;

        &:hover {
          background-color: #1890ff;
          color: white;
        }
      }
    }
  }

  .sidebar-column {
    display: flex;
    flex-direction: column;
    gap: 20px;

    .sidebar-section {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

      .sidebar-title {
        font-size: 16px;
        font-weight: 600;
        color: #333;
        margin: 0 0 16px 0;
        padding-bottom: 8px;
        border-bottom: 2px solid #f0f0f0;
      }

      .category-list {
        .category-item {
          padding: 8px 12px;
          margin-bottom: 4px;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 14px;
          color: #666;

          &:hover {
            background: #f5f5f5;
            color: #1890ff;
          }

          &.active {
            background: #1890ff;
            color: white;
          }
        }
      }

      .tag-list {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;

        .tag-item {
          cursor: pointer;
          transition: all 0.3s ease;

          &:hover {
            background-color: #1890ff;
            color: white;
          }

          &.active {
            background-color: #1890ff;
            color: white;
          }
        }
      }
    }
  }
}

// 响应式调整 - 移动端适配
@media (max-width: 768px) {
  .search-page {
    .container {
      padding: 10px;
    }

    .content-layout {
      grid-template-columns: 1fr;
      gap: 12px;

      // 侧边栏移到主内容之前
      .sidebar-column {
        order: -1;
      }
    }

    // 搜索区域移动端优化
    .search-section {
      padding: 16px;
      margin-bottom: 12px;
      border-radius: 8px;

      .search-header {
        margin-bottom: 16px;

        .page-title {
          font-size: 20px;
          margin-bottom: 6px;
        }

        .search-info {
          font-size: 13px;
        }
      }

      .search-form {
        :deep(.el-input) {
          .el-input__wrapper {
            padding: 8px 12px;
          }
        }

        :deep(.el-button) {
          padding: 8px 16px;
          font-size: 14px;

          .el-icon {
            font-size: 16px;
          }
        }
      }
    }

    // 筛选区域移动端优化
    .filter-section {
      padding: 16px;
      border-radius: 8px;

      .filter-tabs {
        :deep(.el-tabs__header) {
          margin: 0 0 16px 0;
        }

        :deep(.el-tabs__item) {
          font-size: 14px;
          padding: 0 12px;
        }

        .tab-content {
          margin-top: 16px;

          .filter-options {
            margin-bottom: 16px;

            .el-dropdown-link {
              font-size: 13px;
              padding: 8px 12px;
              display: inline-block;
              background: #f5f5f5;
              border-radius: 6px;
            }
          }

          .search-results {
            gap: 12px;
            margin-bottom: 16px;

            .article-card {
              padding: 12px;
              border-radius: 6px;

              .article-content {
                flex-direction: column;
                gap: 12px;

                .article-text {
                  width: 100%;

                  .article-title {
                    font-size: 16px;
                    margin-bottom: 8px;
                    line-height: 1.4;
                    -webkit-line-clamp: 2;
                    line-clamp: 2;
                  }

                  .article-summary {
                    font-size: 13px;
                    margin-bottom: 8px;
                    line-height: 1.5;
                    -webkit-line-clamp: 2;
                    line-clamp: 2;
                  }

                  .article-meta {
                    gap: 12px;
                    font-size: 11px;
                    flex-wrap: wrap;

                    span {
                      gap: 3px;
                      white-space: nowrap;
                    }
                  }
                }

                .article-image {
                  width: 100%;
                  height: 160px;
                  order: -1; // 图片移到顶部
                }
              }
            }
          }

          .pagination-wrapper {
            padding: 16px 0;
            margin-top: 16px;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;

            :deep(.el-pagination) {
              justify-content: center;
              flex-wrap: wrap;

              .el-pagination__total,
              .el-pagination__sizes,
              .el-pagination__jump {
                margin: 8px 0;
                font-size: 12px;
              }

              .el-pager li {
                min-width: 32px;
                height: 32px;
                line-height: 32px;
                font-size: 12px;
              }

              .btn-prev,
              .btn-next {
                min-width: 32px;
                height: 32px;
                line-height: 32px;
              }
            }
          }

          .empty-state {
            padding: 30px 0;
          }
        }
      }
    }

    // 移动端分类筛选（显示在搜索框下方）
    .mobile-category-section {
      display: block;
      padding: 12px 0;
      margin-top: 12px;
      background: white;
      border-radius: 8px;

      .category-list {
        display: flex;
        flex-wrap: nowrap;
        gap: 8px;
        overflow-x: auto;
        overflow-y: hidden;
        padding: 0 16px;
        scrollbar-width: none; /* Firefox */
        -ms-overflow-style: none; /* IE and Edge */

        /* 隐藏滚动条但保持滚动功能 */
        &::-webkit-scrollbar {
          display: none; /* Chrome, Safari, Opera */
        }

        /* 平滑滚动 */
        scroll-behavior: smooth;
        -webkit-overflow-scrolling: touch; /* iOS平滑滚动 */

        .category-item {
          padding: 6px 12px;
          font-size: 13px;
          margin-bottom: 0;
          white-space: nowrap;
          flex-shrink: 0;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.3s ease;
          background: #f5f5f5;
          color: #666;

          &:hover {
            background: #e6f7ff;
            color: #1890ff;
          }

          &.active {
            background: #1890ff;
            color: white;
          }
        }
      }
    }

    // 侧边栏移动端隐藏
    .sidebar-column {
      display: none;
    }
  }
}

// 超小屏幕适配（≤480px）
@media (max-width: 480px) {
  .search-page {
    .container {
      padding: 8px;
    }

    .search-section {
      padding: 12px;

      .search-header {
        .page-title {
          font-size: 18px;
        }

        .search-info {
          font-size: 12px;
        }
      }

      .search-form {
        :deep(.el-input) {
          .el-input__wrapper {
            padding: 6px 10px;
          }
        }

        :deep(.el-button) {
          padding: 6px 12px;
          font-size: 12px;

          span {
            margin-left: 4px;
          }
        }
      }
    }

    .filter-section {
      padding: 12px;

      .filter-tabs {
        .tab-content {
          .search-results {
            .article-card {
              padding: 10px;

              .article-content {
                .article-text {
                  .article-title {
                    font-size: 15px;
                  }

                  .article-summary {
                    font-size: 12px;
                  }

                  .article-meta {
                    gap: 8px;
                    font-size: 10px;
                  }
                }

                .article-image {
                  height: 140px;
                }
              }
            }
          }
        }
      }
    }

    .sidebar-column {
      .sidebar-section {
        padding: 10px;

        .sidebar-title {
          font-size: 14px;
        }

        .category-list {
          gap: 6px;

          .category-item {
            padding: 5px 10px;
            font-size: 12px;
          }
        }

        // 标签筛选：移动端隐藏（第二个 sidebar-section）
        &:nth-child(2) {
          display: none;
        }
      }
    }
  }
}
</style>
