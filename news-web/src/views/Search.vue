<!--<template>-->
<!--  <div class="search-page">-->
<!--    <div class="container">-->
<!--      <div class="content-layout">-->
<!--        &lt;!&ndash; 左侧内容 &ndash;&gt;-->
<!--        <main class="main-column">-->
<!--          &lt;!&ndash; 搜索框 &ndash;&gt;-->
<!--          <section class="search-section">-->
<!--            <div class="search-header">-->
<!--              <h1 class="page-title">搜索结果</h1>-->
<!--              <p class="search-info" v-if="keyword">-->
<!--                搜索关键词: "{{ keyword }}" 共找到 {{ total }} 个结果-->
<!--              </p>-->
<!--            </div>-->

<!--            <div class="search-form">-->
<!--              <el-form @submit.prevent="handleSearch">-->
<!--                <el-form-item>-->
<!--                  <el-input-->
<!--                    v-model="searchForm.keyword"-->
<!--                    placeholder="请输入搜索关键词..."-->
<!--                    size="large"-->
<!--                    @keyup.enter="handleSearch"-->
<!--                  >-->
<!--                    <template #append>-->
<!--                      <el-button-->
<!--                        type="primary"-->
<!--                        @click="handleSearch"-->
<!--                        :loading="loading"-->
<!--                      >-->
<!--                        <el-icon><Search /></el-icon>-->
<!--                        搜索-->
<!--                      </el-button>-->
<!--                    </template>-->
<!--                  </el-input>-->
<!--                </el-form-item>-->
<!--              </el-form>-->
<!--            </div>-->
<!--          </section>-->

<!--          &lt;!&ndash; 搜索筛选 &ndash;&gt;-->
<!--          <section class="filter-section" v-if="keyword">-->
<!--            <div class="filter-tabs">-->
<!--              <el-tabs v-model="activeTab" @tab-change="handleTabChange">-->
<!--                <el-tab-pane label="文章" name="article">-->
<!--                  <div class="tab-content">-->
<!--                    <div class="filter-options">-->
<!--                      <el-button-group>-->
<!--                        <el-button-->
<!--                          :type="sortBy === 'createTime' ? 'primary' : 'default'"-->
<!--                          @click="changeSort('createTime')"-->
<!--                        >-->
<!--                          最新-->
<!--                        </el-button>-->
<!--                        <el-button-->
<!--                          :type="sortBy === 'readCount' ? 'primary' : 'default'"-->
<!--                          @click="changeSort('readCount')"-->
<!--                        >-->
<!--                          最热-->
<!--                        </el-button>-->
<!--                        <el-button-->
<!--                          :type="sortBy === 'relevance' ? 'primary' : 'default'"-->
<!--                          @click="changeSort('relevance')"-->
<!--                        >-->
<!--                          相关度-->
<!--                        </el-button>-->
<!--                      </el-button-group>-->
<!--                    </div>-->

<!--                    <div class="search-results">-->
<!--                      <ArticleCard-->
<!--                        v-for="article in articles"-->
<!--                        :key="article.id"-->
<!--                        :article="article"-->
<!--                      />-->
<!--                    </div>-->

<!--                    &lt;!&ndash; 加载更多 &ndash;&gt;-->
<!--                    <div class="load-more" v-if="hasMore">-->
<!--                      <el-button-->
<!--                        type="primary"-->
<!--                        :loading="loading"-->
<!--                        @click="loadMore"-->
<!--                      >-->
<!--                        {{ loading ? '加载中...' : '加载更多' }}-->
<!--                      </el-button>-->
<!--                    </div>-->

<!--                    &lt;!&ndash; 空状态 &ndash;&gt;-->
<!--                    <div v-if="!loading && articles.length === 0" class="empty-state">-->
<!--                      <el-empty description="没有找到相关文章" />-->
<!--                    </div>-->
<!--                  </div>-->
<!--                </el-tab-pane>-->

