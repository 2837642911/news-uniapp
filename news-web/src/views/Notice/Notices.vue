<template>
  <div class="notices-page">
    <div class="container">
      <div class="content-layout">
        <!-- 左侧内容 -->
        <main class="main-column">
          <!-- 页面头部 -->
          <section class="page-header">
            <h1 class="page-title">公告通知</h1>
            <p class="page-description">重要通知和公告信息</p>
          </section>

          <!-- 公告列表 -->
          <section class="notices-section">
            <div class="notices-list">
              <div
                v-for="notice in notices"
                :key="notice.id"
                class="notice-item"
                @click="goToNoticeDetail(notice.id)"
              >
                <!-- 左侧内容区域 -->
                <div class="notice-content">
                  <div class="content-text">
                    {{ filterContent(notice.content) }}
                  </div>
                </div>

                <!-- 右侧时间区域 -->
                <div class="notice-time">
                  {{ formatTime(notice.createTime) }}
                </div>
              </div>
            </div>

            <!-- 分页组件 -->
            <el-pagination
              v-model:current-page="currentPage"
              v-model:page-size="pageSize"
              :total="total"
              :page-sizes="[5, 10, 20, 50]"
              layout="total, sizes, prev, pager, next, jumper"
              class="pagination"
              @current-change="handlePageChange"
              @size-change="handleSizeChange"
            />

            <!-- 空状态 -->
            <div v-if="!loading && notices.length === 0" class="empty-state">
              <el-empty description="暂无公告" />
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
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import dayjs from "dayjs";

import Sidebar from "@/components/Layout/Sidebar.vue";
import { getNoticeApi } from "@/api/notice/index.js";

const router = useRouter();

const notices = ref([]);
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 获取公告列表
const getNotices = async (page = 1) => {
  if (loading.value) return;

  loading.value = true;
  try {
    const res = await getNoticeApi({
      pageNum: page,
      pageSize: pageSize.value,
    });
    if (res.code === 200) {
      notices.value = res.data.records || res.data || [];
      total.value = res.data.total || notices.value.length;
      currentPage.value = page;
    }
  } catch (err) {
    // 错误处理
  } finally {
    loading.value = false;
  }
};

// 分页事件处理
const handlePageChange = (page) => {
  getNotices(page);
};

const handleSizeChange = (size) => {
  pageSize.value = size;
  getNotices(1);
};

// 跳转到公告详情
const goToNoticeDetail = (id) => {
  router.push(`/notice/${id}`);
};

// 内容过滤函数 - 处理HTML标签和特殊字符
const filterContent = (content) => {
  if (!content) return "";

  // 移除HTML标签
  let filtered = content.replace(/<[^>]*>/g, "");

  // 移除多余的空白字符
  filtered = filtered.replace(/\s+/g, " ").trim();

  // 限制长度，超过50个字符显示省略号
  if (filtered.length > 50) {
    filtered = filtered.substring(0, 50) + "...";
  }

  return filtered;
};

// 使用day.js格式化时间到日
const formatTime = (time) => {
  if (!time) return "";
  return dayjs(time).format("YYYY-MM-DD");
};

onMounted(() => {
  getNotices(1);
});
</script>

<style scoped lang="scss">
/* 页面外层容器 - 控制整体背景和布局 */
.notices-page {
  width: 100%;
  min-height: 100vh;
  background-color: #f9fafb; /* 浅灰背景，提升页面呼吸感 */
  padding: 24px 0; /* 上下留白，避免内容贴边 */
  margin-bottom: 16px;
  box-sizing: border-box;
  overflow-x: hidden;
}

/* 内容容器 - 控制页面最大宽度和居中 */
.container {
  max-width: 1200px; /* 固定最大宽度，避免大屏下内容过宽 */
  margin: 0 auto; /* 水平居中 */
  padding: 0 16px; /* 小屏幕左右留白 */
  box-sizing: border-box;
  width: 100%;

  @media (max-width: 768px) {
    padding: 0;
    max-width: 100%;
    overflow-x: hidden;
  }
}

/* 内容布局 - 主列与侧边栏容器（侧边栏样式不处理，仅控制主列占比） */
.content-layout {
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 24px; /* 主列与侧边栏间距 */
  max-width: 1200px;
  margin: 0 auto;
  padding: 0;
  box-sizing: border-box;
  width: 100%;

  @media (max-width: 1199px) {
    grid-template-columns: 1fr 300px;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 0;
    padding: var(--spacing-sm) var(--spacing-sm) 0;
    max-width: 100%;
  }
}

/* 主内容列 - 核心公告区域 */
.main-column {
  min-width: 0; /* 解决grid子元素溢出问题 */
  width: 100%;
  box-sizing: border-box;
  overflow-x: hidden;
}

/* 页面头部 - 标题与描述区域 */
.page-header {
  margin-left: 16px;
  margin-bottom: 28px; /* 与下方公告列表拉开距离 */
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937; /* 深灰黑色，标题醒目 */
  margin: 0 0 8px; /* 仅底部留白 */
}

