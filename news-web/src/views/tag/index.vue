<template>
  <div class="tag-article-page">
    <div class="container">
      <!-- 页面标题 -->


      <!-- 标签云区域 -->
      <section class="tags-section">
        <div class="section-header">
          <h2 class="section-title">标签云</h2>
          <span class="tag-total">共 {{ tags.length }} 个标签</span>
        </div>

        <div class="tags-cloud" v-loading="tagsLoading">
          <div
            v-for="tag in tags"
            :key="tag.id"
            class="tag-item"
            :class="{ active: selectedTagId === tag.id }"
            @click="handleTagClick(tag.id)"
            :style="{
              '--tag-color': `hsl(${(tag.name.length * 40) % 360}, 70%, 60%)`,
              '--animation-delay': `${Math.random() * 0.5}s`
            }"
          >
            <!-- Element Plus 标签图标 -->
            <i class="fas fa-tag"/>
            <span class="tag-name">{{ tag.name }}</span>
            <span class="tag-count">{{ tag.articleNum }}</span>
          </div>
        </div>
      </section>

      <!-- 文章列表区域 -->
      <section class="articles-section" v-if="selectedTagId">
        <div class="section-header">
          <h2 class="section-title">
            {{ selectedTagName }} 相关文章
            <span class="article-count">({{ total }} 篇)</span>
          </h2>
        </div>

        <div class="articles-grid" v-loading="articlesLoading">
          <ArticleCard
            v-for="article in articles"
            :key="article.id"
            :article="article"
          />
        </div>

        <!-- 分页组件 -->
        <div class="pagination-wrapper" v-if="total > 0">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[6, 12, 18, 24]"
            :total="total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            class="pagination"
          />
        </div>

        <!-- 空状态 -->
        <div v-if="!articlesLoading && articles.length === 0" class="empty-state">
          <el-empty description="该标签下暂无文章">
            <el-button type="primary" @click="goToHome">返回首页</el-button>
          </el-empty>
        </div>
      </section>

      <!-- 未选择标签时的提示 -->
      <section v-else class="no-selection">
        <div class="no-selection-content">
          <el-icon class="no-selection-icon"><Collection /></el-icon>
          <h3>选择一个标签</h3>
          <p>点击上方标签查看相关文章</p>
        </div>
      </section>
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Collection } from '@element-plus/icons-vue'
import ArticleCard from '@/components/Article/ArticleCard.vue'   // 文章卡片组件
import { getArticleTagApi, getArticleListWithTagApi } from '@/api/article/index.js' // 接口

// 定义组件名称，用于 KeepAlive 缓存
defineOptions({
  name: 'TagList'
})

const router = useRouter()
const route = useRoute()

// 响应式数据
const tags = ref([])           // 标签列表
const articles = ref([])       // 文章列表
const tagsLoading = ref(false) // 标签加载状态
const articlesLoading = ref(false) // 文章加载状态
const selectedTagId = ref(null) // 选中的标签ID
const selectedTagName = ref('') // 选中的标签名称
const currentPage = ref(1)     // 当前页码
const pageSize = ref(6)        // 每页条数
const total = ref(0)           // 文章总数

// 计算属性：获取选中的标签
const selectedTag = computed(() => {
  return tags.value.find(tag => tag.id === selectedTagId.value)
})

// 获取标签列表
const fetchTags = async () => {
  try {
    tagsLoading.value = true
    const response = await getArticleTagApi()
    if (response.code === 200) {
      tags.value = response.data || []
    }
  } catch (error) {
    console.error('获取标签列表失败:', error)
    ElMessage.error('获取标签列表失败') // 需确保项目引入Element Plus的Message
  } finally {
    tagsLoading.value = false
  }
}

// 获取文章列表
const fetchArticles = async () => {
  if (!selectedTagId.value) return

  try {
    articlesLoading.value = true
    const params = {
      tagId: selectedTagId.value,
      pageNum: currentPage.value,
      pageSize: pageSize.value
    }

    const response = await getArticleListWithTagApi(params)
    if (response.code === 200) {
      articles.value = response.data.records || []
      total.value = response.data.total || 0
    }
  } catch (error) {
    console.error('获取文章列表失败:', error)
    ElMessage.error('获取文章列表失败')
  } finally {
    articlesLoading.value = false
  }
}

// 处理标签点击
const handleTagClick = (tagId) => {
  selectedTagId.value = tagId
  const tag = tags.value.find(t => t.id === tagId)
  selectedTagName.value = tag ? tag.name : ''
  currentPage.value = 1 // 重置页码
  fetchArticles()
}

// 处理分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  fetchArticles()
}

// 处理页码变化
const handleCurrentChange = (page) => {
  currentPage.value = page
  fetchArticles()
}

// 返回首页
const goToHome = () => {
  router.push('/')
}

// 组件挂载时获取标签
onMounted(async () => {
  await fetchTags()

  // 检查URL参数中是否有tagId，如果有则自动选择该标签
  const tagId = route.query.tagId
  if (tagId) {
    // 等待标签加载完成后，查找对应的标签
    const tag = tags.value.find(t => t.id == tagId || t.name === tagId)
    if (tag) {
      handleTagClick(tag.id)
    }
  }
})
</script>
<style lang="scss" scoped>
/* 全局样式重置与基础设置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: "system-ui", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background-color: #f5f7fa;
  color: #333;
  line-height: 1.6;
}

/* 页面容器样式 */
.tag-article-page {
  padding: 40px 0;
  min-height: calc(100vh - 120px); /* 适配页面最小高度，避免内容过短时底部留白异常 */
}

