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
                  <uv-icon
                    name="account"
                    size="24rpx"
                    class="meta-icon"
                  ></uv-icon>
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

                <view class="meta-item" v-if="article.category">
                  <uv-icon
                    name="folder"
                    size="24rpx"
                    class="meta-icon"
                  ></uv-icon>
                  <text class="meta-text">{{ article.category.name }}</text>
                </view>
                <view
                  class="meta-item article-tags"
                  v-if="article.tags && article.tags.length"
                >
                  <uv-tags
                    v-for="(tag, index) in article.tags"
                    :key="tag"
                    :text="tag"
                    :type="getTagType(index)"
                    size="mini"
                  />
                </view>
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
        </main>

        <!-- 底部操作栏 -->
        <view class="bottom-action-bar" v-if="article">
          <view class="action-item" @click="toggleLike">
            <view
              class="action-icon-wrapper"
              :class="{ active: article.isLike }"
            >
              <uv-icon
                name="thumb-up"
                size="36rpx"
                :color="article.isLike ? '#1890ff' : '#595959'"
              ></uv-icon>
            </view>
            <text class="action-text" :class="{ active: article.isLike }">
            </text>
            <text
              class="action-count"
              :class="{ active: article.isLike }"
              v-if="article.likes > 0"
              >{{ article.likes }}</text
            >
          </view>
          <view class="action-item" @click="toggleFavorite">
            <view
              class="action-icon-wrapper"
              :class="{ active: article.isFavorite }"
            >
              <uv-icon
                name="star"
                size="36rpx"
                :color="article.isFavorite ? '#1890ff' : '#595959'"
              ></uv-icon>
            </view>
            <text class="action-text" :class="{ active: article.isFavorite }">
            </text>
            <text
              class="action-count"
              :class="{ active: article.isFavorite }"
              v-if="article.favorite > 0"
              >{{ article.favorite }}</text
            >
          </view>
          <view class="action-item" @click="scrollToComments">
            <view class="action-icon-wrapper">
              <uv-icon name="chat" size="36rpx" color="#595959"></uv-icon>
            </view>

            <text class="action-count" v-if="article.comment > 0">{{
              article.comment
            }}</text>
          </view>
          <view class="action-item" @click="shareArticle">
            <view class="action-icon-wrapper">
              <uv-icon name="share" size="36rpx" color="#595959"></uv-icon>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 评论弹窗 -->
    <uv-popup
      ref="commentsPopup"
      mode="bottom"
      height="80%"
      border-radius="20"
      :safe-area-inset-bottom="true"
      @change="onCommentsPopupChange"
    >
      <view class="comments-modal">
        <view class="comments-modal-header">
          <text class="comments-modal-title"
            >评论 ({{ article?.comment || 0 }})</text
          >
          <uv-icon
            name="close"
            size="40rpx"
            color="#595959"
            @click="closeCommentsModal"
          ></uv-icon>
        </view>

        <view class="comments-modal-content">
          <!-- 发表评论 -->
          <view class="comment-form">
            <!-- 已登录状态：显示评论表单 -->
            <uv-form v-if="store.canComment" @submit="submitComment">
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
          <scroll-view
            class="comments-list"
            scroll-y
            :style="{ height: commentsScrollHeight }"
            @scrolltolower="loadMoreComments"
          >
            <view class="comments-list-inner">
              <CommentItem
                v-for="comment in comments"
                :key="comment.id"
                :comment="comment"
                :article-id="articleId"
                :model-value="comment"
                @update:model-value="updateComment(comment.id, $event)"
                @loginRequired="openLoginDialog"
                @reply="handleReply"
              />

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
          </scroll-view>
        </view>
      </view>
    </uv-popup>
  </view>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { useNewsStore } from "@/stores/index.js";

// uv-ui 组件通过 easycom 自动导入，无需手动导入

// 引入API和组件
import {
  getArticleDetailApi,
  likeArticleApi,
  favoriteArticleApi,
} from "@/api/article/index.js";
import { getCommentsApi, addCommentApi } from "@/api/comment/index.js";
import ArticleCard from "../../components/article/ArticleCard.vue";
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
const articleId = ref(null);
const commentsPopup = ref(null);
const commentsScrollHeight = ref("400px"); // 评论列表滚动区域高度

// 获取标签类型
const getTagType = (index) => {
  const types = ["success", "info", "warning", "danger"];
  return types[index % 4];
};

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

// 打开评论弹窗
const scrollToComments = () => {
  if (commentsPopup.value) {
    commentsPopup.value.open("bottom");
    // 如果还没有加载评论，则加载
    if (comments.value.length === 0) {
      getComments();
    }
  }
};

// 关闭评论弹窗
const closeCommentsModal = () => {
  if (commentsPopup.value) {
    commentsPopup.value.close();
  }
};

