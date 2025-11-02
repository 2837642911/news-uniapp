<template>
  <div class="comment-item">
    <!-- 评论主体：头像+内容+操作 -->
    <div class="comment-main">
      <div class="comment-avatar">
        <el-avatar :size="isReply ? 32 : 40" :src="comment.avatar">
          {{ comment.nickname?.charAt(0) || '用' }}
        </el-avatar>
      </div>

      <div class="comment-content">
        <!-- 评论头部：作者+时间+回复信息（子评论头像缩小，时间样式统一） -->
        <div class="comment-header">
          <div class="comment-author-info">
            <span class="comment-author">{{ comment.nickname || '匿名用户' }}</span>
            <span v-if="comment.replyNickname" class="reply-prefix">
              回复 @{{ comment.replyNickname }}
            </span>
          </div>
          <div class="comment-time-container">
            <!-- 主评论：置顶标签在时间左边（isStick=1 时显示） -->
            <span v-if="!isReply && comment.isStick === 1" class="stick-tag">置顶</span>
            <span class="comment-time">{{ formatTime(comment.createTime) }}</span>
          </div>
        </div>

        <!-- 评论文本和回复按钮在同一行 -->
        <div class="comment-text-container">
          <div class="comment-text">
            <span v-html="formatCommentContent(comment.content)"/>
          </div>
          <div class="comment-actions">
            <el-button
              type="primary"
              size="small"
              @click="handleReplyClick"
              :disabled="!store.canComment || !comment.articleId"
              class="reply-button"
            >
              <el-icon><ChatDotRound /></el-icon>
              回复
            </el-button>
          </div>
        </div>

        <!-- 回复表单：子评论表单宽度适配缩进 -->
        <div class="reply-form" v-if="showReplyForm">
          <el-form @submit.prevent="submitReply">
            <el-form-item>
              <el-input
                v-model="replyForm.content"
                type="textarea"
                :rows="4"
                :placeholder="`回复 @${comment.nickname || '匿名用户'}...`"
                maxlength="200"
                show-word-limit
                required
              />
            </el-form-item>
            <el-form-item>
              <el-button
                type="primary"
                size="small"
                @click="submitReply"
                :loading="submittingReply"
              >
                提交
              </el-button>
              <el-button
                size="small"
                @click="showReplyForm = false"
                plain
              >
                取消
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </div>

    <!-- 子评论列表：递归渲染（基于后端 children 字段） -->
    <div class="comment-replies" v-if="comment.children && comment.children.length">
      <CommentItem
        v-for="(childComment, index) in comment.children"
        :key="childComment.id"
        :comment="childComment"
        :is-reply="true"
        :model-value="comment"
        @update:model-value="updateChildComment(index, $event)"
        @loginRequired="$emit('loginRequired')"
        @reply="(replyId, content, replyNickname, replyUserId) => $emit('reply', replyId, content, replyNickname, replyUserId)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
// 状态管理（获取当前登录状态、文章ID）
import { useNewsStore } from '@/stores/index.js'
// Element Plus 组件
import { ElMessage, ElAvatar, ElButton, ElIcon, ElForm, ElFormItem, ElInput } from 'element-plus'
import { ChatDotRound } from '@element-plus/icons-vue'
// 接口与工具
import CommentItem from './CommentItem.vue' // 递归子评论组件
import dayjs from 'dayjs' // 时间格式化（需提前安装：npm i dayjs）

// ---------------------- Props 配置：完全对齐后端 CommentListVo ----------------------
const props = defineProps({
  comment: {
    type: Object,
    required: true,
    default: () => ({
      id: 0, // 后端 Integer 类型，默认 0（无意义值）
      articleId: 0, // 关联文章ID（必传，否则无法回复）
      articleTitle: '', // 文章标题（可选显示，当前组件未用）
      parentId: 0, // 父评论ID（0=主评论）
      userId: 0, // 评论用户ID（回复时作为“被回复人ID”）
      nickname: '', // 评论用户昵称
      avatar: '', // 头像地址（为空时显示昵称首字符）
      replyNickname: '', // 回复人昵称（子评论专属）
      content: '', // 评论内容
      isStick: 0, // 是否置顶（1=置顶，0=默认）
      createTime: '', // 后端返回格式：YYYY-MM-DD HH:mm:ss
      children: [] // 子评论列表（后端定义的子评论字段）
    })
  },
  isReply: {
    type: Boolean,
    default: false // 区分“主评论”（false）和“子评论”（true）
  },
  modelValue: {
    type: Object,
    default: () => ({}) // 用于子评论新增后同步父组件状态
  }
})

