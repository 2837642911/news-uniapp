<template>
  <div class="article-detail">
    <div class="container">
      <div class="content-layout">
        <!-- 左侧内容 -->
        <main class="main-column">
          <!-- 文章内容 -->
          <article class="article-content" v-if="article">
            <!-- 文章头部 -->
            <header class="article-header">
              <h1 class="article-title">{{ article.title }}</h1>
              <div class="article-meta">
                <div class="meta-item">
                  <el-icon><User /></el-icon>
                  <span>{{ article.nickname || '系统管理员' }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><Calendar /></el-icon>
                  <span>{{ formatTime(article.createTime) }}</span>
                </div>
                <div class="meta-item">
                  <el-icon><View /></el-icon>
                  <span>{{ article.quantity || 0 }} 次阅读</span>
                </div>
                <div class="meta-item">
                  <el-icon><ChatDotRound /></el-icon>
                  <span>{{ article.comment || 0 }} 条评论</span>
                </div>
                <div class="meta-item" v-if="article.category">
                  <el-icon><Folder /></el-icon>
                  <span>{{ article.category.name }}</span>
                </div>
              </div>
              <div class="article-tags" v-if="article.tags && article.tags.length">
                <el-tag
                  v-for="tag in article.tags"
                  :key="tag"
                  type="info"
                  size="small"
                >
                  {{ tag }}
                </el-tag>
              </div>
            </header>

            <!-- 文章摘要 -->
            <div class="article-summary" v-if="getArticleSummary()">
              <p>{{ getArticleSummary() }}</p>
            </div>


            <!-- 文章正文 -->
            <div class="article-body">
              <div v-html="article.content"/>
            </div>

          </article>

          <!-- 加载状态 -->
          <div v-else-if="loading" class="loading">
            <el-skeleton :rows="10" animated />
          </div>

          <!-- 错误状态 -->
          <div v-else class="error-state">
            <el-empty description="文章不存在或已被删除" />
          </div>

          <!-- 相关文章 -->
          <section class="related-articles" v-if="relatedArticles.length">
            <h3 class="section-title">相关文章</h3>
            <div class="related-grid">
              <ArticleCard
                v-for="article in relatedArticles"
                :key="article.id"
                :article="article"
                :compact="true"
              />
            </div>
          </section>

          <!-- 评论区域 -->
          <section class="comments-section">
            <div class="comments-header">
              <h3 class="section-title">评论 ({{ article.comment || 0 }})</h3>
            </div>

            <!-- 发表评论 -->
            <div class="comment-form">
              <!-- 未登录状态：显示登录提示 -->
              <div v-if="!store.canComment" class="login-prompt">
                <div class="prompt-content">
                  <el-icon class="prompt-icon"><Lock /></el-icon>
                  <p class="prompt-text">请先登录后再发表评论</p>
                  <el-button type="primary" @click="openLoginDialog">请先登录</el-button>
                </div>
              </div>

              <!-- 已登录状态：显示评论表单 -->
              <el-form v-else @submit.prevent="submitComment">
                <el-form-item>
                  <el-input
                    v-model="commentForm.content"
                    type="textarea"
                    :rows="4"
                    placeholder="写下你的评论..."
                    maxlength="500"
                    show-word-limit
                  />
                </el-form-item>
                <el-form-item>
                  <el-button
                    type="primary"
                    @click="submitComment"
                    :loading="submitting"
                  >
                    发表评论
                  </el-button>
                </el-form-item>
              </el-form>
            </div>

            <!-- 评论列表 -->
            <div class="comments-list">
              <CommentItem
                v-for="comment in comments"
                :key="comment.id"
                :comment="comment"
                :model-value="comment"
                @update:model-value="updateComment(comment.id, $event)"
                @loginRequired="openLoginDialog"
                @reply="(replyId, content, replyNickname, replyUserId) => handleReply(replyId, content, replyNickname, replyUserId)"
              />
            </div>

            <!-- 评论加载状态 -->
            <div class="comments-loading" v-if="loadingComments">
              <el-skeleton :rows="3" animated />
            </div>

            <!-- 没有更多评论提示 -->
            <div class="no-more-comments" v-if="!hasMoreComments && comments.length > 0">
              <el-divider>
                <span class="divider-text">没有更多评论了</span>
              </el-divider>
            </div>
          </section>
        </main>

        <!-- 右侧边栏 -->
        <aside class="sidebar-column">
          <Sidebar />
        </aside>


        <div class="floating-action-bar" :style="{ left: actionBarLeft }">
          <el-tooltip class="item"
                      effect="dark"
                      content="点赞"
                      placement="top-start">
            <div class="action-item" @click="toggleLike">
              <el-badge :value="article.likes || 0" class="item">
                <div class="action-button">
                  <i class="fas fa-thumbs-up" :class="{ active: article.isLike }"/>
                </div>
              </el-badge>
            </div>
          </el-tooltip>
          <el-tooltip class="item"
                      effect="dark"
                      content="收藏"
                      placement="top-start">
            <div class="action-item" @click="toggleFavorite">
              <el-badge :value="article.favorite || 0" class="item">
                <div class="action-button">
                  <i class="fas fa-star" :class="{ active: article.isFavorite }"/>
                </div>
              </el-badge>
            </div>
          </el-tooltip>
          <el-tooltip class="item"
                      effect="dark"
                      content="评论"
                      placement="top-start">
            <div class="action-item" @click="scrollToComments">
              <el-badge :value="article.comment || 0" class="item">
                <div class="action-button">
                  <i class="fas fa-comment"/>
                </div>
              </el-badge>
            </div>
          </el-tooltip>

        </div>



      </div>
    </div>

    <!-- 登录模态框 -->
    <LoginModal />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useNewsStore } from '@/stores/index.js'
