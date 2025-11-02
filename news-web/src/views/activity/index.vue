<template>
  <div class="activity-page">
    <!-- 搜索区域 -->
    <div class="search-section">
      <el-form ref="queryFormRef" :model="queryParams" :inline="true">
        <el-form-item label="活动标题" prop="title">
          <el-input
            v-model="queryParams.title"
            placeholder="请输入活动标题"
            clearable
            @keyup.enter="handleQuery"
          />
        </el-form-item>
        <!-- 新增报名状态筛选 -->
        <el-form-item label="活动报名状态" prop="signupStatus">
          <el-select
            v-model="queryParams.signupStatus"
            placeholder="请选择报名状态"
            clearable
            style="width: 180px"
          >
            <el-option label="待报名" :value="0" />
            <el-option label="报名中" :value="1" />
            <el-option label="活动中" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon style="margin-right: 8px"><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetQuery">
            <el-icon style="margin-right: 8px"><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 活动列表区域 -->
    <div class="activity-list">
      <!-- 卡片列表区域 -->
      <div class="activity-card-list">
        <el-row :gutter="20">
          <!-- 活动卡片 -->
          <el-col
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
            v-for="activity in activityList"
            :key="activity.id"
            style="margin-bottom: 20px"
          >
            <el-card class="activity-card" :bordered="false">
              <!-- 活动封面 -->
              <div class="activity-cover">
                <img :src="activity.cover || defaultCover" alt="活动封面" class="cover-img" />
              </div>

              <!-- 活动信息 -->
              <div class="activity-info">
                <h3 class="activity-title">{{ activity.title }}</h3>

                <div class="info-row">
                  <el-icon class="info-icon"><Ticket /></el-icon>
                  <span class="info-text">
                    {{ activity.credit ? "学分: " + activity.credit : "无学分" }}
                  </span>
                  <el-tag
                    :type="canSignup(activity) ? 'success' : 'danger'"
                    class="signup-status-tag"
                  >
                    {{ canSignup(activity) ? "可报名" : "不可报名" }}
                  </el-tag>
                </div>
                <div class="info-row">
                  <el-icon class="info-icon"><Location /></el-icon>
                  <span class="info-text">{{ activity.location || "未设置地点" }}</span>
                  <span> 限{{ activity.maxSignup || "无" }}人 </span>
                </div>

                <div class="info-row">
                  <el-icon class="info-icon"><Calendar /></el-icon>
                  <span class="info-text">
                    {{ formatTime(activity.signupStartTime) }} -
                    {{ formatTime(activity.signupEndTime) }}
                  </span>
                </div>
              </div>
              <!-- 操作按钮 -->
              <div class="card-actions">
                <!-- 未登录时显示登录提示按钮 -->
                <el-button
                  v-if="!newsStore.isLoggedIn"
                  type="warning"
                  @click="showLoginNotification"
                  style="width: 100%"
                >
                  请登录后使用
                </el-button>
                <!-- 已登录时的按钮逻辑 -->
                <template v-else>
                  <el-button
                    v-if="canSignup(activity) || getSignupStatus(activity.id).isSigned"
                    :type="getSignupStatus(activity.id).isSigned ? 'success' : 'primary'"
                    @click="handleView(activity)"
                    style="width: 100%"
                  >
                    {{ getSignupStatus(activity.id).isSigned ? "报名详情" : "查看详情" }}
                  </el-button>
                  <!-- 不可报名时显示info样式的按钮 -->
                  <el-button v-else type="info" @click="handleView(activity)" style="width: 100%">
                    {{ getSignupInfo(activity) }}
                  </el-button>
                </template>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>
      <div class="empty-state" v-if="activityList.length === 0">
        <el-empty description="暂无活动数据" />
      </div>
    </div>

    <!-- 分页组件 -->
    <el-pagination
      v-model:current-page="queryParams.pageNum"
      v-model:page-size="queryParams.pageSize"
      :page-sizes="[5, 10, 20, 50]"
      :total="total"
      layout="total, sizes, prev, pager, next, jumper"
      class="pagination"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />

    <!-- 活动详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      :width="isMobile ? '90%' : '35%'"
      destroy-on-close
      class="custom-center-title"
    >
      <div class="image-container">
        <span class="title">{{ currentActivity.title }}</span>
        <div class="image">
          <img :src="currentActivity.cover" alt="活动封面" class="cover-img" />
        </div>
      </div>

      <div class="detail-content">
        <div class="detail-meta">
          <el-row :gutter="10">
            <el-col :span="12">
              <span class="meta-label">活动地点：</span>
              <span>{{ currentActivity.location }}</span>
            </el-col>
            <el-col :span="12">
              <span class="meta-label">最大报名人数：</span>
              <span>{{ currentActivity.maxSignup || "无限制" }}</span>
            </el-col>

            <el-col :span="12">
              <span class="meta-label">已报名人数：</span>
              <span>{{ currentActivity.signNumber || 0 }}人</span>
            </el-col>

            <el-col :span="12">
              <span class="meta-label">学分：</span>
              <span>{{ currentActivity.credit || "无" }}</span>
            </el-col>

            <el-col :span="12">
              <span class="meta-label">报名开始时间：</span>
              <span>{{ formatTime(currentActivity.signupStartTime) }}</span>
            </el-col>
            <el-col :span="12">
              <span class="meta-label">报名截止时间：</span>
              <span>{{ formatTime(currentActivity.signupEndTime) }}</span>
            </el-col>
            <el-col :span="12">
              <span class="meta-label">活动开始时间：</span>
              <span>{{ formatTime(currentActivity.activityStartTime) }}</span>
            </el-col>
            <el-col :span="12">
              <span class="meta-label">活动结束时间：</span>
              <span>{{ formatTime(currentActivity.activityEndTime) }}</span>
            </el-col>
          </el-row>
        </div>

        <div class="detail-divider" />

        <div class="detail-body">
          <div class="meta">
            <h4>活动详情</h4>
          </div>
          <p class="content">{{ currentActivity.content }}</p>
        </div>
      </div>

      <template #footer>
        <div style="display: flex; justify-content: space-between; width: 100%">
          <el-button @click="detailVisible = false">关闭</el-button>
          <!-- 未登录时显示登录提示按钮 -->
          <el-button v-if="!newsStore.isLoggedIn" type="warning" @click="showLoginNotification">
            请登录后使用
          </el-button>
          <!-- 已登录时的按钮逻辑 -->
          <el-button
            v-else-if="canSignup(currentActivity) || getSignupStatus(currentActivity.id).isSigned"
            :type="getSignupStatus(currentActivity.id).isSigned ? 'danger' : 'primary'"
            @click="handleSignup(currentActivity)"
          >
            {{ getButtonText(currentActivity) }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox, ElNotification } from "element-plus";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