<!--                <el-tab-pane label="文件" name="file">-->
<!--                  <div class="tab-content">-->
<!--                    <div class="filter-options">-->
<!--                      <el-button-group>-->
<!--                        <el-button-->
<!--                          :type="fileSortBy === 'uploadTime' ? 'primary' : 'default'"-->
<!--                          @click="changeFileSort('uploadTime')"-->
<!--                        >-->
<!--                          最新-->
<!--                        </el-button>-->
<!--                        <el-button-->
<!--                          :type="fileSortBy === 'downloadCount' ? 'primary' : 'default'"-->
<!--                          @click="changeFileSort('downloadCount')"-->
<!--                        >-->
<!--                          最热-->
<!--                        </el-button>-->
<!--                      </el-button-group>-->
<!--                    </div>-->

<!--                    <div class="file-results">-->
<!--                      <FileCard-->
<!--                        v-for="file in files"-->
<!--                        :key="file.id"-->
<!--                        :file="file"-->
<!--                      />-->
<!--                    </div>-->

<!--                    &lt;!&ndash; 空状态 &ndash;&gt;-->
<!--                    <div v-if="!loading && files.length === 0" class="empty-state">-->
<!--                      <el-empty description="没有找到相关文件" />-->
<!--                    </div>-->
<!--                  </div>-->
<!--                </el-tab-pane>-->
<!--              </el-tabs>-->
<!--            </div>-->
<!--          </section>-->

<!--          &lt;!&ndash; 热搜推荐 &ndash;&gt;-->
<!--          <section class="hot-search" v-if="!keyword">-->
<!--            <h2 class="section-title">热门搜索</h2>-->
<!--            <div class="hot-tags">-->
<!--              <el-tag-->
<!--                v-for="tag in hotSearch"-->
<!--                :key="tag"-->
<!--                @click="searchByTag(tag)"-->
<!--                class="hot-tag"-->
<!--              >-->
<!--                {{ tag }}-->
<!--              </el-tag>-->
<!--            </div>-->
<!--          </section>-->
<!--        </main>-->

<!--        &lt;!&ndash; 右侧边栏 &ndash;&gt;-->
<!--        <aside class="sidebar-column">-->
<!--          <Layout />-->
<!--        </aside>-->
<!--      </div>-->
<!--    </div>-->
<!--  </div>-->
<!--</template>-->

<!--<script setup>-->
<!--import { ref, onMounted, computed, watch } from 'vue'-->
<!--import { useRoute, useRouter } from 'vue-router'-->
<!--import { articleAPI, fileAPI, searchAPI } from '@/api'-->
<!--import ArticleCard from '@/components/ArticleCard.vue'-->
<!--import FileCard from '@/components/FileCard.vue'-->
<!--import Layout from '@/components/Layout.vue'-->

<!--const route = useRoute()-->
<!--const router = useRouter()-->

<!--const searchForm = ref({-->
<!--  keyword: ''-->
<!--})-->

<!--const keyword = ref('')-->
<!--const articles = ref([])-->
<!--const files = ref([])-->
<!--const hotSearch = ref([])-->
<!--const loading = ref(false)-->
<!--const activeTab = ref('article')-->
<!--const sortBy = ref('relevance')-->
<!--const fileSortBy = ref('uploadTime')-->
<!--const currentPage = ref(1)-->
<!--const pageSize = ref(6)-->
<!--const total = ref(0)-->

<!--// 计算属性-->
<!--const hasMore = computed(() => {-->
<!--  return articles.value.length < total.value-->
<!--})-->

<!--// 获取热搜-->
<!--const getHotSearch = async () => {-->
<!--  try {-->
<!--    const data = await searchAPI.getHotSearch()-->
<!--    hotSearch.value = data-->
<!--  } catch (error) {-->
<!--    console.error('获取热搜失败:', error)-->
<!--  }-->
<!--}-->

