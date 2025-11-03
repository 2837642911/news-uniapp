<template>
  <view class="profile-container">
    <!-- 用户信息头部 -->
    <view class="profile-header" v-if="userInfo">
      <view class="header-content">
        <view class="avatar-section">
          <image
            :src="userInfo.avatar || '/static/img/default-avatar.png'"
            mode="aspectFill"
            class="user-avatar"
            @click="handleAvatarClick"
          />
          <view class="user-info">
            <text class="user-name">{{
              userInfo.nickname || userInfo.username || "用户"
            }}</text>
            <text class="user-intro">{{
              userInfo.introduction || "这个人很神秘，还没有写简介"
            }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 未登录状态 -->
    <view class="profile-header" v-else>
      <view class="header-content">
        <view class="avatar-section">
          <image
            src="/static/img/default-avatar.png"
            mode="aspectFill"
            class="user-avatar"
          />
          <view class="user-info">
            <text class="user-name">未登录</text>
            <text class="user-intro">点击登录以使用更多功能</text>
          </view>
        </view>
      </view>
      <view class="login-btn" @click="handleLogin">
        <text>立即登录</text>
      </view>
    </view>

    <!-- 功能列表 -->
    <view class="function-list" v-if="userInfo">
      <!-- 个人资料 -->
      <view class="function-item" @click="handleEditProfile">
        <view class="item-left">
          <text class="item-icon">📝</text>
          <text class="item-text">个人资料</text>
        </view>
        <text class="item-arrow">></text>
      </view>

      <!-- 修改密码 -->
      <view class="function-item" @click="handleChangePassword">
        <view class="item-left">
          <text class="item-icon">🔒</text>
          <text class="item-text">修改密码</text>
        </view>
        <text class="item-arrow">></text>
      </view>

      <!-- 我的评论 -->
      <view class="function-item" @click="handleMyComments">
        <view class="item-left">
          <text class="item-icon">💬</text>
          <text class="item-text">我的评论</text>
        </view>
        <text class="item-arrow">></text>
      </view>

      <!-- 我的收藏 -->
      <view class="function-item" @click="handleMyFavorites">
        <view class="item-left">
          <text class="item-icon">⭐</text>
          <text class="item-text">我的收藏</text>
        </view>
        <text class="item-arrow">></text>
      </view>

      <!-- 浏览历史 -->
      <view class="function-item" @click="handleMyHistory">
        <view class="item-left">
          <text class="item-icon">🕐</text>
          <text class="item-text">浏览历史</text>
        </view>
        <text class="item-arrow">></text>
      </view>

      <!-- 意见反馈 -->
      <view class="function-item" @click="handleFeedback">
        <view class="item-left">
          <text class="item-icon">📮</text>
          <text class="item-text">意见反馈</text>
        </view>
        <text class="item-arrow">></text>
      </view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-section" v-if="userInfo">
      <view class="logout-btn" @click="handleLogout">
        <text>退出登录</text>
      </view>
    </view>

    <!-- 编辑资料弹窗 -->
    <view
      class="modal"
      v-if="showProfileModal"
      @click="showProfileModal = false"
    >
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">编辑个人资料</text>
          <text class="modal-close" @click="showProfileModal = false">×</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">昵称</text>
            <input
              v-model="profileForm.nickname"
              class="form-input"
              placeholder="请输入昵称"
            />
          </view>
          <view class="form-item">
            <text class="form-label">个人简介</text>
            <textarea
              v-model="profileForm.introduction"
              class="form-textarea"
              placeholder="请输入个人简介"
              :maxlength="200"
            />
          </view>
          <view class="form-item">
            <text class="form-label">性别</text>
            <view class="radio-group">
              <view
                class="radio-item"
                :class="{ active: profileForm.sex === 1 }"
                @click="profileForm.sex = 1"
              >
                <text>男</text>
              </view>
              <view
                class="radio-item"
                :class="{ active: profileForm.sex === 2 }"
                @click="profileForm.sex = 2"
              >
                <text>女</text>
              </view>
              <view
                class="radio-item"
                :class="{ active: profileForm.sex === 0 }"
                @click="profileForm.sex = 0"
              >
                <text>保密</text>
              </view>
            </view>
          </view>
        </view>
        <view class="modal-footer">
          <view class="modal-btn cancel" @click="showProfileModal = false">
            <text>取消</text>
          </view>
          <view class="modal-btn confirm" @click="handleSaveProfile">
            <text>保存</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 修改密码弹窗 -->
    <view
      class="modal"
      v-if="showPasswordModal"
      @click="showPasswordModal = false"
    >
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text class="modal-title">修改密码</text>
          <text class="modal-close" @click="showPasswordModal = false">×</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <text class="form-label">原密码</text>
            <input
              v-model="passwordForm.oldPassword"
              type="password"
              class="form-input"
              placeholder="请输入原密码"
            />
          </view>
          <view class="form-item">
            <text class="form-label">新密码</text>
            <input
              v-model="passwordForm.newPassword"
              type="password"
              class="form-input"
              placeholder="请输入新密码"
            />
          </view>
          <view class="form-item">
            <text class="form-label">确认密码</text>
            <input
              v-model="passwordForm.confirmPassword"
              type="password"
              class="form-input"
              placeholder="请再次输入新密码"
            />
          </view>
        </view>
        <view class="modal-footer">
          <view class="modal-btn cancel" @click="showPasswordModal = false">
            <text>取消</text>
          </view>
          <view class="modal-btn confirm" @click="handleSavePassword">
            <text>保存</text>
          </view>
        </view>
      </view>
    </view>

    <!-- TabBar -->
    <TabBar />
  </view>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useNewsStore } from "@/stores/index.js";