// 扩展 dayjs 插件
dayjs.extend(utc);
dayjs.extend(timezone);
import { Search, Refresh, Ticket, Location, Calendar } from "@element-plus/icons-vue";
import { getActivityListApi, signUpAndCancelApi, getSignUpListApi } from "@/api/activity/index.js";
import { useNewsStore } from "@/stores/index.js";

// Store
const newsStore = useNewsStore();

// 默认封面图
const defaultCover = "https://cube.elemecdn.com/6/94/4d3ea53694091f3df94a02656814a6.jpeg";

// 活动列表数据
const activityList = ref([]);
// 分页参数
const total = ref(0);
// 报名状态映射
const signupStatusMap = ref(new Map());

// 查询参数
const queryParams = reactive({
  pageNum: 1,
  pageSize: 12,
  title: "",
  signupStatus: null,
});

// 详情弹窗控制
const detailVisible = ref(false);
const currentActivity = ref({});
const isMobile = ref(false);

// 表单引用
const queryFormRef = ref();

// 查询活动列表
const handleQuery = () => {
  queryParams.pageNum = 1;
  fetchActivityList();
};

// 重置查询条件
const resetQuery = () => {
  queryParams.title = "";
  queryParams.signupStatus = null;
  queryParams.pageNum = 1;
  fetchActivityList();
};

