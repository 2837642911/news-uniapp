<template>
  <view class="article-detail">
    <view class="container">
      <view class="content-layout">
        <!-- 左侧主内容区 -->
        <main class="main-column">
          <!-- 文章内容 -->
          <view class="article-content" v-if="article">
            <!-- 文章头部 -->
            <view class="article-header">
              <text class="article-title">{{ article.title }}</text>
              <view class="article-meta">
                <view class="meta-item">
                  <uv-icon name="user" size="24rpx" class="meta-icon"></uv-icon>
                  <text class="meta-text">{{
                    article.nickname || "系统管理员"
                  }}</text>
                </view>
                <view class="meta-item">
                  <uv-icon
                    name="calendar"
                    size="24rpx"
                    class="meta-icon"
                  ></uv-icon>
                  <text class="meta-text">{{
                    formatTime(article.createTime)
                  }}</text>
                </view>
                <view class="meta-item">
                  <uv-icon name="eye" size="24rpx" class="meta-icon"></uv-icon>
                  <text class="meta-text"
                    >{{ article.quantity || 0 }} 次阅读</text
                  >
                </view>
                <view class="meta-item">
                  <uv-icon name="chat" size="24rpx" class="meta-icon"></uv-icon>
                  <text class="meta-text"
                    >{{ article.comment || 0 }} 条评论</text
                  >
                </view>
                <view class="meta-item" v-if="article.category">
                  <uv-icon
                    name="folder-open"
                    size="24rpx"
                    class="meta-icon"
                  ></uv-icon>
                  <text class="meta-text">{{ article.category.name }}</text>
                </view>
              </view>
              <view
                class="article-tags"
                v-if="article.tags && article.tags.length"
              >
                <uv-tag
                  v-for="tag in article.tags"
                  :key="tag"
                  type="info"
                  size="small"
                >
                  {{ tag }}
                </uv-tag>
              </view>
            </view>

            <!-- 文章摘要 -->
            <view class="article-summary" v-if="getArticleSummary()">
              <text>{{ getArticleSummary() }}</text>
            </view>

            <!-- 文章正文 -->
            <view class="article-body">
              <rich-text
                :nodes="processHtmlContent(article.content)"
              ></rich-text>
            </view>
          </view>

          <!-- 加载状态 -->
          <view v-else-if="loading" class="loading">
            <uv-skeleton :row="10" :loading="true" animated></uv-skeleton>
          </view>

          <!-- 错误状态 -->
          <view v-else class="error-state">
            <uv-empty description="文章不存在或已被删除"></uv-empty>
          </view>

          <!-- 相关文章 -->
          <view class="related-articles" v-if="relatedArticles.length">
            <text class="section-title">相关文章</text>
            <view class="related-grid">
              <ArticleCard
                v-for="article in relatedArticles"
                :key="article.id"
                :article="article"
                :compact="true"
              />
            </view>
          </view>

          <!-- 评论区域 -->
          <view class="comments-section">
            <view class="comments-header">
              <text class="section-title"
                >评论 ({{ article.comment || 0 }})</text
              >
            </view>

            <!-- 发表评论 -->
            <view class="comment-form">
              <!-- 未登录状态：显示登录提示 -->
              <view v-if="!store.canComment" class="login-prompt">
                <view class="prompt-content">
                  <uv-icon
                    name="lock"
                    size="60rpx"
                    class="prompt-icon"
                  ></uv-icon>
                  <text class="prompt-text">请先登录后再发表评论</text>
                  <uv-button type="primary" @click="openLoginDialog"
                    >请先登录</uv-button
                  >
                </view>
              </view>

              <!-- 已登录状态：显示评论表单 -->
              <uv-form v-else @submit="submitComment">
                <uv-form-item>
                  <uv-textarea
                    v-model="commentForm.content"
                    :rows="4"
                    placeholder="写下你的评论..."
                    maxlength="500"
                    show-word-limit
                  ></uv-textarea>
                </uv-form-item>
                <uv-form-item>
                  <uv-button
                    type="primary"
                    @click="submitComment"
                    :loading="submitting"
                  >
                    发表评论
                  </uv-button>
                </uv-form-item>
              </uv-form>
            </view>

            <!-- 评论列表 -->
            <view class="comments-list">
              <CommentItem
                v-for="comment in comments"
                :key="comment.id"
                :comment="comment"
                :model-value="comment"
                @update:model-value="updateComment(comment.id, $event)"
                @loginRequired="openLoginDialog"
                @reply="handleReply"
              />
            </view>

            <!-- 评论加载状态 -->
            <view class="comments-loading" v-if="loadingComments">
              <uv-skeleton :row="3" :loading="true" animated></uv-skeleton>
            </view>

            <!-- 没有更多评论提示 -->
            <view
              class="no-more-comments"
              v-if="!hasMoreComments && comments.length > 0"
            >
              <uv-divider>
                <template v-slot:content>
                  <text class="divider-text">没有更多评论了</text>
                </template>
              </uv-divider>
            </view>
          </view>
        </main>

        <!-- 浮动操作栏 -->
        <view class="floating-action-bar" :style="{ left: actionBarLeft }">
          <uv-tooltip content="点赞" placement="right">
            <view class="action-item" @click="toggleLike">
              <uv-badge :value="article.likes || 0" :is-dot="false">
                <view class="action-button">
                  <uv-icon
                    name="thumb-up"
                    size="28rpx"
                    :color="article.isLike ? '#1677ff' : ''"
                  ></uv-icon>
                </view>
              </uv-badge>
            </view>
          </uv-tooltip>
          <uv-tooltip content="收藏" placement="right">
            <view class="action-item" @click="toggleFavorite">
              <uv-badge :value="article.favorite || 0" :is-dot="false">
                <view class="action-button">
                  <uv-icon
                    name="star"
                    size="28rpx"
                    :color="article.isFavorite ? '#1677ff' : ''"
                  ></uv-icon>
                </view>
              </uv-badge>
            </view>
          </uv-tooltip>
          <uv-tooltip content="评论" placement="right">
            <view class="action-item" @click="scrollToComments">
              <uv-badge :value="article.comment || 0" :is-dot="false">
                <view class="action-button">
                  <uv-icon name="chat" size="28rpx"></uv-icon>
                </view>
              </uv-badge>
            </view>
          </uv-tooltip>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from "vue";