import TabBar from "@/components/TabBar.vue";
import { updateProfileApi, updatePwdApi } from "@/api/user/index.js";

const newsStore = useNewsStore();

// 用户信息
const userInfo = computed(() => newsStore.userInfo);

// 弹窗显示状态
const showProfileModal = ref(false);
const showPasswordModal = ref(false);

// 个人资料表单
const profileForm = ref({
  nickname: "",
  avatar: "",
  introduction: "",
  sex: null,
});

// 密码表单
const passwordForm = ref({
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
});

// 监听用户信息变化，同步到表单
watch(
  () => newsStore.userInfo,
  (newUserInfo) => {
    if (newUserInfo) {
      profileForm.value = {
        nickname: newUserInfo.nickname || "",
        avatar: newUserInfo.avatar || "",
        introduction: newUserInfo.introduction || "",
        sex: newUserInfo.sex !== undefined ? newUserInfo.sex : null,
      };
    }
  },
  { immediate: true }
);

// 登录
const handleLogin = () => {
  newsStore.showLoginModal();
};

// 点击头像
const handleAvatarClick = () => {
  if (!userInfo.value) {
    handleLogin();
    return;
  }
  // TODO: 实现头像上传功能
  uni.showToast({
    title: "头像上传功能开发中",
    icon: "none",
  });
};

// 编辑个人资料
const handleEditProfile = () => {
  if (!userInfo.value) {
    handleLogin();
    return;
  }
  showProfileModal.value = true;
};

// 保存个人资料
const handleSaveProfile = async () => {
  try {
    const response = await updateProfileApi(profileForm.value);
    if (response.code === 200) {
      // 更新 store 中的用户信息
      await newsStore.getUserInfo();
      showProfileModal.value = false;
      uni.showToast({
        title: "保存成功",
        icon: "success",
      });
    }
  } catch (error) {
    uni.showToast({
      title: error.message || "保存失败",
      icon: "none",
    });
  }
};

// 修改密码
const handleChangePassword = () => {
  if (!userInfo.value) {
    handleLogin();
    return;
  }
  passwordForm.value = {
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  };
  showPasswordModal.value = true;
};

// 保存密码
const handleSavePassword = async () => {
  if (!passwordForm.value.oldPassword || !passwordForm.value.newPassword) {
    uni.showToast({
      title: "请填写完整信息",
      icon: "none",
    });
    return;
  }

  if (passwordForm.value.newPassword !== passwordForm.value.confirmPassword) {
    uni.showToast({
      title: "两次输入的密码不一致",
      icon: "none",
    });
    return;
  }

  if (passwordForm.value.newPassword.length < 6) {
    uni.showToast({
      title: "密码长度至少6位",
      icon: "none",
    });
    return;
  }

  try {
    const response = await updatePwdApi({
      oldPassword: passwordForm.value.oldPassword,
      newPassword: passwordForm.value.newPassword,
    });
    if (response.code === 200) {
      showPasswordModal.value = false;
      uni.showToast({
        title: "密码修改成功",
        icon: "success",
      });
      passwordForm.value = {
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      };
    }
  } catch (error) {
    uni.showToast({
      title: error.message || "修改失败",
      icon: "none",
    });
  }
};

// 我的评论
const handleMyComments = () => {
  if (!userInfo.value) {
    handleLogin();
    return;
  }
  uni.showToast({
    title: "我的评论功能开发中",
    icon: "none",
  });
  // TODO: 跳转到我的评论页面
  // uni.navigateTo({
  //   url: '/pages/profile/comments'
  // })
};

// 我的收藏
const handleMyFavorites = () => {
  if (!userInfo.value) {
    handleLogin();
    return;
  }
  uni.showToast({
    title: "我的收藏功能开发中",
    icon: "none",
  });
  // TODO: 跳转到我的收藏页面
  // uni.navigateTo({
  //   url: '/pages/profile/favorites'
  // })
};

// 浏览历史
const handleMyHistory = () => {
  if (!userInfo.value) {
    handleLogin();
    return;
  }
  uni.showToast({
    title: "浏览历史功能开发中",
    icon: "none",
  });
  // TODO: 跳转到浏览历史页面
  // uni.navigateTo({
  //   url: '/pages/profile/history'
  // })
};