.page-description {
  font-size: 14px;
  color: #6b7280; /* 浅灰色，次要文本弱化处理 */
  margin: 0;
}

/* 公告列表区域 - 包含列表、分页、空状态 */
.notices-section {
  width: 100%;
  max-width: 100%;
  background-color: #ffffff; /* 白色背景，突出公告内容 */
  border-radius: 8px; /* 轻微圆角，柔和视觉 */
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1); /* 浅阴影，提升层次感 */
  padding: 24px;
  box-sizing: border-box;
  overflow-x: hidden;
}

/* 公告列表容器 */
.notices-list {
  display: flex;
  flex-direction: column;
  gap: 8px; /* 公告项之间的间距 */
  margin-bottom: 24px; /* 与分页组件拉开距离 */
}

/* 单个公告项 - 可点击区域 */
.notice-item {
  display: flex;
  justify-content: space-between; /* 内容左、时间右 */
  align-items: flex-start; /* 顶部对齐，避免内容不一致时错位 */
  padding: 16px;
  border-radius: 6px;
  cursor: pointer; /* 鼠标悬浮变指针，提示可点击 */
  transition: background-color 0.2s ease; /*  hover过渡，提升交互感 */
  border: 1px solid #f3f4f6; /* 浅边框，区分每个公告项 */
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
}

/* 公告项 hover 效果 */
.notice-item:hover {
  background-color: #f9fafb; /* 浅灰背景，hover时明显反馈 */
  border-color: #e5e7eb;
}

/* 公告内容区域 - 左侧文本 */
.notice-content {
  flex: 1; /* 占满左侧宽度，挤压时间区域 */
  min-width: 0; /* 解决文本溢出问题 */
  max-width: 100%;
  box-sizing: border-box;
}

.content-text {
  font-size: 14px;
  color: #111827;
  font-weight: 500;
  line-height: 1.5; /* 行高优化，提升多行文本质感 */
  white-space: nowrap; /* 强制单行显示（避免多行导致高度不一致） */
  overflow: hidden; /* 隐藏溢出文本 */
  text-overflow: ellipsis; /* 溢出显示省略号 */
  word-break: break-word;
  max-width: 100%;
  box-sizing: border-box;
}

/* 公告时间区域 - 右侧时间 */
.notice-time {
  font-size: 12px;
  color: #9ca3af; /* 更浅的灰色，时间作为次要信息 */
  min-width: 100px; /* 固定最小宽度，避免时间换行 */
  text-align: right; /* 时间右对齐 */
  padding-left: 16px; /* 与内容区拉开距离 */
}

/* 分页组件样式 - 居中显示 */
.pagination {
  display: flex;
  justify-content: center; /* 分页居中 */
  margin-top: 16px; /* 与列表底部间距 */
}

/* 空状态样式 - 暂无公告时的显示 */
.empty-state {
  padding: 64px 0; /* 上下大留白，突出空状态 */
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 响应式适配 - 小屏幕（平板/手机） */
@media (max-width: 768px) {
  .notices-page {
    padding: var(--spacing-sm) 0;
    overflow-x: hidden;
    width: 100%;
  }

  .notices-section {
    padding: 16px; /* 小屏幕减少内边距，节省空间 */
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
    border-radius: 0; /* 移动端移除圆角 */
  }

  .notice-item {
    padding: 12px; /* 小屏幕减少公告项内边距 */
    flex-direction: column; /* 移动端垂直排列 */
    align-items: flex-start;
    gap: 8px;
    width: 100%;
    max-width: 100%;
    box-sizing: border-box;
  }

  .notice-content {
    width: 100%;
    max-width: 100%;
  }

  .content-text {
    white-space: normal; /* 移动端允许换行 */
    word-break: break-word;
    overflow-wrap: break-word;
    display: -webkit-box;
    -webkit-line-clamp: 3; /* 移动端最多显示3行 */
    line-clamp: 3; /* 标准属性，兼容性 */
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .notice-time {
    min-width: auto; /* 移除固定宽度 */
    padding-left: 0;
    text-align: left; /* 移动端左对齐 */
    font-size: 12px;
    width: 100%;
  }

  .page-title {
    font-size: 20px; /* 小屏幕缩小标题字号 */
    word-break: break-word;
  }

  .page-description {
    font-size: 13px;
    word-break: break-word;
  }

  // 移动端分页组件适配
  .pagination {
    width: 100%;
    max-width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    box-sizing: border-box;

    :deep(.el-pagination) {
      width: 100%;
      max-width: 100%;
      justify-content: center;
      flex-wrap: wrap;
      box-sizing: border-box;

      .el-pagination__sizes,
      .el-pagination__total,
      .el-pagination__jump {
        margin: 8px 0;
      }
    }
  }
}
</style>