// 获取活动列表数据
const fetchActivityList = async () => {
  try {
    const params = { ...queryParams };
    const res = await getActivityListApi(params);
    if (res.code === 200) {
      activityList.value = res.data.records || res.data.list || [];
      total.value = res.data.total || 0;

      // 只有在用户已登录时才获取报名状态
      if (activityList.value.length > 0 && newsStore.isLoggedIn) {
        await fetchSignupStatus();
      }
    }
  } catch (error) {
    console.error("获取活动列表失败:", error);
    ElMessage.error("获取活动列表失败");
  }
};

// 获取报名状态
const fetchSignupStatus = async () => {
  try {
    const activityIds = activityList.value.map((activity) => activity.id);
    const res = await getSignUpListApi(activityIds);
    if (res.code === 200) {
      // 将报名状态存储到Map中
      const statusMap = new Map();
      res.data.forEach((status) => {
        statusMap.set(status.activityId, status);
      });
      signupStatusMap.value = statusMap;
    }
  } catch (error) {
    console.error("获取报名状态失败:", error);
  }
};

// 分页大小变更
const handleSizeChange = (size) => {
  queryParams.pageSize = size;
  queryParams.pageNum = 1; // 重置到第一页
  fetchActivityList();
};

// 页码变更
const handleCurrentChange = (page) => {
  queryParams.pageNum = page;
  fetchActivityList();
};

// 获取活动的报名状态
const getSignupStatus = (activityId) => {
  return signupStatusMap.value.get(activityId) || { isSigned: false };
};

// 获取按钮文字
const getButtonText = (activity) => {
  const signupStatus = getSignupStatus(activity.id);
  const isSigned = signupStatus.isSigned;
  const canSignupNow = canSignup(activity);

  if (isSigned) {
    return "取消报名";
  } else if (canSignupNow) {
    return "立即报名";
  } else {
    return "不可报名";
  }
};

// 获取不可报名时的提示信息
const getSignupInfo = (activity) => {
  const now = dayjs();
  const startTime = dayjs(activity.signupStartTime);
  const endTime = dayjs(activity.signupEndTime);

  // 检查活动状态
  if (activity.status === 0) {
    return "活动未发布";
  } else if (activity.status === 2) {
    return "活动已结束";
  } else if (now.isBefore(startTime)) {
    return `报名未开始`;
  } else if (now.isAfter(endTime)) {
    return `报名已结束`;
  } else if (activity.maxSignup && activity.signNumber >= activity.maxSignup) {
    return "报名人数已满";
  } else {
    return "暂不可报名";
  }
};

// 判断是否可以报名（根据多个条件动态计算）
const canSignup = (activity) => {
  // 条件1：状态为草稿(0)时不可报名
  if (activity.status === 0) {
    return false;
  }

  // 条件2：状态为已结束(2)时不可报名
  if (activity.status === 2) {
    return false;
  }

  if (activity.signupStartTime && dayjs().isBefore(dayjs(activity.signupStartTime))) {
    return false;
  }

  // 条件3：报名时间已结束时不可报名
  if (activity.signupEndTime && dayjs().isAfter(dayjs(activity.signupEndTime))) {
    return false;
  }

  // 条件4：参与人数 >= 最大人数时不可报名
  if (activity.maxSignup && activity.signNumber >= activity.maxSignup) {
    return false;
  }

  // 所有条件通过，可以报名
  return true;
};

// 查看活动
const handleView = (activity) => {
  currentActivity.value = activity;
  detailVisible.value = true;
};