import { onLoad, onPageScroll } from "@dcloudio/uni-app";
import { useNewsStore } from "@/stores/index.js";

// uv-ui 组件通过 easycom 自动导入，无需手动导入

// 引入API和组件
import {
  getArticleDetailApi,
  likeArticleApi,
  favoriteArticleApi,
} from "@/api/article/index.js";
import { getCommentsApi, addCommentApi } from "@/api/comment/index.js";
import ArticleCard from "../../components/ArticleCard.vue";
import CommentItem from "@/components/CommentItem.vue";

// 状态管理
const store = useNewsStore();
const article = ref(null);
const relatedArticles = ref([]);
const comments = ref([]);
const loading = ref(false);
const submitting = ref(false);

// 分页相关
const currentPage = ref(1);
const pageSize = ref(10);
const totalComments = ref(0);
const loadingComments = ref(false);
const hasMoreComments = ref(true);
const commentForm = ref({ content: "" });
const actionBarLeft = ref("20px");
const articleId = ref(null);

// 获取文章摘要
const getArticleSummary = () => {
  if (!article.value) return "";
  return article.value.summary || article.value.aiDescribe || "";
};

// 处理HTML内容
const processHtmlContent = (html) => {
  if (!html) return "";
  // 适配移动端图片
  return html.replace(
    /<img([^>]*?)>/gi,
    '<img$1 style="max-width:100%;height:auto;margin:20rpx auto;display:block;" />'
  );
};

// 获取文章详情
const getArticleDetail = async () => {
  if (!articleId.value) return;

  loading.value = true;
  try {
    const response = await getArticleDetailApi(articleId.value);
    article.value = response.data;
    relatedArticles.value = response.data.relatedArticles || [];
  } catch (error) {
    console.error("获取文章详情失败:", error);
    uni.showToast({ title: "获取文章失败", icon: "none" });
  } finally {
    loading.value = false;
  }
};

// 导航到个人中心（登录）
const openLoginDialog = () => {
  uni.navigateTo({
    url: "/pages/profile/index",
  });
};

