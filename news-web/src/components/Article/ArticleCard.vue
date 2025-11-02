<template>
  <div class="article-card" @click="goToDetail">
    <!-- 左侧内容区域 -->
    <div class="card-content">
      <div class="card-header">
        <div class="card-title-row">
          <h3 class="card-title">{{ article.title }}</h3>
          <el-tag
            v-if="article.categoryName"
            type="info"
            size="small"
            class="category-tag"
          >
            {{ article.categoryName }}
          </el-tag>
        </div>
        <p class="card-summary">{{ filterSummary(article.summary || article.aiDescribe) }}</p>
      </div>

      <div class="card-footer">
        <div class="author-info">
          <img :src="article.avatar" :alt="article.nickname" class="author-avatar" />
          <span class="author-name">{{ article.nickname }}</span>
        </div>

        <div class="card-meta">
          <div class="meta-item">
            <el-icon><Calendar /></el-icon>
            <span>{{ formatTime(article.createTime) }}</span>
          </div>
        </div>

        <div class="card-stats">
          <div class="stat-item">
            <el-icon class="stat-icon"><View /></el-icon>
            <span class="stat-label">阅读</span>
            <span class="stat-value">{{ formatNumber(article.quantity || 0) }}</span>
          </div>
          <div class="stat-item">
            <el-icon class="stat-icon"><ChatDotRound /></el-icon>
            <span class="stat-label">评论</span>
            <span class="stat-value">{{ formatNumber(article.comment || 0) }}</span>
          </div>
          <div class="stat-item">
            <el-icon class="stat-icon"><Share /></el-icon>
            <span class="stat-label">转发</span>
            <span class="stat-value">{{ formatNumber(article.share || 0) }}</span>
          </div>
          <div class="stat-item" v-if="article.favorite">
            <el-icon class="stat-icon"><Star /></el-icon>
            <span class="stat-label">收藏</span>
            <span class="stat-value">{{ formatNumber(article.favorite || 0) }}</span>
          </div>
        </div>
      </div>

      <div class="card-tags" v-if="article.tags && article.tags.length">
        <el-tag
          v-for="tag in article.tags.slice(0, 3)"
          :key="tag.id || tag"
          size="small"
          class="tag-item"
          @click.stop="handleTagClick(tag)"
        >
          {{ tag.name || tag }}
        </el-tag>
      </div>
    </div>

    <!-- 右侧图片区域 -->
    <div class="card-image">
      <img :src="article.cover" :alt="article.title" />
      <div class="card-overlay">
        <el-icon class="read-icon"><View /></el-icon>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import {
  Calendar, View, ChatDotRound, Share, Star
} from '@element-plus/icons-vue'

const props = defineProps({
  article: {
    type: Object,
    required: true
  }
})

const router = useRouter()

// 跳转到文章详情
const goToDetail = () => {
  router.push(`/article/${props.article.id}`)
}

// 处理标签点击，跳转到标签页面
const handleTagClick = (tag) => {
  // 如果标签有ID，使用ID跳转；否则使用标签名称
  const tagId = tag.id || tag
  router.push({
    path: '/tagList',
    query: { tagId: tagId }
  })
}

// 格式化时间（保持原逻辑）
const formatTime = (time) => {
  const date = new Date(time)
  const now = new Date()
  const diff = now - date

  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  if (diff < 604800000) return `${Math.floor(diff / 86400000)}天前`
  return date.toLocaleDateString()
}

// 格式化数字（保持原逻辑）
const formatNumber = (num) => {
  if (num >= 10000) return (num / 10000).toFixed(1) + 'w'
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k'
  return num.toString()
}

// 过滤摘要内容，移除来源信息和图片链接
const filterSummary = (summary) => {
  if (!summary) return ''

  let filteredSummary = summary

  // 移除"来源："开头的部分
  filteredSummary = filteredSummary.replace(/来源：.*?(?=\n|$)/g, '')

  // 移除微信公众号相关信息
  filteredSummary = filteredSummary.replace(/微信公众号.*?(?=\n|$)/g, '')

  // 移除日期格式（如：2019-06-11）
  filteredSummary = filteredSummary.replace(/\d{4}-\d{2}-\d{2}/g, '')

  // 移除图片链接（![描述](链接) 格式）
  filteredSummary = filteredSummary.replace(/!\[.*?\]\(.*?\)/g, '')

  // 移除单独的图片链接（http开头）
  filteredSummary = filteredSummary.replace(/https?:\/\/[^\s]+/g, '')

  // 移除多余的空白字符和换行
  filteredSummary = filteredSummary.replace(/\s+/g, ' ').trim()

  return filteredSummary
}
</script>

<style scoped lang="scss">
/* 卡片外层容器：多列场景下自适应父容器宽度 */
.article-card {
  display: flex;
  flex-direction: row; /* 多列场景：图文左右布局 */
  align-items: flex-start;
  width: 100%;
  /* 移除原 max-width:800px，改为自适应父容器（Grid 列宽） */
  padding: 16px;
  border: 1px solid #f0f2f5;
  border-radius: 12px;
  background-color: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition: all 0.3s ease;
  /* 关键：多列场景下强制卡片高度一致（Grid 子项默认等高） */
  height: 100%;
  box-sizing: border-box;
}

