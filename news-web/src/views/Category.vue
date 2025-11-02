<template>
  <div class="category-page">
    <div class="container">
      <div class="content-layout">
        <!-- 左侧内容 -->
        <main class="main-column">
          <!-- 分类信息 -->
          <section class="category-info" v-if="category">
            <div class="category-header">
              <div class="category-icon">
                <el-icon :size="48">
                  <component :is="getCategoryIcon(category.icon)" />
                </el-icon>
              </div>
              <div class="category-details">
                <h1 class="category-title">{{ category.name }}</h1>
                <p class="category-description">{{ category.description }}</p>
                <div class="category-stats">
                  <span class="stat-item">
                    <el-icon><Document /></el-icon>
                    {{ total }} 篇文章
                  </span>
                  <span class="stat-item">
                    <el-icon><View /></el-icon>
                    {{ totalReadCount }} 次阅读
                  </span>
                </div>
              </div>
            </div>
          </section>

          <!-- 文章列表 -->
          <section class="articles-section">
            <div class="section-header">
              <h2 class="section-title">文章列表</h2>
              <div class="section-actions">
                <el-button-group>
                  <el-button
                    :type="sortBy === 'createTime' ? 'primary' : 'default'"
                    @click="changeSort('createTime')"
                  >
                    最新
                  </el-button>
                  <el-button
                    :type="sortBy === 'readCount' ? 'primary' : 'default'"
                    @click="changeSort('readCount')"
                  >
                    最热
                  </el-button>
                </el-button-group>
              </div>
            </div>

            <div class="articles-grid">
              <ArticleCard
                v-for="article in articles"
                :key="article.id"
                :article="article"
              />
            </div>

            <!-- 加载更多 -->
            <div class="load-more" v-if="hasMore">
              <el-button
                type="primary"
                :loading="loading"
                @click="loadMore"
              >
                {{ loading ? '加载中...' : '加载更多' }}
              </el-button>
            </div>

            <!-- 空状态 -->
            <div v-if="!loading && articles.length === 0" class="empty-state">
              <el-empty description="该分类下暂无文章" />
            </div>
          </section>
        </main>

        <!-- 右侧边栏 -->
        <aside class="sidebar-column">
          <Sidebar />
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { articleAPI, categoryAPI } from '@/api'
import ArticleCard from '@/components/Article/ArticleCard.vue'
import Sidebar from '@/components/Layout/Sidebar.vue'

const route = useRoute()

const category = ref(null)
const articles = ref([])
const loading = ref(false)
const sortBy = ref('createTime')
const currentPage = ref(1)
const pageSize = ref(6)
const total = ref(0)

// 计算属性
const hasMore = computed(() => {
  return articles.value.length < total.value
})

const totalReadCount = computed(() => {
  return articles.value.reduce((sum, article) => sum + article.readCount, 0)
})

// 获取分类信息
const getCategoryInfo = async () => {
  if (!route.params.id) return

  try {
    const data = await categoryAPI.getDetail(route.params.id)
    category.value = data
  } catch (error) {
    console.error('获取分类信息失败:', error)
  }
}

// 获取文章列表
const getArticles = async (page = 1, reset = false) => {
  if (loading.value) return

  loading.value = true
  try {
    const data = await articleAPI.getList({
      page,
      pageSize: pageSize.value,
      categoryId: route.params.id,
      sortBy: sortBy.value
    })

    if (reset) {
      articles.value = data.data
    } else {
      articles.value.push(...data.data)
    }

    total.value = data.total
    currentPage.value = page
  } catch (error) {
    console.error('获取文章失败:', error)
  } finally {
    loading.value = false
  }
}

// 改变排序方式
const changeSort = (newSortBy) => {
  if (sortBy.value === newSortBy) return

  sortBy.value = newSortBy
  currentPage.value = 1
  getArticles(1, true)
}

// 加载更多
const loadMore = () => {
  getArticles(currentPage.value + 1)
}

// 获取分类图标
const getCategoryIcon = (iconName) => {
  const iconMap = {
    'academic-cap': 'School',
    'home': 'House',
    'bell': 'Bell',
    'users': 'User',
    'briefcase': 'Briefcase'
  }
  return iconMap[iconName] || 'Document'
}

onMounted(() => {
  getCategoryInfo()
  getArticles(1, true)
})
</script>

<style lang="scss" scoped>


// 页面根容器
.category-page {
  background-color: $bg-color;
  min-height: 100vh;
  padding: $spacing-md 0;
}

// 内容容器（居中控制）
.container {
  width: 100%;
  max-width: 1200px; // 最大宽度，避免大屏过宽
  margin: 0 auto;
  padding: 0 $spacing-md;
}