// 意见反馈
const handleFeedback = () => {
  if (!userInfo.value) {
    handleLogin();
    return;
  }
  uni.showToast({
    title: "意见反馈功能开发中",
    icon: "none",
  });
  // TODO: 跳转到意见反馈页面
  // uni.navigateTo({
  //   url: '/pages/feedback/index'
  // })
};

// 退出登录
const handleLogout = () => {
  uni.showModal({
    title: "提示",
    content: "确定要退出登录吗？",
    success: async (res) => {
      if (res.confirm) {
        try {
          await newsStore.logout();
          uni.showToast({
            title: "已退出登录",
            icon: "success",
          });
          // 刷新页面数据
          // 由于是 tabBar 页面，可以通过重新获取用户信息来更新
        } catch (error) {
          uni.showToast({
            title: "退出失败",
            icon: "none",
          });
        }
      }
    },
  });
};

// 页面加载时获取用户信息
onMounted(() => {
  if (newsStore.isLoggedIn) {
    newsStore.getUserInfo();
  }
});
</script>

<style lang="scss" scoped>
.profile-container {
  min-height: 100vh;
  background-color: #fafafa;
  padding-bottom: 100rpx;
}

/* 用户信息头部 */
.profile-header {
  background: linear-gradient(135deg, #070919 0%, #1a1a2e 100%);
  padding: 60rpx 32rpx 40rpx;
  margin-bottom: 24rpx;
  position: relative;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 32rpx;
}

.user-avatar {
  width: 160rpx;
  height: 160rpx;
  border-radius: 50%;
  border: 6rpx solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.2);
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.user-name {
  font-size: 48rpx;
  font-weight: 600;
  color: #fff;
  line-height: 1.2;
}

.user-intro {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.4;
  max-width: 400rpx;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

.login-btn {
  margin-top: 40rpx;
  padding: 24rpx 60rpx;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50rpx;
  border: 2rpx solid rgba(255, 255, 255, 0.3);
  text-align: center;

  text {
    color: #fff;
    font-size: 32rpx;
    font-weight: 500;
  }
}

/* 功能列表 */
.function-list {
  background-color: #fff;
  margin: 0 32rpx 24rpx;
  border-radius: 24rpx;
  overflow: hidden;
}

.function-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 40rpx 32rpx;
  border-bottom: 1rpx solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }

  &:active {
    background-color: #f5f5f5;
  }
}

.item-left {
  display: flex;
  align-items: center;
  gap: 24rpx;
}

.item-icon {
  font-size: 48rpx;
}

.item-text {
  font-size: 32rpx;
  color: #333;
}

.item-arrow {
  font-size: 32rpx;
  color: #999;
}

/* 退出登录 */
.logout-section {
  padding: 0 32rpx;
  margin-top: 40rpx;
}

.logout-btn {
  background-color: #fff;
  padding: 32rpx;
  border-radius: 24rpx;
  text-align: center;

  text {
    color: #ff4757;
    font-size: 32rpx;
    font-weight: 500;
  }

  &:active {
    background-color: #ffeef0;
  }
}

/* 弹窗样式 */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 80%;
  max-width: 600rpx;
  background: #fff;
  border-radius: 24rpx;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.modal-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.modal-close {
  font-size: 48rpx;
  color: #999;
  line-height: 1;
}

.modal-body {
  padding: 32rpx;
}

.form-item {
  margin-bottom: 32rpx;

  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #666;
  margin-bottom: 16rpx;
}

.form-input {
  width: 100%;
  padding: 24rpx;
  border: 1rpx solid #e0e0e0;
  border-radius: 12rpx;
  font-size: 32rpx;
  background: #fafafa;
}

.form-textarea {
  width: 100%;
  min-height: 200rpx;
  padding: 24rpx;
  border: 1rpx solid #e0e0e0;
  border-radius: 12rpx;
  font-size: 32rpx;
  background: #fafafa;
}

.radio-group {
  display: flex;
  gap: 24rpx;
}

.radio-item {
  flex: 1;
  padding: 20rpx;
  text-align: center;
  border: 1rpx solid #e0e0e0;
  border-radius: 12rpx;
  background: #fafafa;

  text {
    font-size: 28rpx;
    color: #666;
  }

  &.active {
    background: #1890ff;
    border-color: #1890ff;

    text {
      color: #fff;
    }
  }
}

.modal-footer {
  display: flex;
  border-top: 1rpx solid #f0f0f0;
}

.modal-btn {
  flex: 1;
  padding: 32rpx;
  text-align: center;

  text {
    font-size: 32rpx;
  }

  &.cancel {
    border-right: 1rpx solid #f0f0f0;

    text {
      color: #666;
    }
  }

  &.confirm {
    text {
      color: #1890ff;
      font-weight: 500;
    }
  }

  &:active {
    background-color: #f5f5f5;
  }
}
</style>
