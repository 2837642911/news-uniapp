<template>
  <view class="comment-item" :class="{ 'reply-comment': isReply }">
    <!-- 评论主体：头像+内容+操作 -->
    <view class="comment-main">
      <view class="comment-avatar" :class="{ small: isReply }">
        <image
          v-if="comment.avatar"
          :src="comment.avatar"
          class="avatar-img"
          mode="aspectFill"
        />
        <view v-else class="avatar-placeholder">
          <text>{{ (comment.nickname || "用").charAt(0) }}</text>
        </view>
      </view>

      <view class="comment-content">
        <!-- 评论头部：作者+时间+回复信息 -->
        <view class="comment-header">
          <view class="comment-author-info">
            <text class="comment-author">{{
              comment.nickname || "匿名用户"
            }}</text>
            <text v-if="comment.replyNickname" class="reply-prefix">
              回复 @{{ comment.replyNickname }}
            </text>
          </view>
          <view class="comment-time-container">
            <!-- 主评论：置顶标签在时间左边 -->
            <text v-if="!isReply && comment.isStick === 1" class="stick-tag"
              >置顶</text
            >
            <text class="comment-time">{{
              formatTime(comment.createTime)
            }}</text>
          </view>
        </view>

        <!-- 评论文本和回复按钮 -->
        <view class="comment-text-container">
          <view class="comment-text">
            {{ comment.content }}
          </view>
          <view class="comment-actions" v-if="isLoggedIn && comment.articleId">
            <view class="reply-btn" @click="handleReplyClick">
              <text>回复</text>
            </view>
          </view>
        </view>

        <!-- 回复表单 -->
        <view class="reply-form" v-if="showReplyForm">
          <textarea
            v-model="replyForm.content"
            class="reply-input"
            :placeholder="`回复 @${comment.nickname || '匿名用户'}...`"
            :maxlength="200"
            :auto-height="true"
          />
          <view class="reply-form-actions">
            <view class="cancel-btn" @click="cancelReply">
              <text>取消</text>
            </view>
            <view
              class="submit-btn"
              @click="submitReply"
              :class="{
                disabled: submittingReply || !replyForm.content.trim(),
              }"
            >
              <text>{{ submittingReply ? "提交中..." : "提交" }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 子评论列表：递归渲染 -->
    <view
      class="comment-replies"
      v-if="
        comment.children &&
        Array.isArray(comment.children) &&
        comment.children.length
      "
    >
      <CommentItem
        v-for="childComment in comment.children"
        :key="childComment.id"
        :comment="childComment"
        :is-reply="true"
        :article-id="childComment.articleId || props.articleId"
        @reply="
          (replyId, content, replyNickname, replyUserId) =>
            handleChildReply(replyId, content, replyNickname, replyUserId)
        "
        @loginRequired="$emit('loginRequired')"
      />
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";

const props = defineProps({
  comment: {
    type: Object,
    required: true,
    default: () => ({
      id: 0,
      articleId: 0,
      parentId: 0,
      userId: 0,
      nickname: "",
      avatar: "",
      replyNickname: "",
      content: "",
      isStick: 0,
      createTime: "",
      children: [],
    }),
  },
  isReply: {
    type: Boolean,
    default: false,
  },
  articleId: {
    type: [Number, String],
    default: null,
  },
});

const emit = defineEmits(["reply", "loginRequired"]);

// 组件状态
const showReplyForm = ref(false);
const submittingReply = ref(false);
const replyForm = ref({ content: "" });

// 登录状态
const isLoggedIn = computed(() => {
  const token = uni.getStorageSync("news_token");
  return !!token;
});

// 点击回复按钮
const handleReplyClick = () => {
  if (!isLoggedIn.value) {
    emit("loginRequired");
    return;
  }
  replyForm.value.content = "";
  showReplyForm.value = true;
};

// 取消回复
const cancelReply = () => {
  showReplyForm.value = false;
  replyForm.value.content = "";
};

// 提交回复
const submitReply = async () => {
  const content = replyForm.value.content.trim();
  if (!content) {
    uni.showToast({
      title: "请输入回复内容",
      icon: "none",
    });
    return;
  }

  submittingReply.value = true;
  try {
    // 与 news-web 保持一致：如果 parentId 为 null 或 0，则使用当前评论的 id 作为 parentId
    const parentId =
      props.comment.parentId === null || props.comment.parentId === 0
        ? props.comment.id
        : props.comment.parentId;

    // 触发父组件的回复事件，传递 4 个独立参数（与 news-web 保持一致）
    emit(
      "reply",
      parentId,
      content,
      props.comment.nickname,
      props.comment.userId
    );

    // 关闭表单并清空
    showReplyForm.value = false;
    replyForm.value.content = "";
  } catch (error) {
    console.error("回复失败:", error);
    uni.showToast({
      title: "回复失败",
      icon: "none",
    });
  } finally {
    submittingReply.value = false;
  }
};

// 处理子评论的回复事件（与 news-web 保持一致）
const handleChildReply = (replyId, content, replyNickname, replyUserId) => {
  emit("reply", replyId, content, replyNickname, replyUserId);
};

// 格式化时间
const formatTime = (time) => {
  if (!time) return "";
  const date = new Date(time);
  return date.toLocaleString("zh-CN");
};
</script>

<style lang="scss" scoped>
.comment-item {
  position: relative;
  margin-bottom: 24rpx;
  padding-bottom: 24rpx;
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
    margin-bottom: 0;
    padding-bottom: 0;
  }

  // 子评论样式
  &.reply-comment {
    margin-bottom: 16rpx;
    padding-bottom: 16rpx;
    border-bottom: 1px dashed #e0e0e0;

    &:last-child {
      border-bottom: none;
      margin-bottom: 0;
      padding-bottom: 0;
    }

    .comment-avatar.small {
      width: 60rpx;
      height: 60rpx;

      .avatar-placeholder {
        font-size: 24rpx;
      }
    }

    .comment-text {
      font-size: 26rpx;
    }
  }

  // 评论主体容器
  .comment-main {
    display: flex;
    align-items: flex-start;
    gap: 20rpx;
  }

  // 头像容器
  .comment-avatar {
    flex-shrink: 0;
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    overflow: hidden;
    background-color: #f0f0f0;

    .avatar-img {
      width: 100%;
      height: 100%;
    }

    .avatar-placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #1677ff;
      color: #fff;
      font-size: 32rpx;
      font-weight: bold;
    }
  }

  // 评论内容区
  .comment-content {
    flex: 1;
    min-width: 0;

    // 头部：作者+时间+回复信息
    .comment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16rpx;

      .comment-time-container {
        display: flex;
        align-items: center;
        flex-shrink: 0;
      }

      .comment-author-info {
        display: flex;
        align-items: center;
        gap: 12rpx;
        flex: 1;
        min-width: 0;

        .comment-author {
          font-size: 28rpx;
          font-weight: bold;
          color: #1a1a1a;
        }

        .reply-prefix {
          font-size: 24rpx;
          color: #1677ff;
          background-color: rgba(22, 119, 255, 0.1);
          padding: 4rpx 12rpx;
          border-radius: 4rpx;
        }
      }

      .stick-tag {
        padding: 4rpx 12rpx;
        background-color: #1677ff;
        color: #fff;
        font-size: 20rpx;
        border-radius: 4rpx;
        font-weight: 500;
        margin-right: 12rpx;
      }

      .comment-time {
        font-size: 24rpx;
        color: #999;
      }
    }

    // 文本容器：包含文本和操作按钮
    .comment-text-container {
      display: flex;
      align-items: flex-start;
      gap: 20rpx;
      margin-bottom: 16rpx;
    }

    // 文本区
    .comment-text {
      flex: 1;
      font-size: 28rpx;
      line-height: 1.6;
      color: #333;
      word-wrap: break-word;
      word-break: break-all;
      overflow-wrap: break-word;
      white-space: normal;
    }

    // 操作按钮区
    .comment-actions {
      flex-shrink: 0;

      .reply-btn {
        display: inline-block;
        padding: 8rpx 20rpx;
        background-color: #67c23a;
        color: #fff;
        border-radius: 8rpx;
        font-size: 24rpx;
      }
    }

    // 回复表单样式
    .reply-form {
      margin-top: 20rpx;
      padding: 20rpx;
      background-color: #f7f9fc;
      border-radius: 12rpx;

      .reply-input {
        width: 100%;
        min-height: 120rpx;
        padding: 16rpx;
        background-color: #fff;
        border: 1px solid #e0e0e0;
        border-radius: 8rpx;
        font-size: 26rpx;
        line-height: 1.6;
        box-sizing: border-box;
        margin-bottom: 16rpx;
      }

      .reply-form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 20rpx;

        .cancel-btn {
          padding: 12rpx 30rpx;
          background-color: #f0f0f0;
          color: #666;
          border-radius: 8rpx;
          font-size: 24rpx;
        }

        .submit-btn {
          padding: 12rpx 30rpx;
          background-color: #1677ff;
          color: #fff;
          border-radius: 8rpx;
          font-size: 24rpx;

          &.disabled {
            background-color: #d9d9d9;
            color: #999;
          }
        }
      }
    }
  }

  // 子评论容器：缩进+左侧边框
  .comment-replies {
    margin-left: 100rpx;
    margin-top: 20rpx;
    padding-left: 20rpx;
    border-left: 2px solid #f0f0f0;
  }
}
</style>