import { ElMessage } from 'element-plus'
import { User, Calendar, View, ChatDotRound, Folder } from '@element-plus/icons-vue'

import { getArticleDetailApi, likeArticleApi, favoriteArticleApi } from '@/api/article/index.js'
import { getCommentsApi, addCommentApi } from '@/api/comment/index.js'
import ArticleCard from '@/components/Article/ArticleCard.vue'
import Sidebar from '@/components/Layout/Sidebar.vue'
import CommentItem from '@/components/Article/CommentItem.vue'
import LoginModal from '@/components/Login/LoginModal.vue'

const route = useRoute()
const store = useNewsStore()

const article = ref(null)
const relatedArticles = ref([])
const comments = ref([])
const loading = ref(false)
const submitting = ref(false)

// 无限滚动相关数据
const currentPage = ref(1)
const pageSize = ref(10)
const totalComments = ref(0)
const loadingComments = ref(false)
const hasMoreComments = ref(true)

const commentForm = ref({
  content: ''
})


// 评论相关的状态变量已移除，现在直接使用 comments 数组

// 获取文章摘要
const getArticleSummary = () => {
  if (!article.value) return ''

  // 优先显示 summary 字段
  if (article.value.summary) {
    return article.value.summary
  }

  // 其次显示 aiDescribe 字段
  if (article.value.aiDescribe) {
    return article.value.aiDescribe
  }

  // 如果没有 summary 和 aiDescribe，则不显示摘要
  return ''
}