// 弹窗状态改变
const onCommentsPopupChange = (e) => {
  console.log("弹窗状态改变：", e);
  // 弹窗打开时，如果还没有加载评论，则加载
  if (e && comments.value.length === 0) {
    getComments();
  }
  // 弹窗打开时，计算滚动区域高度
  if (e) {
    // 延迟一下，确保弹窗已经渲染
    setTimeout(() => {
      // 先获取系统信息，确定弹窗总高度（屏幕80%）
      uni.getSystemInfo({
        success: (res) => {
          // 弹窗高度为屏幕的80%
          const modalHeight = res.windowHeight * 0.9;

          // 使用 createSelectorQuery 获取实际元素高度
          const query = uni.createSelectorQuery();
          query.select(".comments-modal-header").boundingClientRect();
          query.select(".comment-form").boundingClientRect();
          query.exec((results) => {
            // results[0] 是头部，results[1] 是表单
            const headerHeight =
              results[0] && results[0].height ? results[0].height : 100;
            const formHeight =
              results[1] && results[1].height ? results[1].height : 220;

            // 计算滚动区域高度（弹窗总高度 - 头部 - 表单）
            const scrollHeight = modalHeight - headerHeight - formHeight;
            commentsScrollHeight.value = `${Math.max(scrollHeight, 200)}px`;

            console.log("弹窗高度计算:", {
              屏幕高度: res.windowHeight,
              弹窗高度: modalHeight,
              头部高度: headerHeight,
              表单高度: formHeight,
              滚动区域高度: commentsScrollHeight.value,
            });
          });
        },
      });
    }, 300); // 延迟确保渲染完成
  }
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
    // 刷新文章详情以更新评论数
    await getArticleDetail();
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
    // 刷新文章详情以更新评论数
    await getArticleDetail();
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
  if (!article.value) return;

  // 微信小程序分享
  // #ifdef MP-WEIXIN
  uni.showShareMenu({
    withShareTicket: true,
    menus: ["shareAppMessage", "shareTimeline"],
  });
  // #endif

  // H5和其他平台分享
  // #ifdef H5
  if (navigator.share) {
    navigator
      .share({
        title: article.value.title,
        text: article.value.summary || article.value.aiDescribe || "",
        url: window.location.href,
      })
      .then(() => {
        uni.showToast({ title: "分享成功", icon: "success" });
      })
      .catch(() => {
        // 用户取消分享或出错
      });
  } else {
    // 复制链接
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        uni.showToast({ title: "链接已复制到剪贴板", icon: "success" });
      });
    } else {
      // 降级方案：提示用户手动复制
      uni.showModal({
        title: "分享文章",
        content: `文章标题：${article.value.title}\n\n请复制链接：${url}`,
        showCancel: false,
      });
    }
  }
  // #endif

  // APP分享
  // #ifdef APP-PLUS
  plus.share.sendWithSystem(
    {
      type: "text",
      content: `${article.value.title}\n${article.value.summary || ""}`,
    },
    () => {
      uni.showToast({ title: "分享成功", icon: "success" });
    },
    () => {
      // 取消分享
    }
  );
  // #endif

  // 其他平台默认提示
  // #ifndef MP-WEIXIN || H5 || APP-PLUS
  uni.showToast({
    title: "分享功能开发中",
    icon: "none",
  });
  // #endif
};

