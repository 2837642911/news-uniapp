<template>
  <aside class="sidebar">
    <!-- 热门文章 -->
    <div class="sidebar-section">
      <h3 class="section-title">
        <el-icon><TrendCharts /></el-icon>
        热门文章
      </h3>
      <div class="hot-articles">
        <div
          v-for="(article, index) in hotArticles"
          :key="article.id"
          class="hot-article-item"
          @click="goToArticle(article.id)"
        >
          <div class="article-rank">{{ index + 1 }}</div>
          <div class="article-info">
            <h4 class="article-title">{{ article.title }}</h4>
          </div>
        </div>
      </div>
    </div>

    <!-- 公告通知（已整合原NoticeCard逻辑） -->
    <div class="sidebar-section">
      <h3 class="section-title">
        <el-icon><Bell /></el-icon>
        公告通知
      </h3>
      <div class="notices">

        <div
          v-for="notice in notices"
          :key="notice.id"
          class="notice-item"
          @click="goToNotice(notice.id)"
        >
          <div class="notice-content">
            <h4 class="notice-title">
              {{ filterHtmlTagsOnlyText(notice.content) }}
            </h4>
            <div class="notice-divider"/>
          </div>
        </div>

        <!-- 空状态提示 -->
        <div v-if="notices.length === 0" class="empty-notices">
          <el-icon><Bell /></el-icon>
          <span>暂无公告</span>
        </div>

        <!-- 查看更多文字链接 -->
        <div v-if="notices.length > 0" class="more-notices">
          <span class="more-text" @click="goToAllNotices">
            查看更多 >>
          </span>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Bell, TrendCharts } from '@element-plus/icons-vue'
import { getHotArticleApi } from '@/api/article/index.js'
import { getNoticeApi} from "@/api/notice/index.js";
import  filterHtmlTagsOnlyText from '@/utils/filterElement.js'

// 路由实例
const router = useRouter()

// 状态管理
const hotArticles = ref([])
const notices = ref([])

// 获取公告列表（原逻辑保留）
const getNotices = async () => {
  try {

    const response = await getNoticeApi()

    // 关键：从 response.records 取数组
    notices.value = response.data.records || []
  } catch (error) {
    console.error('获取公告失败:', error)
    notices.value = []
  }
}

// 获取热门文章
const getHotArticles = async () => {
  try {
    const response = await getHotArticleApi()
    hotArticles.value = response.data || []
  } catch (error) {
    console.error('获取热门文章失败:', error)
    hotArticles.value = []
  }
}

// 跳转到文章详情（原逻辑保留）
const goToArticle = (id) => {
  router.push(`/article/${id}`)
}

// 跳转到公告详情（原NoticeCard的goToNotice方法）
const goToNotice = (id) => {
  router.push(`/notice/${id}`)
}

// 查看更多公告
const goToAllNotices = () => {
  router.push('/notices')
}

// 格式化时间（原逻辑保留，如需使用可在模板中调用，例：{{ formatTime(notice.createTime) }}）
const formatTime = (time) => {
  const date = new Date(time)
  const now = new Date()
  const diff = now - date

  if (diff < 60000) { // 1分钟内
    return '刚刚'
  } else if (diff < 3600000) { // 1小时内
    return `${Math.floor(diff / 60000)}分钟前`
  } else if (diff < 86400000) { // 1天内
    return `${Math.floor(diff / 3600000)}小时前`
  } else {
    return `${Math.floor(diff / 86400000)}天前`
  }
}

// 组件挂载时加载数据（原逻辑保留）
onMounted(() => {
  getNotices()
  getHotArticles()
})
</script>

<style scoped lang="scss">
// 侧边栏基础样式（原逻辑保留）
.sidebar {
  width: 350px;

  .sidebar-section {
    background-color: var(--bg-primary);
    border-radius: 8px;
    padding: var(--spacing-lg);
    margin-bottom: var(--spacing-lg);
    box-shadow: var(--shadow-sm);

    .section-title {
      display: flex;
      align-items: center;
      gap: var(--spacing-sm);
      font-size: var(--font-size-lg);
      font-weight: var(--font-weight-bold);
      color: var(--text-primary);
      margin: 0 0 var(--spacing-lg) 0;

      .el-icon {
        color: var(--primary-color);
      }
    }
  }

  // 热门文章样式（原逻辑保留）
  .hot-articles {
    .hot-article-item {
      display: flex;
      gap: var(--spacing-sm);
      padding: var(--spacing-sm) 0;
      border-bottom: 1px solid var(--border-light);
      cursor: pointer;
      transition: background-color 0.3s ease;

      &:last-child {
        border-bottom: none;
      }

      &:hover {
        background-color: var(--bg-tertiary);
        border-radius: 4px;
        padding-left: var(--spacing-sm);
        padding-right: var(--spacing-sm);
      }

      .article-rank {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        background-color: var(--primary-color);
        color: white;
        border-radius: 50%;
        font-size: var(--font-size-xs);
        font-weight: var(--font-weight-bold);
        flex-shrink: 0;
      }

      .article-info {
        flex: 1;
        min-width: 0;

        .article-title {

          font-size: 14px;
          font-weight: 500;
          color: #111827;
          margin: 0;
          margin-bottom: 10px;
          line-height: 1.4;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .article-meta {
          font-size: var(--font-size-xs);
          color: var(--text-tertiary);
        }
      }
    }
  }

  // 公告通知样式（原NoticeCard的样式整合）
  .notices {
    .notice-item {
      padding: 8px;
      cursor: pointer;
      transition: background-color 0.2s ease;

      &:hover {
        background-color: #f9fafb;
      }

      .notice-title {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        font-size: 14px;
        color: #111827; /* 黑色字体 */
        font-weight: 500;
        margin: 0;
      }

      .notice-divider {
        border-top: 1px solid #e5e7eb;
        margin: 8px 0;
      }
    }

    // 公告空状态样式（原逻辑保留，可根据需要调整）
    .empty-notices {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--spacing-base) 0;
      color: var(--text-tertiary);
      gap: var(--spacing-xs);

      .el-icon {
        font-size: var(--font-size-sm);
      }
    }

    // 查看更多文字链接样式
    .more-notices {
      text-align: center;
      padding: var(--spacing-sm) 0;
      border-top: 1px solid #e5e7eb;
      margin-top: var(--spacing-sm);

      .more-text {
        color: var(--primary-color);
        font-size: 14px;
        cursor: pointer;
        transition: color 0.2s ease;

        &:hover {
          color: #2563eb;
          text-decoration: underline;
        }
      }
    }
  }
}

// 响应式设计（原逻辑保留）
@media (max-width: 1199px) {
  .sidebar {
    width: 250px;
  }
}

@media (max-width: 768px) {
  .sidebar {
    display: none !important ;

  }
}

@media (max-width: 991px) {
  .sidebar {
    width: 100%;
    margin-top: var(--spacing-lg);

    .sidebar-section {
      margin-bottom: var(--spacing-base);
    }
  }
}

</style>
