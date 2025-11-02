<template>
  <div class="feedback-page">
    <div class="container">
      <div class="content-layout">
        <!-- 左侧内容 -->
        <main class="main-column">
          <!-- 页面头部 -->
          <section class="page-header">
            <h1 class="page-title">意见反馈</h1>
            <p class="page-description">您的建议是我们改进的动力</p>
          </section>

          <!-- 反馈表单 -->
          <section class="feedback-form">
            <el-form
              ref="formRef"
              :model="form"
              :rules="rules"
              label-width="100px"
              @submit.prevent="submitFeedback"
            >
              <el-form-item label="反馈类型" prop="type">
                <el-select v-model="form.type" placeholder="请选择反馈类型">
                  <el-option label="功能建议" value="功能建议" />
                  <el-option label="问题反馈" value="问题反馈" />
                  <el-option label="界面优化" value="界面优化" />
                  <el-option label="其他" value="其他" />
                </el-select>
              </el-form-item>

              <el-form-item label="反馈内容" prop="content">
                <el-input
                  v-model="form.content"
                  type="textarea"
                  :rows="6"
                  placeholder="请详细描述您的建议或问题..."
                  maxlength="1000"
                  show-word-limit
                />
              </el-form-item>

              <el-form-item label="联系方式" prop="email">
                <el-input v-model="form.email" placeholder="请输入您的邮箱（可选）" />
                <div class="form-tip">留下联系方式，我们会在处理完成后通知您</div>
              </el-form-item>

              <el-form-item label="截图" prop="screenshots">
                <el-upload
                  v-model:file-list="form.screenshots"
                  action="#"
                  list-type="picture-card"
                  :auto-upload="false"
                  :limit="3"
                  accept="image/*"
                >
                  <el-icon><Plus /></el-icon>
                </el-upload>
                <div class="form-tip">可以上传相关截图，最多3张</div>
              </el-form-item>

              <el-form-item>
                <el-button
                  type="primary"
                  size="large"
                  @click="submitFeedback"
                  :loading="submitting"
                >
                  {{ submitting ? "提交中..." : "提交反馈" }}
                </el-button>
                <el-button size="large" @click="resetForm"> 重置 </el-button>
              </el-form-item>
            </el-form>
          </section>

          <!-- 反馈历史 -->
          <section class="feedback-history" v-if="feedbackList.length">
            <h3 class="section-title">我的反馈</h3>
            <div class="feedback-list">
              <div v-for="feedback in feedbackList" :key="feedback.id" class="feedback-item">
                <div class="feedback-header">
                  <div class="feedback-type">
                    <el-tag :type="getStatusType(feedback.status)">
                      {{ feedback.type }}
                    </el-tag>
                  </div>
                  <div class="feedback-time">
                    {{ formatTime(feedback.createTime) }}
                  </div>
                </div>

                <div class="feedback-content">
                  {{ feedback.content }}
                </div>

                <div class="feedback-status">
                  <span class="status-label">状态：</span>
                  <el-tag :type="getStatusType(feedback.status)">
                    {{ getStatusText(feedback.status) }}
                  </el-tag>
                </div>

                <div class="feedback-reply" v-if="feedback.reply">
                  <div class="reply-label">管理员回复：</div>
                  <div class="reply-content">{{ feedback.reply }}</div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <!-- 右侧边栏 -->
        <aside class="sidebar-column">
          <Sidebar />
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";

import Sidebar from "@/components/Layout/Sidebar.vue";

const formRef = ref();
const submitting = ref(false);
const feedbackList = ref([]);

const form = reactive({
  type: "",
  content: "",
  email: "",
  screenshots: [],
});

const rules = {
  type: [{ required: true, message: "请选择反馈类型", trigger: "change" }],
  content: [
    { required: true, message: "请输入反馈内容", trigger: "blur" },
    { min: 10, message: "反馈内容至少10个字符", trigger: "blur" },
  ],
  email: [{ type: "email", message: "请输入正确的邮箱地址", trigger: "blur" }],
};