// 格式化时间：只显示日期（YYYY-MM-DD）
const formatTime = (time) => {
  if (!time) return "";
  // 处理格式 "YYYY-MM-DD HH:mm:ss"，提取日期部分
  if (typeof time === "string") {
    // 如果包含空格，取空格前的部分（日期部分）
    const datePart = time.split(" ")[0];
    return datePart;
  }
  // 如果是 Date 对象或其他格式，转换为日期字符串
  const date = new Date(time);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// 更新评论数据
const updateComment = (commentId, updatedComment) => {
  const index = comments.value.findIndex((comment) => comment.id === commentId);
  if (index !== -1) comments.value[index] = updatedComment;
};

// 获取评论数据
const getComments = async (isLoadMore = false) => {
  if (!articleId.value) return;

  loadingComments.value = true;
  try {
    const commentList = await getCommentsApi({
      articleId: articleId.value,
      pageNum: currentPage.value,
      pageSize: pageSize.value,
    });

    // 处理评论数据，确保每个评论及其子评论都有 articleId
    const newComments = (commentList.data.records || []).map((comment) => {
      // 确保主评论有 articleId
      const processedComment = {
        ...comment,
        articleId: parseInt(articleId.value),
      };

      // 递归处理子评论，确保每个子评论也有 articleId
      if (
        processedComment.children &&
        Array.isArray(processedComment.children)
      ) {
        processedComment.children = processedComment.children.map((child) => ({
          ...child,
          articleId: child.articleId || parseInt(articleId.value),
        }));
      }

      return processedComment;
    });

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

// 页面加载
onLoad((options) => {
  articleId.value = options.id;
  getArticleDetail();
});

// 页面挂载
onMounted(async () => {
  // 不再自动加载评论，等用户点击评论按钮时再加载
});

// 页面卸载
onUnmounted(() => {
  // 移除监听（UniApp会自动清理，这里做兼容处理）
});

// 监听弹窗打开，自动加载评论
watch(
  () => showCommentsModal.value,
  async (newValue) => {
    if (newValue && comments.value.length === 0) {
      await getComments();
    }
  }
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
    padding: 24rpx 0;
    padding-bottom: calc(24rpx + 120rpx + env(safe-area-inset-bottom));
  }

  .content-layout {
    display: block;
  }

  .article-content {
    background-color: var(--bg-primary);
    border-radius: 24rpx;
    padding: 48rpx;
    margin-bottom: 32rpx;
    box-shadow: var(--shadow-sm);

    .article-header {
      margin-bottom: 32rpx;

      .article-title {
        font-size: 48rpx;
        font-weight: var(--font-weight-bold);
        color: var(--text-primary);
        margin: 0 0 32rpx 0;
        line-height: 1.4;
        display: block;
      }

      .article-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 32rpx;
        margin-bottom: 24rpx;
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

          &.article-tags {
            gap: 8rpx;
            flex-wrap: wrap;

            ::v-deep .uv-tag {
              font-size: 18rpx !important;
              padding: 2rpx 8rpx !important;
              height: auto !important;
              line-height: 1.2 !important;
              transform: scale(0.75);
            }
          }
        }
      }
    }

    .article-summary {
      background-color: var(--bg-secondary);
      padding: 32rpx;
      border-radius: 16rpx;
      margin-bottom: 32rpx;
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
      margin-bottom: 32rpx;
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
        margin: 48rpx 0 24rpx 0;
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
        margin-bottom: 24rpx;
        word-wrap: break-word;
      }

      ::v-deep img {
        max-width: 100%;
        height: auto;
        border-radius: 16rpx;
        margin: 24rpx 0;
        display: block;
      }

      ::v-deep blockquote {
        border-left: 8rpx solid var(--primary-color);
        padding-left: 32rpx;
        margin: 24rpx 0;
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
        padding: 24rpx;
        border-radius: 16rpx;
        overflow-x: auto;
        margin: 24rpx 0;
        word-wrap: break-word;

        code {
          background: none;
          padding: 0;
        }
      }

      ::v-deep table {
        width: 100%;
        border-collapse: collapse;
        margin: 24rpx 0;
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
        margin: 24rpx 0;
        padding-left: 48rpx;
      }

      ::v-deep li {
        margin-bottom: 12rpx;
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
    padding: 48rpx;
    margin-bottom: 32rpx;

    .section-title {
      font-size: 40rpx;
      font-weight: var(--font-weight-bold);
      color: var(--text-primary);
      margin: 0 0 32rpx 0;
      display: block;
    }

    .related-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300rpx, 1fr));
      gap: 32rpx;
    }
  }

  .comments-modal {
    display: flex;
    flex-direction: column;
    height: 100%;
    background-color: var(--bg-primary);

    .comments-modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24rpx 32rpx;
      border-bottom: 2rpx solid var(--border-light);
      flex-shrink: 0;

      .comments-modal-title {
        font-size: 40rpx;
        font-weight: var(--font-weight-bold);
        color: var(--text-primary);
      }
    }

    .comments-modal-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      overflow: hidden;

      .comment-form {
        padding: 24rpx 32rpx;
        border-bottom: 2rpx solid var(--border-light);
        flex-shrink: 0;
      }

      .comments-list {
        width: 100%;
        // 高度通过 :style 动态设置，不在这里设置
        box-sizing: border-box;
      }

      .comments-list-inner {
        padding: 24rpx 32rpx;
        padding-bottom: 32rpx;
        // 内部容器设置 padding，不影响 scroll-view 的高度计算
      }

      .comments-loading {
        padding: 32rpx;
      }

      .no-more-comments {
        margin-top: 48rpx;
        margin-bottom: 32rpx;

        .divider-text {
          color: var(--text-tertiary);
          font-size: 28rpx;
        }
      }
    }
  }
}

.bottom-action-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 20rpx 32rpx;
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
  background: var(--bg-primary);
  border-top: 2rpx solid var(--border-light);
  box-shadow: 0 -4rpx 12rpx rgba(0, 0, 0, 0.05);
  z-index: 100;

  .action-item {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 12rpx;
    flex: 1;
    cursor: pointer;
    transition: all 0.3s ease;

    .action-icon-wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 64rpx;
      height: 64rpx;
      border-radius: 50%;
      background: var(--bg-secondary);
      transition: all 0.3s ease;

      &.active {
        background: rgba(24, 144, 255, 0.1);
      }
    }

    .action-text {
      font-size: 28rpx;
      color: var(--text-secondary);
      transition: color 0.3s ease;
      white-space: nowrap;

      &.active {
        color: var(--primary-color);
        font-weight: var(--font-weight-medium);
      }
    }

    .action-count {
      font-size: 28rpx;
      color: var(--text-secondary);
      font-weight: var(--font-weight-medium);

      &.active {
        color: var(--primary-color);
      }
    }

    &:active {
      .action-icon-wrapper {
        transform: scale(0.9);
      }
    }
  }
}
</style>