/* 卡片 hover 效果（保持原逻辑） */
.article-card:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

/* 左侧内容区域：多列场景下占满剩余空间 */
.card-content {
  flex: 1;
  margin-right: 12px; /* 多列场景：减小图文间距 */
  display: flex;
  flex-direction: column;
  justify-content: space-between; /* 内容上下分布，避免高度不一致 */
}

/* 标题行：多列场景下紧凑布局 */
.card-title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 6px; /* 减小标题与摘要间距 */
}

/* 文章标题：多列场景下限制1-2行（避免高度差异） */
.card-title {
  margin: 0;
  font-size: 18px; /* 增大标题字体，提高可读性 */
  font-weight: 600;
  color: #333;
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2; /* 多列场景：最多2行 */
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* 分类标签：保持原样式 */
.category-tag {
  margin-left: 6px;
  padding: 2px 8px;
  font-size: 12px; /* 增大标签字体 */
  background-color: #e6f7ff !important;
  color: #1890ff !important;
}

/* 文章摘要：多列场景下限制2行（避免内容过长导致高度不一致） */
.card-summary {
  margin: 0 0 12px 0; /* 减小摘要与底部间距 */
  font-size: 15px; /* 增大摘要字体，提高可读性 */
  color: #666;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2; /* 多列场景：最多2行 */
  line-clamp: 2;
  -webkit-box-orient: vertical;
  flex: 1; /* 占满剩余空间，确保不同卡片摘要区高度一致 */
}

/* 卡片底部：多列场景下紧凑布局 */
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px; /* 减小元素间距 */
  margin-bottom: 8px; /* 减小底部与标签间距 */
}

/* 作者信息：保持原样式，微调尺寸 */
.author-info {
  display: flex;
  align-items: center;
}

.author-avatar {
  width: 22px; /* 缩小头像 */
  height: 22px;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 6px;
}

.author-name {
  font-size: 13px; /* 增大作者名字体 */
  color: #666;
}

/* 时间信息：增大字体 */
.card-meta {
  font-size: 13px;
  color: #999;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 3px;
}

/* 统计数据：多列场景下更紧凑 */
.card-stats {
  display: flex;
  align-items: center;
  gap: 8px; /* 减小统计项间距 */
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 3px;
  font-size: 13px; /* 增大统计字体 */
}

.stat-icon {
  color: #999;
  font-size: 14px !important; /* 增大图标 */
}

/* 标签区域：保持原样式，微调间距 */
.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px; /* 减小标签间距 */
}

.tag-item {
  padding: 2px 8px;
  font-size: 12px; /* 增大标签字体 */
  background-color: #f5f7fa !important;
  color: #666 !important;
  border-color: #e5e6eb !important;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tag-item:hover {
  background-color: #e6f7ff !important;
  color: #1890ff !important;
  border-color: #91d5ff !important;
  transform: translateY(-1px);
}

/* 右侧图片区域：多列场景下缩小尺寸 */
.card-image {
  position: relative;
  width: 225px; /* 多列场景：图片宽度225px */
  height: 169px; /* 4:3比例，高度为169px */
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0; /* 防止图片被压缩 */
}

.card-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.article-card:hover .card-image img {
  transform: scale(1.05);
}

/* 图片覆盖层：保持原逻辑 */
.card-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.article-card:hover .card-overlay {
  opacity: 1;
}

.read-icon {
  font-size: 24px !important; /* 增大阅读图标 */
}

/* 响应式：中屏（768px~1199px）→ 2列场景微调 */


/* 响应式：小屏（<768px）→ 1列场景（图片在上，信息在下） */
@media (max-width: 767px) {
  .article-card {
    flex-direction: column; /* 图文上下布局 */
    padding: 12px;
  }

  /* 移动端：图片区域移到最上面 */
  .card-image {
    order: -1; /* 将图片移到最前面 */
    width: 100%; /* 图片占满宽度 */
    height: 300px; /* 移动端图片高度，保持4:3比例感 */
    margin-bottom: 12px; /* 图片与内容间距 */
  }

  .card-content {
    margin-right: 0;
    margin-bottom: 0; /* 移除底部间距，因为图片已经在上面 */
  }

  .card-title {
    font-size: 17px;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }
  .card-summary {
    font-size: 15px;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }
  .card-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  .card-stats {
    flex-wrap: wrap;
    gap: 8px;
  }
}

/* 响应式：超小屏（<480px）→ 进一步紧凑 */
@media (max-width: 479px) {
  .article-card {
    padding: 10px;
  }

  /* 超小屏：图片高度调整，保持图片在上面的布局 */
  .card-image {
    order: -1; /* 确保图片仍然在最上面 */
    height: 220px; /* 超小屏图片高度，保持4:3比例感 */
    margin-bottom: 10px; /* 减小间距 */
  }

  .card-title {
    font-size: 16px;
  }
  .card-summary {
    font-size: 14px;
  }
}
</style>