// 滚动到评论区
const scrollToComments = () => {
  uni
    .createSelectorQuery()
    .select(".comments-section")
    .boundingClientRect((rect) => {
      if (rect) {
        uni.pageScrollTo({
          scrollTop: rect.top + uni.getSystemInfoSync().windowTop - 20,
          duration: 300,
        });
      }
    })
    .exec();
};

// 提交评论
const submitComment = async () => {
  if (!commentForm.value.content.trim() || !store.canComment) {
    if (!store.canComment) {
      uni.showToast({ title: "请先登录", icon: "none" });
      openLoginDialog();
    }
    return;
  }

  submitting.value = true;
  try {
    await addCommentApi({
      articleId: parseInt(articleId.value),
      content: commentForm.value.content,
      userId: store.userInfo?.id,
      nickname: store.userNickname || "匿名用户",
    });

    await getComments();
    commentForm.value.content = "";
    uni.showToast({ title: "评论发表成功", icon: "success" });
  } catch (error) {
    uni.showToast({ title: "评论发表失败", icon: "none" });
  } finally {
    submitting.value = false;
  }
};

// 回复评论
const handleReply = async (replyId, content, replyNickname, replyUserId) => {
  try {
    await addCommentApi({
      articleId: parseInt(articleId.value),
      parentId: replyId,
      content,
      userId: store.userInfo?.id,
      nickname: store.userNickname,
      replyUserId,
      replyNickname,
    });

    await getComments();
    uni.showToast({ title: "回复成功", icon: "success" });
  } catch (error) {
    uni.showToast({ title: "回复失败", icon: "none" });
  }
};

// 切换点赞
const toggleLike = async () => {
  if (!store.canComment) {
    uni.showToast({ title: "请先登录", icon: "none" });
    openLoginDialog();
    return;
  }

  try {
    const response = await likeArticleApi(article.value.id);
    if (response.code === 200) {
      article.value.isLike = !article.value.isLike;
      article.value.likes = article.value.isLike
        ? (article.value.likes || 0) + 1
        : Math.max((article.value.likes || 0) - 1, 0);
      uni.showToast({
        title: article.value.isLike ? "点赞成功" : "取消点赞",
        icon: "success",
      });
    } else {
      uni.showToast({ title: response.message || "操作失败", icon: "none" });
    }
  } catch (error) {
    uni.showToast({ title: "操作失败，请稍后重试", icon: "none" });
  }
};

// 切换收藏
const toggleFavorite = async () => {
  if (!store.canComment) {
    uni.showToast({ title: "请先登录", icon: "none" });
    openLoginDialog();
    return;
  }

  try {
    const response = await favoriteArticleApi(article.value.id);
    if (response.code === 200) {
      article.value.isFavorite = !article.value.isFavorite;
      article.value.favorite = article.value.isFavorite
        ? (article.value.favorite || 0) + 1
        : Math.max((article.value.favorite || 0) - 1, 0);
      uni.showToast({
        title: article.value.isFavorite ? "收藏成功" : "取消收藏",
        icon: "success",
      });
    } else {
      uni.showToast({ title: response.message || "操作失败", icon: "none" });
    }
  } catch (error) {
    uni.showToast({ title: "操作失败，请稍后重试", icon: "none" });
  }
};

// 分享文章
const shareArticle = () => {
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
};

// 格式化时间
const formatTime = (time) => {
  if (!time) return "";
  const date = new Date(time);
  return date.toLocaleString("zh-CN");
};

// 更新评论数据
const updateComment = (commentId, updatedComment) => {
  const index = comments.value.findIndex((comment) => comment.id === commentId);
  if (index !== -1) comments.value[index] = updatedComment;
};

// 获取评论数据
const getComments = async (isLoadMore = false) => {
  if (!store.canComment || !articleId.value) return;

  loadingComments.value = true;
  try {
    const commentList = await getCommentsApi({
      articleId: articleId.value,
      pageNum: currentPage.value,
      pageSize: pageSize.value,
    });

    const newComments = (commentList.data.records || []).map((comment) => ({
      ...comment,
      articleId: parseInt(articleId.value),
    }));

    comments.value = isLoadMore
      ? [...comments.value, ...newComments]
      : newComments;
    totalComments.value = commentList.data.total || 0;
    hasMoreComments.value = comments.value.length < totalComments.value;
  } catch (error) {
    uni.showToast({ title: "获取评论失败", icon: "none" });
  } finally {
    loadingComments.value = false;
  }
};