// 左右布局容器
.content-layout {
  display: flex;
  gap: $spacing-lg;
  margin-top: $spacing-md;

  // 响应式：小屏垂直排列
  @media (max-width: 768px) {
    flex-direction: column;
    gap: $spacing-xl;
  }
}

// 左侧主内容区
.main-column {
  flex: 1; // 占满剩余宽度（约 70%+）
  max-width: calc(100% - 320px); // 限制主内容区宽度，给侧边栏留空间

  @media (max-width: 768px) {
    max-width: 100%;
  }
}

// 分类信息区
.category-info {
  background-color: #FFF;
  border-radius: $radius;
  box-shadow: $card-shadow;
  padding: $spacing-xl;
  margin-bottom: $spacing-lg;

  .category-header {
    display: flex;
    align-items: center;
    gap: $spacing-lg;

    // 分类图标容器
    .category-icon {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      background-color: $primary-light;
      display: flex;
      align-items: center;
      justify-content: center;

      el-icon {
        color: $primary-color;
      }
    }

    // 分类详情
    .category-details {
      flex: 1;

      .category-title {
        font-size: 24px;
        font-weight: 600;
        color: $text-main;
        margin-bottom: $spacing-sm;
      }

      .category-description {
        font-size: 14px;
        color: $text-secondary;
        line-height: 1.5;
        margin-bottom: $spacing-md;
      }

      // 分类统计
      .category-stats {
        display: flex;
        gap: $spacing-lg;

        .stat-item {
          display: flex;
          align-items: center;
          gap: $spacing-sm;
          font-size: 13px;
          color: $text-placeholder;

          el-icon {
            font-size: 16px;
          }
        }
      }
    }
  }
}

// 文章列表区
.articles-section {
  background-color: #FFF;
  border-radius: $radius;
  box-shadow: $card-shadow;
  padding: $spacing-xl;

  // 列表头部（标题 + 排序按钮）
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: $spacing-lg;
    padding-bottom: $spacing-md;
    border-bottom: 1px solid $border-color;

    .section-title {
      font-size: 18px;
      font-weight: 600;
      color: $text-main;
    }

    // 排序按钮组
    .section-actions {
      el-button-group {
        el-button {
          font-size: 13px;
          padding: 6px 16px;

          &.el-button--primary {
            background-color: $primary-color;
            border-color: $primary-color;

            &:hover {
              background-color: #337ECC; // 主色加深 hover 效果
              border-color: #337ECC;
            }
          }

          &.el-button--default {
            color: $text-secondary;

            &:hover {
              color: $primary-color;
              border-color: $primary-light;
              background-color: $primary-light;
            }
          }
        }
      }
    }
  }

  // 文章卡片网格布局
  .articles-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); // 自动适配列数，最小宽度 280px
    gap: $spacing-lg;
    margin-bottom: $spacing-xl;

    // 响应式：小屏 1 列，中屏 2 列
    @media (max-width: 768px) {
      grid-template-columns: 1fr;
    }

    @media (min-width: 769px) and (max-width: 1024px) {
      grid-template-columns: repeat(2, 1fr);
    }

    // 文章卡片 hover 反馈（若 ArticleCard 无内部阴影，可加此样式）
    >>> .article-card {
      transition: transform 0.2s ease, box-shadow 0.2s ease;

      &:hover {
        transform: translateY(-4px);
        box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.1);
      }
    }
  }

  // 加载更多按钮（居中）
  .load-more {
    display: flex;
    justify-content: center;
    margin-top: $spacing-md;

    el-button {
      min-width: 140px;
      padding: 8px 24px;
      background-color: $primary-color;
      border-color: $primary-color;

      &:hover {
        background-color: #337ECC;
        border-color: #337ECC;
      }

      &.is-loading {
        background-color: $primary-color;
        border-color: $primary-color;
      }
    }
  }

  // 空状态（居中）
  .empty-state {
    padding: $spacing-xl 0;
    display: flex;
    justify-content: center;

    .el-empty {
      --el-empty-description-color: $text-placeholder;
      --el-empty-image-size: 180px; // 调整空状态图标大小
    }
  }
}

// 右侧侧边栏
.sidebar-column {
  width: 300px; // 固定宽度
  flex-shrink: 0; // 不收缩

  @media (max-width: 768px) {
    width: 100%;
  }

  // 侧边栏组件外层样式（与主内容区风格统一）
  >>> .sidebar {
    background-color: #FFF;
    border-radius: $radius;
    box-shadow: $card-shadow;
    padding: $spacing-xl;
    height: fit-content; // 自适应内容高度
  }
}
</style>