// 提交反馈
const submitFeedback = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    submitting.value = true;

    const feedbackData = {
      type: form.type,
      content: form.content,
      email: form.email,
    };

    // const result = await feedbackAPI.submit(feedbackData);

    ElMessage.success("反馈提交成功，感谢您的建议！");
    resetForm();

    // 刷新反馈列表
    getFeedbackList();
  } catch (error) {
    console.error("提交反馈失败:", error);
    ElMessage.error("提交失败，请重试");
  } finally {
    submitting.value = false;
  }
};

// 重置表单
const resetForm = () => {
  if (!formRef.value) return;

  formRef.value.resetFields();
  form.screenshots = [];
};

// 获取反馈列表
const getFeedbackList = async () => {
  try {
    // const data = await feedbackAPI.getList();
    feedbackList.value = data;
  } catch (error) {
    console.error("获取反馈列表失败:", error);
  }
};

// 获取状态类型
const getStatusType = (status) => {
  const typeMap = {
    pending: "warning",
    processed: "success",
    rejected: "danger",
  };
  return typeMap[status] || "info";
};

// 获取状态文本
const getStatusText = (status) => {
  const textMap = {
    pending: "处理中",
    processed: "已处理",
    rejected: "已拒绝",
  };
  return textMap[status] || "未知";
};

// 格式化时间
const formatTime = (time) => {
  const date = new Date(time);
  return date.toLocaleString("zh-CN");
};

onMounted(() => {
  getFeedbackList();
});
</script>

<style scoped lang="scss">
.feedback-page {
  .content-layout {
    display: grid;
    grid-template-columns: 1fr 300px;
    gap: var(--spacing-xl);

    @media (max-width: 1199px) {
      grid-template-columns: 1fr 250px;
      gap: var(--spacing-lg);
    }

    @media (max-width: 991px) {
      grid-template-columns: 1fr;
      gap: var(--spacing-base);
    }
  }

  .page-header {
    background-color: var(--bg-primary);
    border-radius: 12px;
    padding: var(--spacing-xl);
    margin-bottom: var(--spacing-xl);
    text-align: center;

    .page-title {
      font-size: var(--font-size-xxl);
      font-weight: var(--font-weight-bold);
      color: var(--text-primary);
      margin: 0 0 var(--spacing-sm) 0;
    }

    .page-description {
      color: var(--text-secondary);
      margin: 0;
    }
  }

  .feedback-form {
    background-color: var(--bg-primary);
    border-radius: 12px;
    padding: var(--spacing-xl);
    margin-bottom: var(--spacing-xl);

    .form-tip {
      font-size: var(--font-size-sm);
      color: var(--text-tertiary);
      margin-top: var(--spacing-xs);
    }
  }

  .feedback-history {
    background-color: var(--bg-primary);
    border-radius: 12px;
    padding: var(--spacing-xl);

    .section-title {
      font-size: var(--font-size-xl);
      font-weight: var(--font-weight-bold);
      color: var(--text-primary);
      margin: 0 0 var(--spacing-lg) 0;
    }

    .feedback-list {
      .feedback-item {
        padding: var(--spacing-lg);
        border: 1px solid var(--border-light);
        border-radius: 8px;
        margin-bottom: var(--spacing-base);

        &:last-child {
          margin-bottom: 0;
        }

        .feedback-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--spacing-sm);

          .feedback-time {
            font-size: var(--font-size-sm);
            color: var(--text-tertiary);
          }
        }

        .feedback-content {
          color: var(--text-primary);
          line-height: 1.6;
          margin-bottom: var(--spacing-sm);
        }

        .feedback-status {
          margin-bottom: var(--spacing-sm);

          .status-label {
            font-size: var(--font-size-sm);
            color: var(--text-secondary);
            margin-right: var(--spacing-xs);
          }
        }

        .feedback-reply {
          padding: var(--spacing-base);
          background-color: var(--bg-secondary);
          border-radius: 6px;
          border-left: 3px solid var(--primary-color);

          .reply-label {
            font-size: var(--font-size-sm);
            color: var(--text-secondary);
            margin-bottom: var(--spacing-xs);
          }

          .reply-content {
            color: var(--text-primary);
            line-height: 1.6;
          }
        }
      }
    }
  }
}
</style>