<!--// 搜索文章-->
<!--const searchArticles = async (page = 1, reset = false) => {-->
<!--  if (loading.value) return-->

<!--  loading.value = true-->
<!--  try {-->
<!--    const data = await articleAPI.search({-->
<!--      page,-->
<!--      pageSize: pageSize.value,-->
<!--      keyword: keyword.value,-->
<!--      sortBy: sortBy.value-->
<!--    })-->

<!--    if (reset) {-->
<!--      articles.value = data.data-->
<!--    } else {-->
<!--      articles.value.push(...data.data)-->
<!--    }-->

<!--    total.value = data.total-->
<!--    currentPage.value = page-->
<!--  } catch (error) {-->
<!--    console.error('搜索文章失败:', error)-->
<!--  } finally {-->
<!--    loading.value = false-->
<!--  }-->
<!--}-->

<!--// 搜索文件-->
<!--const searchFiles = async () => {-->
<!--  try {-->
<!--    const data = await fileAPI.getList({-->
<!--      keyword: keyword.value,-->
<!--      sortBy: fileSortBy.value-->
<!--    })-->
<!--    files.value = data-->
<!--  } catch (error) {-->
<!--    console.error('搜索文件失败:', error)-->
<!--  }-->
<!--}-->

<!--// 执行搜索-->
<!--const handleSearch = () => {-->
<!--  if (!searchForm.value.keyword.trim()) return-->

<!--  keyword.value = searchForm.value.keyword.trim()-->
<!--  currentPage.value = 1-->

<!--  // 更新URL-->
<!--  router.push({-->
<!--    path: '/search',-->
<!--    query: { q: keyword.value }-->
<!--  })-->

<!--  // 执行搜索-->
<!--  searchArticles(1, true)-->
<!--  if (activeTab.value === 'file') {-->
<!--    searchFiles()-->
<!--  }-->
<!--}-->

<!--// 标签搜索-->
<!--const searchByTag = (tag) => {-->
<!--  searchForm.value.keyword = tag-->
<!--  handleSearch()-->
<!--}-->

<!--// 切换标签页-->
<!--const handleTabChange = (tab) => {-->
<!--  if (tab === 'file' && files.value.length === 0) {-->
<!--    searchFiles()-->
<!--  }-->
<!--}-->

<!--// 改变排序方式-->
<!--const changeSort = (newSortBy) => {-->
<!--  if (sortBy.value === newSortBy) return-->

<!--  sortBy.value = newSortBy-->
<!--  currentPage.value = 1-->
<!--  searchArticles(1, true)-->
<!--}-->

<!--// 改变文件排序方式-->
<!--const changeFileSort = (newSortBy) => {-->
<!--  if (fileSortBy.value === newSortBy) return-->

<!--  fileSortBy.value = newSortBy-->
<!--  searchFiles()-->
<!--}-->

<!--// 加载更多-->
<!--const loadMore = () => {-->
<!--  searchArticles(currentPage.value + 1)-->
<!--}-->

<!--// 监听路由变化-->
<!--watch(() => route.query.q, (newQuery) => {-->
<!--  if (newQuery) {-->
<!--    searchForm.value.keyword = newQuery-->
<!--    keyword.value = newQuery-->
<!--    searchArticles(1, true)-->
<!--  }-->
<!--}, { immediate: true })-->

<!--onMounted(() => {-->
<!--  getHotSearch()-->

<!--  // 如果有搜索参数，执行搜索-->
<!--  if (route.query.q) {-->
<!--    searchForm.value.keyword = route.query.q-->
<!--    keyword.value = route.query.q-->
<!--    searchArticles(1, true)-->
<!--  }-->
<!--})-->
<!--</script>-->