// 获取文章详情
const getArticleDetail = async () => {
  if (!route.params.id) return

  loading.value = true
  try {
    const response = await getArticleDetailApi(route.params.id)
    article.value = response.data
  } catch (error) {
    console.error('获取文章详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 打开登录对话框
const openLoginDialog = () => {
  store.showLoginModal()
}

// 滚动到评论区
const scrollToComments = () => {
  document.querySelector('.comments-section')?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  })
}


// 提交评论
const submitComment = async () => {
  if (!commentForm.value.content.trim() || !store.canComment) {
    if (!store.canComment) {
      ElMessage.warning('请先登录后再发表评论')
      openLoginDialog()
    }
    return
  }

  submitting.value = true
  try {
    await addCommentApi({
      articleId: parseInt(route.params.id),
      content: commentForm.value.content,
      userId: store.userInfo?.id,
      nickname: store.userNickname || '匿名用户'
    })

    await getComments()
    commentForm.value.content = ''
    ElMessage.success('评论发表成功')
  } catch (error) {
    ElMessage.error('评论发表失败')
  } finally {
    submitting.value = false
  }
}

// 回复评论
const handleReply = async (replyId, content, replyNickname, replyUserId) => {
  try {
    await addCommentApi({
      articleId: parseInt(route.params.id),
      parentId: replyId,
      content,
      userId: store.userInfo?.id,
      nickname: store.userNickname,
      replyUserId: replyUserId, // 添加被回复用户的ID
      replyNickname: replyNickname
    })

    await getComments()
    ElMessage.success('回复成功')
  } catch (error) {
    ElMessage.error('回复失败')
  }
}




// 切换点赞
const toggleLike = async () => {
  if (!store.canComment) {
    ElMessage.warning('请先登录后再点赞')
    openLoginDialog()
    return
  }

  try {
    const response = await likeArticleApi(article.value.id)
    if (response.code === 200) {
      article.value.isLike = !article.value.isLike
      article.value.likes = article.value.isLike
        ? (article.value.likes || 0) + 1
        : Math.max((article.value.likes || 0) - 1, 0)
      ElMessage.success(article.value.isLike ? '点赞成功' : '取消点赞')
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    ElMessage.error('操作失败，请稍后重试')
  }
}

// 切换收藏
const toggleFavorite = async () => {
  if (!store.canComment) {
    ElMessage.warning('请先登录后再收藏')
    openLoginDialog()
    return
  }

  try {
    const response = await favoriteArticleApi(article.value.id)
    if (response.code === 200) {
      article.value.isFavorite = !article.value.isFavorite
      article.value.favorite = article.value.isFavorite
        ? (article.value.favorite || 0) + 1
        : Math.max((article.value.favorite || 0) - 1, 0)
      ElMessage.success(article.value.isFavorite ? '收藏成功' : '取消收藏')
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    ElMessage.error('操作失败，请稍后重试')
  }
}

// 分享文章
const shareArticle = () => {
  if (navigator.share) {
    navigator.share({
      title: article.value.title,
      text: article.value.summary || article.value.aiDescribe,
      url: window.location.href
    })
  } else {
    navigator.clipboard.writeText(window.location.href)
    ElMessage.success('链接已复制到剪贴板')
  }
}


// 格式化时间
const formatTime = (time) => {
  const date = new Date(time)
  return date.toLocaleString('zh-CN')
}

// 更新评论数据
const updateComment = (commentId, updatedComment) => {
  const index = comments.value.findIndex(comment => comment.id === commentId)
  if (index !== -1) comments.value[index] = updatedComment
}

// 获取评论数据的函数
const getComments = async (isLoadMore = false) => {
  if (!store.canComment || !route.params.id) return

  loadingComments.value = true
  try {
    const commentList = await getCommentsApi({
      articleId: route.params.id,
      pageNum: currentPage.value,
      pageSize: pageSize.value,
    })

    const newComments = (commentList.data.records || []).map(comment => ({
      ...comment,
      articleId: parseInt(route.params.id)
    }))

    comments.value = isLoadMore ? [...comments.value, ...newComments] : newComments
    totalComments.value = commentList.data.total || 0
    hasMoreComments.value = comments.value.length < totalComments.value
  } catch (error) {
    ElMessage.error('获取评论列表失败')
  } finally {
    loadingComments.value = false
  }
}

// 加载更多评论
const loadMoreComments = async () => {
  if (loadingComments.value || !hasMoreComments.value) return
  currentPage.value += 1
  await getComments(true)
}

// 全局滚动监听器
const handleScroll = () => {
  const { scrollTop, clientHeight } = document.documentElement
  const { scrollHeight } = document.body

  if (scrollTop + clientHeight >= scrollHeight - 100 && !loadingComments.value && hasMoreComments.value) {
    loadMoreComments()
  }
}

// 计算浮动操作栏的左边距
const actionBarLeft = ref('20px')

// 更新操作栏位置
const updateActionBarPosition = () => {
  const mainColumn = document.querySelector('.main-column')
  if (!mainColumn) {
    actionBarLeft.value = '40px'
    return
  }

  const rect = mainColumn.getBoundingClientRect()
  const leftPosition = Math.max(rect.left - 100, 40)
  actionBarLeft.value = `${leftPosition}px`
}

// 监听登录状态变化，登录后自动获取评论
watch(() => store.canComment, async (newValue) => {
  if (newValue && route.params.id) await getComments()
}, { immediate: false })

onMounted(async () => {
  await getArticleDetail()
  if (store.canComment) await getComments()

  window.addEventListener('scroll', handleScroll)
  window.addEventListener('resize', updateActionBarPosition)
  setTimeout(updateActionBarPosition, 100)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', updateActionBarPosition)
})
</script>

<style scoped lang="scss">
.article-detail {
  .article-body ::v-deep img {
    max-width: 100% !important; /* 最大宽度不超过父容器 */
    height: auto !important; /* 高度自动，保持比例 */
    display: block; /* 可选：去除图片底部默认空白 */
    margin: 0 auto; /* 可选：让图片居中显示 */
  }
  .content-layout {
    display: grid;
    grid-template-columns: 1fr 300px;
    gap: var(--spacing-xl);
  }

  // 平板和手机端隐藏侧边栏
  @media (max-width: 1024px) {
    .content-layout {
      grid-template-columns: 1fr !important; /* 加 !important 确保优先级 */

      ::v-deep .sidebar-column { /* 穿透 scoped，匹配子组件的 .sidebar-column */
        display: none !important;
      }
    }
  }
  .article-content {
    background-color: var(--bg-primary);
    border-radius: 12px;
    padding: var(--spacing-xl);
    margin-bottom: var(--spacing-xl);

    .article-header {
      margin-bottom: var(--spacing-xl);

      .article-title {
        font-size: var(--font-size-xxl);
        font-weight: var(--font-weight-bold);
        color: var(--text-primary);
        margin: 0 0 var(--spacing-lg) 0;
        line-height: 1.4;
      }

      .article-meta {
        display: flex;
        flex-wrap: wrap;
        gap: var(--spacing-lg);
        margin-bottom: var(--spacing-base);
        color: var(--text-secondary);
        font-size: var(--font-size-sm);

        .meta-item {
          display: flex;
          align-items: center;
          gap: var(--spacing-xs);
        }
      }

      .article-tags {
        display: flex;
        flex-wrap: wrap;
        gap: var(--spacing-sm);
      }
    }

    .article-summary {
      background-color: var(--bg-secondary);
      padding: var(--spacing-lg);
      border-radius: 8px;
      margin-bottom: var(--spacing-xl);
      border-left: 4px solid var(--primary-color);

      p {
        margin: 0;
        color: var(--text-secondary);
        line-height: 1.6;
      }
    }

    .article-body {
      margin-bottom: var(--spacing-xl);
      line-height: 1.8;
      color: var(--text-primary);
      word-wrap: break-word;
      overflow-wrap: break-word;

      :deep(h1), :deep(h2), :deep(h3), :deep(h4), :deep(h5), :deep(h6) {
        color: var(--text-primary);
        margin: var(--spacing-xl) 0 var(--spacing-base) 0;
        font-weight: var(--font-weight-bold);
        word-wrap: break-word;
      }

      :deep(p) {
        margin-bottom: var(--spacing-base);
        word-wrap: break-word;
      }

      :deep(img) {
        max-width: 100%;
        height: auto;
        border-radius: 8px;
        margin: var(--spacing-base) 0;
        display: block;
      }

      :deep(blockquote) {
        border-left: 4px solid var(--primary-color);
        padding-left: var(--spacing-base);
        margin: var(--spacing-base) 0;
        color: var(--text-secondary);
        font-style: italic;
        word-wrap: break-word;
      }

      :deep(code) {
        background-color: var(--bg-tertiary);
        padding: 2px 4px;
        border-radius: 4px;
        font-family: 'Courier New', monospace;
        word-wrap: break-word;
        font-size: 0.9em;
      }

      :deep(pre) {
        background-color: var(--bg-tertiary);
        padding: var(--spacing-base);
        border-radius: 8px;
        overflow-x: auto;
        margin: var(--spacing-base) 0;
        word-wrap: break-word;

        code {
          background: none;
          padding: 0;
        }
      }

      :deep(table) {
        width: 100%;
        border-collapse: collapse;
        margin: var(--spacing-base) 0;
        overflow-x: auto;
        display: block;
        white-space: nowrap;
      }
    }

  }

  .related-articles {
    background-color: var(--bg-primary);
    border-radius: 12px;
    padding: var(--spacing-xl);
    margin-bottom: var(--spacing-xl);

    .section-title {
      font-size: var(--font-size-xl);
      font-weight: var(--font-weight-bold);
      color: var(--text-primary);
      margin: 0 0 var(--spacing-lg) 0;
    }

    .related-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: var(--spacing-lg);
    }
  }

  .comments-section {
    background-color: var(--bg-primary);
    border-radius: 12px;
    padding: var(--spacing-xl);

    .comments-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--spacing-lg);

      .section-title {
        font-size: var(--font-size-xl);
        font-weight: var(--font-weight-bold);
        color: var(--text-primary);
        margin: 0;
      }

    }

    .comment-form {
      margin-bottom: var(--spacing-xl);
      padding-bottom: var(--spacing-lg);
      border-bottom: 1px solid var(--border-light);

      .login-prompt {
        text-align: center;
        padding: var(--spacing-xl);
        background-color: var(--bg-secondary);
        border-radius: 8px;
        border: 1px dashed var(--border-light);

        .prompt-content {
          .prompt-icon {
            font-size: 48px;
            color: var(--text-tertiary);
            margin-bottom: 0;
          }

          .prompt-text {
            color: var(--text-secondary);
            margin: var(--spacing-base) 0;
            font-size: var(--font-size-base);
          }
        }
      }

    }

    .comments-list {
      .comment-item {
        margin-bottom: var(--spacing-lg);

        &:last-child {
          margin-bottom: 0;
        }
      }
    }

    .comments-loading {
      margin-top: var(--spacing-lg);
      padding: var(--spacing-lg);
    }

    .no-more-comments {
      margin-top: var(--spacing-xl);

      .divider-text {
        color: var(--text-tertiary);
        font-size: var(--font-size-sm);
      }
    }
  }
}


