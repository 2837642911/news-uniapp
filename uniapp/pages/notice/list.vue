<template>
  <view class="notice-container">
    <!-- 页面头部 -->
    <view class="page-header">
      <text class="page-title">公告通知</text>
      <text class="page-description">重要通知和公告信息</text>
    </view>

    <!-- 通知列表 -->
    <view class="notices-section" v-if="notices.length > 0">
      <view class="notices-list">
        <view
          v-for="notice in notices"
          :key="notice.id"
          class="notice-item"
          @click="handleNoticeClick(notice.id)"
        >
          <!-- 公告内容 -->
          <!-- 通知内容部分修改 -->
          <view class="notice-content">
            <text class="content-text">{{
              filterContent(notice.content)
            }}</text>
            <!-- 日期区域调整为带图标且左右对齐 -->
            <view class="notice-date-wrapper">
              <text></text>
              <!-- 占位元素，保持左侧对齐 -->
              <view>
                <text class="date-icon">📅</text>
                <text class="notice-date">{{
                  formatTime(notice.createTime)
                }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-else-if="!loading" class="empty-state-wrapper">
      <view class="empty-icon">📋</view>
      <text class="empty-text">暂无公告</text>
    </view>

    <!-- 加载中 -->
    <view v-if="loading" class="loading-indicator">
      <view class="loading-spinner"></view>
      <text>加载中...</text>
    </view>
  </view>

  <!-- TabBar -->
  <TabBar />
</template>

<script setup>
import { ref, onMounted } from "vue";
import { onPullDownRefresh, onReachBottom } from "@dcloudio/uni-app";
import TabBar from "@/components/TabBar.vue";
import { getNoticeApi } from "@/api/notice/index.js";
import { formatDate } from "@/utils/index.js";

// 通知列表
const notices = ref([]);
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 获取通知列表
const fetchNotices = async (page = 1, reset = false) => {
  if (loading.value) return;
  loading.value = true;
  try {
    const response = await getNoticeApi({
      pageNum: page,
      pageSize: pageSize.value,
    });

    if (response.code === 200) {
      const data = response.data || { records: [], total: 0 };
      const records = data.records || data || [];

      if (reset) {
        notices.value = records;
      } else {
        notices.value.push(...records);
      }
      total.value = data.total || records.length;
      currentPage.value = page;
    } else {
      uni.showToast({
        title: response.message || "获取公告列表失败",
        icon: "none",
      });
    }
  } catch (error) {
    console.error("获取通知列表失败:", error);
    uni.showToast({
      title: "加载失败，请稍后重试",
      icon: "none",
    });
  } finally {
    loading.value = false;
  }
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
  return formatDate(time, "YYYY-MM-DD");
};

// 点击通知
const handleNoticeClick = (id) => {
  uni.navigateTo({
    url: `/pages/notice/detail?id=${id}`,
  });
};

// 下拉刷新
onPullDownRefresh(() => {
  currentPage.value = 1;
  fetchNotices(1, true).finally(() => {
    uni.stopPullDownRefresh();
  });
});

// 上拉加载更多
onReachBottom(() => {
  if (notices.value.length < total.value && !loading.value) {
    currentPage.value += 1;
    fetchNotices(currentPage.value, false);
  }
});

// 初始化
onMounted(() => {
  fetchNotices(1, true);
});
</script>

<style lang="scss">
.notice-container {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f7fa; /* 更柔和的背景色 */
  padding-bottom: 100rpx;
  box-sizing: border-box;

  // 页面头部优化
  .page-header {
    padding: 48rpx 56rpx 12rpx; /* 调整内边距，增加顶部呼吸感 */
    background-color: #f5f7fa;
    border-bottom: 1px solid #eee; /* 增加底部分隔线，强化层次 */

    .page-title {
      font-size: 36rpx; /* 调整字号，更符合移动端阅读 */
      font-weight: 600; /* 增加字重，突出标题 */
      color: #1a1a1a;
      display: block;
      margin-bottom: 10rpx;
      margin-left: 0; /* 移除多余左距，保持对齐 */
    }

    .page-description {
      font-size: 26rpx;
      color: #666;
      display: block;
      line-height: 1.4;
    }
  }

  // 通知列表区域优化
  .notices-section {
    padding: 24rpx 30rpx; /* 统一左右边距为30rpx，保持整体对齐 */
    background-color: #f5f7fa;

    .notices-list {
      width: 100%;
      background-color: #fff;
      border-radius: 16rpx; /* 增大圆角，更现代 */
      padding: 12rpx 0; /* 简化内边距，由item自身控制 */
      box-sizing: border-box;
      box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.03); /* 轻微容器阴影 */
    }

    .notice-item {
      background-color: #fff;
      border-radius: 12rpx;
      margin: 0 0 16rpx; /* 移除左右margin，保持与标题对齐 */
      padding: 28rpx 24rpx;
      box-sizing: border-box;
      box-shadow: 0 1rpx 4rpx rgba(0, 0, 0, 0.04); /* 更细腻的item阴影 */
      transition: all 0.15s ease; /* 更快的过渡效果 */
      cursor: pointer;

      &:active {
        background-color: #f8f8f8; /* 更自然的按压色 */
        transform: scale(0.99); /* 轻微缩放，反馈更柔和 */
        box-shadow: 0 1rpx 2rpx rgba(0, 0, 0, 0.02); /* 按压时阴影减弱 */
      }

      &:last-child {
        margin-bottom: 12rpx;
      }

      .notice-content {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 14rpx; /* 使用gap统一间距 */

        .content-text {
          font-size: 28rpx; /* 改为rpx单位，适配不同设备 */
          font-weight: 550;
          color: #1a1a1a;
          line-height: 1.6;
          white-space: normal; /* 允许换行 */
          overflow: hidden;
          text-overflow: ellipsis;
          display: -webkit-box; /* 多行省略 */
          -webkit-line-clamp: 2; /* 最多显示2行 */
          -webkit-box-orient: vertical;
          max-width: 100%;
        }

        // 日期区域优化（增加图标，左右对齐）
        .notice-date-wrapper {
          display: flex;
          align-items: center;
          justify-content: space-between; /* 内容左，日期右 */
          color: #888;
          font-size: 24rpx;

          .date-icon {
            margin-right: 6rpx;
            font-size: 22rpx;
          }
        }
      }
    }
  }

  // 空状态优化
  .empty-state-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: calc(100vh - 300rpx); /* 基于屏幕高度动态计算 */
    padding: 40rpx 24rpx;
    color: #999;

    .empty-icon {
      font-size: 140rpx;
      margin-bottom: 30rpx;
      opacity: 0.4; /* 降低透明度，减少突兀感 */
    }

    .empty-text {
      font-size: 28rpx;
      margin-top: 10rpx;
    }
  }

  // 加载状态优化
  .loading-indicator {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-height: calc(100vh - 300rpx);
    gap: 24rpx;
    color: #666;

    .loading-spinner {
      width: 48rpx;
      height: 48rpx;
      border: 5rpx solid #f0f0f0;
      border-top: 5rpx solid #4285f4; /* 使用主题色，更醒目 */
      border-radius: 50%;
      animation: spin 1.2s linear infinite; /* 稍慢的动画，更从容 */
    }

    text {
      font-size: 28rpx;
    }
  }

  // 列表项加载动画
  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(10rpx);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .notice-item {
    animation: fadeIn 0.3s ease forwards; /* 加载时渐入效果 */
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
}
</style>