// 加载更多评论
const loadMoreComments = async () => {
  if (loadingComments.value || !hasMoreComments.value) return;
  currentPage.value += 1;
  await getComments(true);
};

// 滚动监听
const handleScroll = (e) => {
  const { scrollTop } = e;
  const { windowHeight } = uni.getSystemInfoSync();

  uni
    .createSelectorQuery()
    .select(".comments-section")
    .boundingClientRect((rect) => {
      if (
        rect &&
        scrollTop + windowHeight >= rect.bottom - 200 &&
        !loadingComments.value &&
        hasMoreComments.value
      ) {
        loadMoreComments();
      }
    })
    .exec();
};

// 更新操作栏位置
const updateActionBarPosition = () => {
  uni
    .createSelectorQuery()
    .select(".main-column")
    .boundingClientRect((rect) => {
      if (!rect) {
        actionBarLeft.value = "40rpx";
        return;
      }
      const leftPosition = Math.max(rect.left - 100, 40);
      actionBarLeft.value = `${leftPosition}rpx`;
    })
    .exec();
};

// 页面加载
onLoad((options) => {
  articleId.value = options.id;
  getArticleDetail();
});

// 页面挂载
onMounted(async () => {
  if (store.canComment) await getComments();

  // 监听滚动
  onPageScroll(handleScroll);
  // 初始化操作栏位置
  setTimeout(updateActionBarPosition, 100);
});

// 页面卸载
onUnmounted(() => {
  // 移除监听（UniApp会自动清理，这里做兼容处理）
});

// 监听登录状态变化
watch(
  () => store.canComment,
  async (newValue) => {
    if (newValue && articleId.value) await getComments();
  },
  { immediate: false }
);
</script>

<style lang="scss" scoped>
@import "@/styles/variables.scss";