// 格式化时间（显示时去掉秒）
const formatTime = (time) => {
  if (!time) return "未设置";
  return dayjs(time).format("YYYY-MM-DD HH:mm");
};

// 显示登录通知
const showLoginNotification = () => {
  ElNotification({
    title: "请先登录",
    message: "请登录后使用活动报名功能",
    type: "warning",
    duration: 3000,
  });
};

// 处理报名
const handleSignup = (activity) => {
  const signupStatus = getSignupStatus(activity.id);
  const isSigned = signupStatus.isSigned;

  const confirmText = isSigned
    ? `确定要取消报名"${activity.title}"吗？`
    : `确定要报名参加"${activity.title}"吗？`;
  const confirmTitle = isSigned ? "取消报名确认" : "报名确认";

  ElMessageBox.confirm(confirmText, confirmTitle, {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: isSigned ? "warning" : "info",
  })
    .then(async () => {
      try {
        // 调用报名/取消报名接口
        const res = await signUpAndCancelApi(activity.id);
        if (res.code === 200) {
          const isSignedUp = res.data;
          ElMessage.success(isSignedUp ? "报名成功！我们会尽快处理您的申请" : "取消报名成功！");
          detailVisible.value = false;
          // 刷新报名状态
          await fetchSignupStatus();
          // 刷新活动列表（更新报名人数）
          fetchActivityList();
        } else {
          ElMessage.error(res.message || "操作失败，请稍后重试");
        }
      } catch (error) {
        console.error("报名操作失败:", error);
        ElMessage.error("操作失败，请稍后重试");
      }
    })
    .catch(() => {
      // 用户取消操作
    });
};

// 检测移动端
const checkMobile = () => {
  isMobile.value = window.innerWidth <= 768;
};

// 页面挂载时加载数据
onMounted(() => {
  fetchActivityList();
  checkMobile();
  window.addEventListener("resize", checkMobile);
});
</script>

<style scoped lang="scss">
.activity-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--spacing-sm) var(--spacing-base) 0;

  @media (max-width: 1199px) {
    max-width: 100%;
    padding: var(--spacing-sm) var(--spacing-sm) 0;
  }

  @media (max-width: 768px) {
    padding: var(--spacing-sm) var(--spacing-sm) 0;
    overflow-x: hidden;
    max-width: 100vw;
  }

  .search-section {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-bottom: 24px;
    flex-wrap: wrap;
    padding: 20px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

    .el-form {
      display: flex;
      align-items: center;
      gap: 16px;
      flex-wrap: wrap;
      width: 100%;
    }

    .el-form-item {
      margin-bottom: 0;
    }

    .el-button {
      padding: 8px 20px;
    }

    @media (max-width: 768px) {
      padding: 16px;
      gap: 16px;

      .el-form {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      :deep(.el-form--inline) {
        display: flex !important;
        flex-direction: column !important;
      }

      .el-form-item {
        width: 100%;
        margin-bottom: 0;
        display: flex;
        flex-direction: row;
        align-items: center;

        :deep(.el-form-item__label) {
          width: 100px;
          min-width: 100px;
          text-align: left;
          padding-right: 12px;
          line-height: 32px;
          margin-right: 0;
          flex-shrink: 0;
        }

        :deep(.el-form-item__content) {
          flex: 1;
          margin-left: 0;
        }

        :deep(.el-select),
        :deep(.el-input) {
          width: 100% !important;
        }

        :deep(.el-select .el-select__wrapper) {
          width: 100% !important;
        }

        :deep(.el-select__wrapper),
        :deep(.el-input__wrapper) {
          width: 100% !important;
        }
      }

      .el-form-item:last-child {
        :deep(.el-form-item__content) {
          display: flex;
          gap: 12px;
          width: 100%;
        }

        :deep(.el-form-item__label) {
          display: none;
        }
      }

      .el-button {
        flex: 1;
        min-width: 0;
      }
    }
  }

  .activity-list {
    margin-bottom: 24px;
  }

  .pagination {
    display: flex;
    justify-content: center;
    margin-top: 16px;
    margin-bottom: 40px;

    // 移动端适配，防止分页组件溢出
    @media (max-width: 768px) {
      width: 100%;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;

      :deep(.el-pagination) {
        width: 100%;
        justify-content: center;
        flex-wrap: wrap;

        .el-pagination__sizes,
        .el-pagination__total,
        .el-pagination__jump {
          margin: 8px 0;
        }
      }
    }
  }
}