<!--<style scoped lang="scss">-->
<!--.search-page {-->
<!--  .content-layout {-->
<!--    display: grid;-->
<!--    grid-template-columns: 1fr 300px;-->
<!--    gap: var(&#45;&#45;spacing-xl);-->

<!--    @media (max-width: 1199px) {-->
<!--      grid-template-columns: 1fr 250px;-->
<!--      gap: var(&#45;&#45;spacing-lg);-->
<!--    }-->

<!--    @media (max-width: 991px) {-->
<!--      grid-template-columns: 1fr;-->
<!--      gap: var(&#45;&#45;spacing-base);-->
<!--    }-->
<!--  }-->

<!--  .search-section {-->
<!--    background-color: var(&#45;&#45;bg-primary);-->
<!--    border-radius: 12px;-->
<!--    padding: var(&#45;&#45;spacing-xl);-->
<!--    margin-bottom: var(&#45;&#45;spacing-xl);-->

<!--    .search-header {-->
<!--      margin-bottom: var(&#45;&#45;spacing-lg);-->

<!--      .page-title {-->
<!--        font-size: var(&#45;&#45;font-size-xxl);-->
<!--        font-weight: var(&#45;&#45;font-weight-bold);-->
<!--        color: var(&#45;&#45;text-primary);-->
<!--        margin: 0 0 var(&#45;&#45;spacing-sm) 0;-->
<!--      }-->

<!--      .search-info {-->
<!--        color: var(&#45;&#45;text-secondary);-->
<!--        margin: 0;-->
<!--      }-->
<!--    }-->

<!--    .search-form {-->
<!--      .el-form-item {-->
<!--        margin-bottom: 0;-->
<!--      }-->
<!--    }-->
<!--  }-->

<!--  .filter-section {-->
<!--    background-color: var(&#45;&#45;bg-primary);-->
<!--    border-radius: 12px;-->
<!--    padding: var(&#45;&#45;spacing-xl);-->

<!--    .filter-tabs {-->
<!--      .tab-content {-->
<!--        margin-top: var(&#45;&#45;spacing-lg);-->

<!--        .filter-options {-->
<!--          margin-bottom: var(&#45;&#45;spacing-lg);-->
<!--        }-->

<!--        .search-results {-->
<!--          display: flex;-->
<!--          flex-direction: column;-->
<!--          gap: var(&#45;&#45;spacing-lg);-->
<!--          margin-bottom: var(&#45;&#45;spacing-xl);-->

<!--          @media (max-width: 767px) {-->
<!--            gap: var(&#45;&#45;spacing-base);-->
<!--          }-->
<!--        }-->

<!--        .file-results {-->
<!--          display: grid;-->
<!--          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));-->
<!--          gap: var(&#45;&#45;spacing-lg);-->

<!--          @media (max-width: 767px) {-->
<!--            grid-template-columns: 1fr;-->
<!--            gap: var(&#45;&#45;spacing-base);-->
<!--          }-->
<!--        }-->

<!--        .load-more {-->
<!--          text-align: center;-->
<!--          padding: var(&#45;&#45;spacing-xl) 0;-->
<!--        }-->

<!--        .empty-state {-->
<!--          padding: var(&#45;&#45;spacing-xxl) 0;-->
<!--        }-->
<!--      }-->
<!--    }-->
<!--  }-->

<!--  .hot-search {-->
<!--    background-color: var(&#45;&#45;bg-primary);-->
<!--    border-radius: 12px;-->
<!--    padding: var(&#45;&#45;spacing-xl);-->

<!--    .section-title {-->
<!--      font-size: var(&#45;&#45;font-size-xl);-->
<!--      font-weight: var(&#45;&#45;font-weight-bold);-->
<!--      color: var(&#45;&#45;text-primary);-->
<!--      margin: 0 0 var(&#45;&#45;spacing-lg) 0;-->
<!--    }-->

<!--    .hot-tags {-->
<!--      display: flex;-->
<!--      flex-wrap: wrap;-->
<!--      gap: var(&#45;&#45;spacing-sm);-->

<!--      .hot-tag {-->
<!--        cursor: pointer;-->
<!--        transition: all 0.3s ease;-->

<!--        &:hover {-->
<!--          background-color: var(&#45;&#45;primary-color);-->
<!--          color: white;-->
<!--        }-->
<!--      }-->
<!--    }-->
<!--  }-->
<!--}-->
<!--</style>-->
