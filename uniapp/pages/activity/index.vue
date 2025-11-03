<template>
  <view class="activity-container">
    <!-- 活动列表 -->
    <view class="activity-list" v-if="activities.length > 0">
      <view
        v-for="activity in activities"
        :key="activity.id"
        class="activity-item"
        @click="handleActivityClick(activity.id)"
      >
        <image
          v-if="activity.cover"
          :src="activity.cover"
          mode="aspectFill"
          class="activity-cover"
        />
        <view class="activity-content">
          <text class="activity-title">{{ activity.title }}</text>
          <text class="activity-desc">{{ activity.description }}</text>
          <view class="activity-meta">
            <text class="activity-time"
              >📅 {{ formatTime(activity.startTime) }}</text
            >
            <text class="activity-location" v-if="activity.location"
              >📍 {{ activity.location }}</text
            >
          </view>
        </view>
      </view>
    </view>

    <!-- 空状态 -->
    <view v-else class="empty-state">
      <text>暂无活动</text>
    </view>

    <!-- 加载中 -->
    <view v-if="loading" class="loading-indicator">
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

// 活动列表
const activities = ref([]);
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 获取活动列表
const fetchActivities = async (page = 1, reset = false) => {
  if (loading.value) return;
  loading.value = true;
  try {
    // TODO: 替换为实际的 API
    // const response = await getActivityListApi({
    //   pageNum: page,
    //   pageSize: pageSize.value,
    // });
    // const data = response.data || { records: [], total: 0 };

    // 模拟数据
    const data = { records: [], total: 0 };

    if (reset) {
      activities.value = data.records;
    } else {
      activities.value.push(...data.records);
    }
    total.value = data.total || 0;
    currentPage.value = page;
  } catch (error) {
    console.error("获取活动列表失败:", error);
    uni.showToast({
      title: "加载失败",
      icon: "none",
    });
  } finally {
    loading.value = false;
  }
};

// 格式化时间
const formatTime = (time) => {
  if (!time) return "";
  const date = new Date(time);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours().toString().padStart(2, "0");
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${month}-${day} ${hours}:${minutes}`;
};

// 点击活动
const handleActivityClick = (id) => {
  uni.navigateTo({
    url: `/pages/activity/detail?id=${id}`,
  });
};

// 下拉刷新
onPullDownRefresh(() => {
  currentPage.value = 1;
  fetchActivities(1, true).finally(() => {
    uni.stopPullDownRefresh();
  });
});

// 上拉加载更多
onReachBottom(() => {
  if (activities.value.length < total.value) {
    currentPage.value += 1;
    fetchActivities(currentPage.value, false);
  }
});

// 初始化
onMounted(() => {
  fetchActivities(1, true);
});
</script>

<style lang="scss" scoped>
.activity-container {
  min-height: 100vh;
  background-color: #fafafa;
  padding-bottom: 200rpx;
}

.activity-list {
  padding: 24rpx 32rpx;
}

.activity-item {
  background-color: #fff;
  border-radius: 16rpx;
  margin-bottom: 24rpx;
  overflow: hidden;

  &:active {
    opacity: 0.8;
  }
}

.activity-cover {
  width: 100%;
  height: 400rpx;
}

.activity-content {
  padding: 32rpx;
}

.activity-title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 16rpx;
}

.activity-desc {
  display: block;
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
  margin-bottom: 16rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.activity-meta {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}

.activity-time,
.activity-location {
  font-size: 24rpx;
  color: #999;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 200rpx 0;
  color: #999;
  font-size: 28rpx;
}

.loading-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60rpx 0;
  color: #999;
  font-size: 28rpx;
}
</style>