.article-detail {
  background-color: var(--bg-tertiary);
  min-height: 100vh;

  // 处理富文本图片
  .article-body ::v-deep img {
    max-width: 100% !important;
    height: auto !important;
    display: block;
    margin: 0 auto;
  }

  .container {
    width: 95%;
    max-width: 1200rpx;
    margin: 0 auto;
    padding: 32rpx 0;
  }

  .content-layout {
    display: block;
  }

  .article-content {
    background-color: var(--bg-primary);
    border-radius: 24rpx;
    padding: 64rpx;
    margin-bottom: 64rpx;
    box-shadow: var(--shadow-sm);

    .article-header {
      margin-bottom: 64rpx;

      .article-title {
        font-size: 48rpx;
        font-weight: var(--font-weight-bold);
        color: var(--text-primary);
        margin: 0 0 48rpx 0;
        line-height: 1.4;
        display: block;
      }

      .article-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 48rpx;
        margin-bottom: 32rpx;
        color: var(--text-secondary);
        font-size: 28rpx;

        .meta-item {
          display: flex;
          align-items: center;
          gap: 16rpx;

          .meta-icon {
            color: var(--text-tertiary);
          }

          .meta-text {
            color: var(--text-secondary);
          }
        }
      }

      .article-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 24rpx;
      }
    }

    .article-summary {
      background-color: var(--bg-secondary);
      padding: 48rpx;
      border-radius: 16rpx;
      margin-bottom: 64rpx;
      border-left: 8rpx solid var(--primary-color);

      text {
        margin: 0;
        color: var(--text-secondary);
        line-height: 1.6;
        font-size: 32rpx;
        display: block;
      }
    }

    .article-body {
      margin-bottom: 64rpx;
      line-height: 1.8;
      color: var(--text-primary);
      word-wrap: break-word;
      overflow-wrap: break-word;
      font-size: 32rpx;

      ::v-deep h1,
      ::v-deep h2,
      ::v-deep h3,
      ::v-deep h4,
      ::v-deep h5,
      ::v-deep h6 {
        color: var(--text-primary);
        margin: 64rpx 0 32rpx 0;
        font-weight: var(--font-weight-bold);
        word-wrap: break-word;
      }

      ::v-deep h1 {
        font-size: 44rpx;
      }

      ::v-deep h2 {
        font-size: 40rpx;
      }

      ::v-deep h3 {
        font-size: 36rpx;
      }

      ::v-deep h4 {
        font-size: 34rpx;
      }

      ::v-deep h5 {
        font-size: 32rpx;
      }

      ::v-deep h6 {
        font-size: 30rpx;
      }

      ::v-deep p {
        margin-bottom: 32rpx;
        word-wrap: break-word;
      }

      ::v-deep img {
        max-width: 100%;
        height: auto;
        border-radius: 16rpx;
        margin: 32rpx 0;
        display: block;
      }

      ::v-deep blockquote {
        border-left: 8rpx solid var(--primary-color);
        padding-left: 32rpx;
        margin: 32rpx 0;
        color: var(--text-secondary);
        font-style: italic;
        word-wrap: break-word;
      }

      ::v-deep code {
        background-color: var(--bg-tertiary);
        padding: 4rpx 8rpx;
        border-radius: 8rpx;
        font-family: "Courier New", monospace;
        word-wrap: break-word;
        font-size: 28rpx;
      }

      ::v-deep pre {
        background-color: var(--bg-tertiary);
        padding: 32rpx;
        border-radius: 16rpx;
        overflow-x: auto;
        margin: 32rpx 0;
        word-wrap: break-word;

        code {
          background: none;
          padding: 0;
        }
      }

      ::v-deep table {
        width: 100%;
        border-collapse: collapse;
        margin: 32rpx 0;
        overflow-x: auto;
        display: block;
        white-space: nowrap;

        th,
        td {
          padding: 16rpx;
          border: 1px solid var(--border-light);
        }

        th {
          background-color: var(--bg-secondary);
          font-weight: var(--font-weight-bold);
        }
      }

      ::v-deep ul,
      ::v-deep ol {
        margin: 32rpx 0;
        padding-left: 48rpx;
      }

      ::v-deep li {
        margin-bottom: 16rpx;
      }

      ::v-deep a {
        color: var(--primary-color);
        text-decoration: none;

        &:hover {
          text-decoration: underline;
        }
      }
    }
  }

  .related-articles {
    background-color: var(--bg-primary);
    border-radius: 24rpx;
    padding: 64rpx;
    margin-bottom: 64rpx;

    .section-title {
      font-size: 40rpx;
      font-weight: var(--font-weight-bold);
      color: var(--text-primary);
      margin: 0 0 48rpx 0;
      display: block;
    }

    .related-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300rpx, 1fr));
      gap: 48rpx;
    }
  }

  .comments-section {
    background-color: var(--bg-primary);
    border-radius: 24rpx;
    padding: 64rpx;

    .comments-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 48rpx;

      .section-title {
        font-size: 40rpx;
        font-weight: var(--font-weight-bold);
        color: var(--text-primary);
        margin: 0;
      }
    }

    .comment-form {
      margin-bottom: 64rpx;
      padding-bottom: 48rpx;
      border-bottom: 2rpx solid var(--border-light);

      .login-prompt {
        text-align: center;
        padding: 64rpx;
        background-color: var(--bg-secondary);
        border-radius: 16rpx;
        border: 2rpx dashed var(--border-light);

        .prompt-content {
          .prompt-icon {
            font-size: 96rpx;
            color: var(--text-tertiary);
            margin-bottom: 0;
            display: block;
          }

          .prompt-text {
            color: var(--text-secondary);
            margin: 32rpx 0;
            font-size: 32rpx;
            display: block;
          }
        }
      }
    }

    .comments-list {
      .comment-item {
        margin-bottom: 48rpx;

        &:last-child {
          margin-bottom: 0;
        }
      }
    }

    .comments-loading {
      margin-top: 48rpx;
      padding: 48rpx;
    }

    .no-more-comments {
      margin-top: 64rpx;

      .divider-text {
        color: var(--text-tertiary);
        font-size: 28rpx;
      }
    }
  }
}

.floating-action-bar {
  position: fixed;
  top: 40%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 48rpx;
  padding: 16rpx;
  border-radius: 24rpx;
  z-index: 100;
  transition: left 0.3s ease;

  .action-item {
    cursor: pointer;

    .action-button {
      width: 80rpx;
      height: 80rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: var(--bg-primary);
      box-shadow: var(--shadow-sm);
      transition: all 0.3s ease;
    }

    &:active {
      .action-button {
        background: rgba(var(--primary-color-rgb, 22, 119, 255), 0.1);
        transform: translateY(-8rpx);
      }
    }
  }
}
</style>
