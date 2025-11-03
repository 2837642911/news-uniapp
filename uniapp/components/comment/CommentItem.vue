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

        <!-- 查看回复按钮（已注释，评论默认全部渲染） -->
        <!-- <view
          class="view-replies-btn"
          v-if="!isReply && hasReplies"
          @click="toggleReplies"
        >
          <text class="view-replies-text">
            {{ showReplies ? "收起回复" : `查看回复 (${replyCount})` }}
          </text>
          <text class="view-replies-icon" :class="{ expanded: showReplies }">
            ▼
          </text>
        </view> -->
      </view>
    </view>

    <!-- 子评论列表：递归渲染（默认全部渲染） -->
    <view v-if="hasReplies" class="comment-replies">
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
      />
    </view>
  </view>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";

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
// const showReplies = ref(false); // 控制子评论的展开/收起（已注释，评论默认全部渲染）

// 登录状态
const isLoggedIn = computed(() => {
  const token = uni.getStorageSync("news_token");
  return !!token;
});

// 计算是否有子评论
const hasReplies = computed(() => {
  const hasChildren =
    props.comment.children &&
    Array.isArray(props.comment.children) &&
    props.comment.children.length > 0;
  return hasChildren;
});

// 计算子评论数量（已注释，不再使用）
// const replyCount = computed(() => {
//   if (!props.comment.children || !Array.isArray(props.comment.children)) {
//     return 0;
//   }
//   return props.comment.children.length;
// });

// 组件挂载时调试信息（开发阶段使用）
onMounted(() => {
  if (props.comment.children && props.comment.children.length > 0) {
    console.log(
      `CommentItem [${props.comment.id}] - 子评论数量:`,
      props.comment.children.length
    );
  }
});

// 切换子评论的展开/收起（已注释，评论默认全部渲染）
// const toggleReplies = () => {
//   showReplies.value = !showReplies.value;
//   console.log(
//     `切换展开状态: ${showReplies.value}, 子评论数: ${replyCount.value}`
//   );
// };

// 监听子评论变化：如果有新的子评论添加，自动展开显示（已注释，评论默认全部渲染）
// watch(
//   () => props.comment.children?.length || 0,
//   (newLength, oldLength) => {
//     // 当子评论数量增加时（新回复被添加），自动展开
//     // 只在数量确实增加时才展开（排除初始渲染的情况）
//     if (oldLength !== undefined && newLength > oldLength) {
//       if (!showReplies.value && hasReplies.value) {
//         showReplies.value = true;
//       }
//     }
//   },
//   { immediate: false } // 不在初始时执行
// );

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
    // 评论层级处理逻辑：
    // - 如果是主评论（parentId 为 null 或 0），则使用当前评论的 id 作为 parentId
    // - 如果是子评论（parentId 不为 null 且不为 0），则使用子评论的 parentId（即祖父评论）作为 parentId
    //   这样所有孙子级别的评论都会挂载在祖父上，实现扁平化的两级结构
    const parentId =
      props.comment.parentId === null || props.comment.parentId === 0
        ? props.comment.id
        : props.comment.parentId;

    // 触发父组件的回复事件，传递 4 个独立参数（parentId, content, replyNickname, replyUserId）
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

    // 查看回复按钮样式
    .view-replies-btn {
      display: flex;
      align-items: center;
      gap: 8rpx;
      margin-top: 16rpx;
      padding: 12rpx 20rpx;
      background-color: #f7f9fc;
      border-radius: 8rpx;
      cursor: pointer;

      .view-replies-text {
        font-size: 26rpx;
        color: #1677ff;
      }

      .view-replies-icon {
        font-size: 20rpx;
        color: #1677ff;
        transition: transform 0.3s;
        transform: rotate(0deg);

        &.expanded {
          transform: rotate(180deg);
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