.tag-article-page .container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

/* 页面标题区域样式 */
.page-header {
  text-align: center;
  margin-bottom: 60px;
}

.page-header .page-title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 12px;
}

.page-header .page-subtitle {
  font-size: 1.1rem;
  color: #7f8c8d;
  font-weight: 400;
}

/* 标签云区域样式 */
.tags-section {
  background-color: #fff;
  border-radius: 12px;
  padding: 30px;
  margin-bottom: 40px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

/* 标签区域头部 */
.tags-section .section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.tags-section .section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #2c3e50;
}

.tags-section .tag-total {
  font-size: 0.95rem;
  color: #7f8c8d;
}

/* 标签云容器 */
.tags-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  min-height: 120px; /* 加载状态下避免布局跳动 */
  padding: 10px 0;
}

/* 单个标签样式 */
.tag-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background-color: #f8f9fa;
  border: 1px solid transparent;
  border-radius: 20px;
  font-size: 0.95rem;
  color: var(--tag-color);
  cursor: pointer;
  transition: all 0.3s ease;
  animation: tagFadeIn 0.5s ease forwards;
  opacity: 0;
  transform: translateY(10px);
}

/* 标签渐入动画 */
@keyframes tagFadeIn {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.tag-item i.fas.fa-tag {
  font-size: 0.85rem;
}

.tag-item .tag-count {
  display: inline-block;
  padding: 2px 8px;
  background-color: rgba(0, 0, 0, 0.05);
  border-radius: 12px;
  font-size: 0.8rem;
  color: #666;
}

/* 标签 hover 状态 */
.tag-item:hover {
  background-color: rgba(0, 0, 0, 0.03);
  border-color: var(--tag-color);
  transform: translateY(-2px);
}

/* 标签选中状态 */
.tag-item.active {
  background-color: var(--tag-color);
  color: #fff;
}

.tag-item.active .tag-count {
  background-color: rgba(255, 255, 255, 0.2);
  color: #fff;
}

/* 文章列表区域样式 */
.articles-section {
  background-color: #fff;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

/* 文章区域头部 */
.articles-section .section-header {
  margin-bottom: 28px;
}

.articles-section .section-title {
  font-size: 1.4rem;
  font-weight: 600;
  color: #2c3e50;
}

.articles-section .article-count {
  font-size: 0.95rem;
  color: #7f8c8d;
  font-weight: 400;
  margin-left: 8px;
}

/* 文章卡片网格布局 */
.articles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(450px, 1fr));
  gap: 24px;
  min-height: 300px; /* 加载状态下避免布局跳动 */
  margin-bottom: 32px;
}

/* 分页组件样式 */
.pagination-wrapper {
  display: flex;
  justify-content: center;
  padding-top: 16px;
}

.el-pagination .el-pager li {
  margin: 0 4px;
}

.el-pagination .el-pager li.active {
  background-color: #3498db;
  color: #fff;
}

/* 空状态样式 */
.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-state .el-empty {
  --el-empty-padding: 0;
}

.empty-state .el-button {
  margin-top: 24px;
  background-color: #3498db;
  border-color: #3498db;
}

.empty-state .el-button:hover {
  background-color: #2980b9;
  border-color: #2980b9;
}

/* 未选择标签提示样式 */
.no-selection {
  background-color: #fff;
  border-radius: 12px;
  padding: 80px 20px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  min-height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.no-selection .no-selection-content {
  max-width: 400px;
}

.no-selection .no-selection-icon {
  font-size: 4rem;
  color: #bdc3c7;
  margin-bottom: 24px;
}

.no-selection h3 {
  font-size: 1.4rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 12px;
}

.no-selection p {
  font-size: 1rem;
  color: #7f8c8d;
}

/* 响应式适配 */
@media (max-width: 1200px) {
  .articles-grid {
    grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
    gap: 20px;
  }
}

@media (max-width: 768px) {
  .tag-article-page {
    padding: 20px 0;
  }

  .page-header .page-title {
    font-size: 2rem;
  }

  .page-header {
    margin-bottom: 40px;
  }

  .tags-section,
  .articles-section,
  .no-selection {
    padding: 20px;
  }

  .tags-cloud {
    gap: 12px;
  }

  .tag-item {
    padding: 6px 12px;
    font-size: 0.9rem;
  }

  .articles-grid {
    grid-template-columns: 1fr; /* 移动端单列布局 */
    gap: 16px;
  }

  .no-selection {
    padding: 60px 20px;
  }

  .no-selection .no-selection-icon {
    font-size: 3rem;
  }
}

@media (max-width: 480px) {
  .page-header .page-title {
    font-size: 1.8rem;
  }

  .tags-section .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .el-pagination {
    --el-pagination-font-size: 0.85rem;
  }

  .el-pagination .el-pager li {
    width: 28px;
    height: 28px;
    line-height: 28px;
  }
}
</style>