// 事件派发：同步子评论状态、触发登录弹窗、回复评论
const emit = defineEmits(['update:modelValue', 'loginRequired', 'reply'])
const store = useNewsStore()

// ---------------------- 组件状态 ----------------------
const showReplyForm = ref(false) // 控制回复表单显示/隐藏
const submittingReply = ref(false) // 回复提交loading
const replyForm = ref({ content: '' }) // 回复表单数据

// ---------------------- 监听 v-model：同步子评论状态 ----------------------
// 注释掉这个watch，因为它可能导致无限循环
// watch(
//   () => props.modelValue,
//   (newVal, oldVal) => {
//     // 当父组件通过 v-model 传递新状态时，同步子评论列表
//     if (newVal?.children) {
//       // 添加条件判断，避免无限循环 - 只有当children真正发生变化时才emit
//       const newChildrenStr = JSON.stringify(newVal.children)
//       const oldChildrenStr = JSON.stringify(oldVal?.children)

//       if (newChildrenStr !== oldChildrenStr) {
//         // 通过 emit 通知父组件更新，而不是直接修改 props
//         emit('update:modelValue', {
//           ...props.modelValue,
//           children: newVal.children
//         })
//       }
//     }
//   },
//   { deep: true } // 深度监听数组变化
// )

// ---------------------- 子评论更新方法 ----------------------
const updateChildComment = (index, updatedComment) => {
  // 更新指定索引的子评论
  const updatedChildren = [...(props.comment.children || [])]
  updatedChildren[index] = updatedComment
  emit('update:modelValue', {
    ...props.modelValue,
    children: updatedChildren
  })
}

// ---------------------- 回复功能：参数完全适配后端 ----------------------
const handleReplyClick = () => {
  // 未登录：触发父组件登录弹窗
  if (!store.canComment) {
    emit('loginRequired')
    return
  }
  // 重置表单并显示，不自动添加@nickname
  replyForm.value.content = ''
  showReplyForm.value = true
}

const submitReply = async () => {
  // 内容校验
  const content = replyForm.value.content.trim()
  if (!content) {
    ElMessage.warning('请输入回复内容')
    return
  }

  submittingReply.value = true
  try {
    // 直接使用用户输入的内容，不添加@nickname前缀
    const replyContent = content

    const parentId = props.comment.parentId === null ? props.comment.id : props.comment.parentId

    // 通过 emit 触发父组件的 handleReply 方法，传递parentId、content、replyNickname和replyUserId
    emit('reply', parentId, replyContent, props.comment.nickname, props.comment.userId)

    // 关闭回复表单并清空内容
    showReplyForm.value = false
    replyForm.value.content = ''
  } catch (error) {
    ElMessage.error(error.message || '回复失败，请稍后重试')
    console.error('回复接口错误：', error)
  } finally {
    submittingReply.value = false
  }
}

// ---------------------- 时间格式化：适配后端 YYYY-MM-DD HH:mm:ss ----------------------
const formatTime = (time) => {
  if (!time) return ''
  // 后端返回格式为 "YYYY-MM-DD HH:mm:ss"，转成仅显示日期的 "YYYY-MM-DD"
  return dayjs(time).format('YYYY-MM-DD')
}

// ---------------------- 评论内容格式化：为@nickname添加蓝色样式 ----------------------
const formatCommentContent = (content) => {
  if (!content) return ''
  // 匹配@nickname模式，添加蓝色样式
  return content.replace(/@([^\s]+)/g, '<span class="mention-nickname">@$1</span>')
}
</script>