.floating-action-bar {
  position: fixed;
  top: 40%;
  left: 20px;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: $spacing-lg;
  padding: $spacing-sm;
  border-radius: $border-radius-lg;
  z-index: 100;
  transition: left 0.3s ease;



  .action-item {
    cursor: pointer;
    .action-button {
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: var(--card-bg);
      transition: all 0.3s ease;

      i {
        font-size: 1.2em;
        color: var(--text-secondary);
        transition: all 0.3s ease;

        &.active {
          color: $primary-color;
        }
      }
    }

    .action-count {
      font-size: 0.8em;
      color: var(--text-secondary);
      min-width: 20px;
      text-align: center;
    }

    &:hover {
      .action-button {
        background: rgba($primary-color, 0.1);
        transform: translateY(-2px);

        i {
          color: $primary-color;
          transform: scale(1.1);
        }
      }
    }
  }

  .reward-item {
    position: relative;

    .reward-popup {
      position: absolute;
      left: calc(100% + 16px);
      top: 50%;
      transform: translateY(-50%);
      background: var(--card-bg);
      border-radius: $border-radius-lg;
      padding: $spacing-base;
      box-shadow: $shadow-lg;
      opacity: 0;
      visibility: hidden;
      transition: all 0.3s ease;
      pointer-events: none;
      width: 510px;

      &::before {
        content: '';
        position: absolute;
        left: -6px;
        top: 50%;
        transform: translateY(-50%) rotate(45deg);
        width: 12px;
        height: 12px;
        background: var(--card-bg);
        border-radius: 2px;
      }

      .reward-content {
        display: flex;
        gap: $spacing-base;
        margin-bottom: $spacing-sm;

        .reward-qr {
          width: 250px;
          height: 250px;
          border-radius: $border-radius-sm;
          object-fit: cover;
        }
      }

      .reward-text {
        text-align: center;
        color: var(--text-secondary);
        font-size: 0.9em;
      }
    }

    &:hover {
      .reward-popup {
        opacity: 1;
        visibility: visible;
        pointer-events: auto;
        transform: translateY(-50%) translateX(8px);
      }
    }
  }
}
</style>