.activity-card-list {
  margin-bottom: 20px;

  @media (max-width: 768px) {
    margin-bottom: 16px;

    :deep(.el-row) {
      margin-left: 0 !important;
      margin-right: 0 !important;
    }

    :deep(.el-col) {
      padding-left: 0 !important;
      padding-right: 0 !important;
      margin-bottom: 16px;
    }
  }
}

.activity-card {
  height: 100%;
  transition: all 0.3s;
  position: relative;
  overflow: hidden;

  // 移动端适配
  @media (max-width: 768px) {
    margin-bottom: 16px;
  }
}

.activity-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.activity-cover {
  position: relative;
  height: 140px;
  overflow: hidden;
}

.cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.activity-card:hover .cover-img {
  transform: scale(1.05);
}

.activity-info {
  padding: 15px 10px 0px;

  @media (max-width: 768px) {
    padding: 12px 8px 0px;
  }
}

.activity-title {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 10px;
  color: #333;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;

  @media (max-width: 768px) {
    font-size: 15px;
    white-space: normal;
    word-wrap: break-word;
    word-break: break-all;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 14px;
  color: #666;

  @media (max-width: 768px) {
    font-size: 13px;
    margin-bottom: 6px;
    flex-wrap: wrap;
    gap: 4px;
  }
}

.info-icon {
  font-size: 14px;
  margin-right: 5px;
  width: 16px;
  text-align: center;
  color: #888;
}

.info-text {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-actions {
  padding: 10px;
  margin-top: 10px;
  border-top: 1px dashed #f0f0f0;

  @media (max-width: 768px) {
    padding: 8px;
    margin-top: 8px;

    :deep(.el-button) {
      width: 100%;
      padding: 8px 12px;
      font-size: 14px;
    }
  }
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 300px;
}

.dialog-footer {
  text-align: right;
}
.signup-info {
  margin-top: 5px;
}

.info-section h4 {
  font-size: 16px;
  font-weight: 600;
  color: #606266;
  margin-bottom: 10px;
  padding-left: 10px;
  border-left: 4px solid #409eff;
}

.detail-meta::v-deep .el-col {
  margin-top: 8px;
}
.detail-content {
  font-size: 14px;
  line-height: 1.8;
}

.detail-meta {
  margin-bottom: 20px;
}

.meta-label {
  color: #666;
  font-weight: 500;
}

.detail-divider {
  margin: 15px 0;
  border-top: 1px dashed #eee;
}

.detail-body h4 {
  margin-bottom: 10px;
  color: #333;
}

.image-container {
  display: flex;
  /* 水平居中（主轴居中） */
  justify-content: center;
  /* 垂直居中（交叉轴居中） */
  align-items: center;
  flex-direction: column;
  text-align: center;
  margin-bottom: 20px;
}

.image {
  width: 75%;
  /* 关键：开启 Flex 布局 */

  /* 可选：如果图片高度可能超出容器，可设置最小高度避免压缩 */
  min-height: 200px; /* 根据实际需求调整 */
}
.signup-info {
  margin-left: 10px;
  flex: 1;
  max-width: 300px;
}

.signup-info h4 {
  margin-bottom: 10px;
  color: #333;
}
.title {
  font-size: 20px;
  margin-bottom: 12px;
}
.content {
  font-size: 16px;
}
.meta {
  display: flex;
  justify-content: space-between;
}
</style>