<style scoped lang="scss">
.comment-item {
  position: relative;
  margin-bottom: 16px;
  padding-left: 8px;
  --spacing-base: 12px;
  --spacing-sm: 8px;
  --text-primary: #333;
  --text-tertiary: #999;
  --text-reply: #409eff; // 回复人昵称颜色
  --bg-stick: #f0f9ff; // 置顶评论背景色
  --border-light: #eee;
  --stick-tag-color: #409eff; // 置顶标签颜色

  // 置顶标签样式（仅主评论显示）
  .stick-tag {
    padding: 2px 6px;
    background-color: #409eff;
    color: #fff;
    font-size: 12px;
    border-radius: 3px;
    font-weight: 500;
    margin-right: 8px;
  }

  // 主评论样式（isReply=false）
  // 置顶主评论背景已移除，置顶标签现在在时间旁边

  // 子评论样式（isReply=true）
  &.reply-comment {
    margin-bottom: var(--spacing-sm);
    padding-bottom: var(--spacing-sm);
    border-bottom: 1px dashed var(--border-light);

    // 最后一条子评论取消下边框
    &:last-child {
      border-bottom: none;
    }


    .comment-avatar {
      .el-avatar {
        width: 32px !important;
        height: 32px !important;
        font-size: 14px !important;
      }
    }

    .comment-text {
      font-size: 13px;
    }
  }

  // 评论主体容器
  .comment-main {
    display: flex;
    align-items: flex-start;
    width: 100%;
    gap: 20px; // 增加头像和内容之间的距离
  }

  // 头像容器
  .comment-avatar {
    flex-shrink: 0; // 头像不压缩
  }

  // 评论内容区
  .comment-content {
    flex: 1; // 内容区占满剩余宽度

    // 头部：作者+时间+回复信息
    .comment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--spacing-sm);

      // 时间容器：包含置顶标签和时间
      .comment-time-container {
        display: flex;
        align-items: center;
      }

      .comment-author-info {
        display: flex;
        align-items: center;
        gap: 8px;

        .comment-author {
          font-size: 16px;
          font-weight: bold;
          color: var(--text-primary);
        }

        .reply-prefix {
          font-size: 14px;

          color: #409eff;
          background-color: rgba(64, 158, 255, 0.1);
          padding: 2px 6px;
          border-radius: 4px;
        }
      }

      .comment-time {
        font-size: 16px;
        color: var(--text-tertiary);
      }
    }
    .mention-nickname {
      color: #409eff;
      font-weight: 500;
      cursor: pointer;

      &:hover {
        color: #66b1ff;
        text-decoration: underline;
      }
    }

    // 文本容器：包含文本和操作按钮
    .comment-text-container {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: var(--spacing-base);
    }

    // 文本区
    .comment-text {
      font-size: 18px;
      line-height: 1.6;
      color: var(--text-primary);
      flex: 1; // 文本占满剩余空间

      .reply-prefix {
        color: var(--text-reply);
        margin-right: 4px;
        font-size: 13px;
      }

      // @nickname 蓝色样式 - 使用 :deep() 穿透 scoped 样式
      :deep(.mention-nickname) {
        color: #409eff;
        font-weight: 500;
        cursor: pointer;
        &:hover {
          color: #66b1ff;
          text-decoration: underline;
        }
      }
    }

    // 操作按钮区
    .comment-actions {
      flex-shrink: 0; // 按钮区不压缩

      // 回复按钮样式
      .reply-button {
        background-color: #67c23a !important;
        border-color: #67c23a !important;
        color: #fff !important;
        font-size: 12px;
        padding: 4px 12px;
        height: 28px;

        &:hover {
          background-color: #85ce61 !important;
          border-color: #85ce61 !important;
        }

        &:disabled {
          background-color: #c0c4cc !important;
          border-color: #c0c4cc !important;
          color: #fff !important;
        }

        .el-icon {
          font-size: 12px;
          margin-right: 4px;
        }
      }
    }


    // 回复表单样式
    .reply-form {
      margin-top: var(--spacing-base);
      padding: var(--spacing-base);
      background-color: #fafafa;
      border-radius: 6px;

      .el-input {
        font-size: 13px;
        margin-bottom: 8px;

        textarea {
          resize: none;
          min-height: 80px;
        }
      }

      .el-button {
        font-size: 12px;
        padding: 4px 12px;

        &.el-button--primary {
          background-color: #67c23a !important;
          border-color: #67c23a !important;

          &:hover {
            background-color: #85ce61 !important;
            border-color: #85ce61 !important;
          }
        }
      }
    }
  }

  // 子评论容器：缩进+左侧边框
  .comment-replies {
    margin-left: calc(32px + var(--spacing-sm)); // 子评论缩进（头像宽度+间距）
    margin-top: var(--spacing-sm);
    padding-left: var(--spacing-base);
    border-left: 1px solid var(--border-light); // 左侧边框区分层级
  }
}

// 动态添加子评论样式（基于 isReply 属性）
:deep(.comment-item) {
  &[data-is-reply="true"] {
    @extend .comment-item, .reply-comment;
  }
  &[data-is-reply="false"] {
    @extend .comment-item;
    &[data-is-stick="1"] {
      @extend .comment-item;
    }
  }
}
</style>
<!-- 在原 style 标签外新增一个无 scoped 的 style -->
<style lang="scss">
.comment-item .comment-text .mention-nickname {
  color: #409eff;
  font-weight: 500;
  cursor: pointer;
  &:hover { color: #66b1ff; text-decoration: underline; }
}
</style>
