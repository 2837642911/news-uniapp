<template>
  <header class="header">
    <!-- 取消居中容器：改为全屏宽度，仅保留左右内边距 -->
    <div class="container">
      <div class="header-content">
        <!-- 左侧：Logo和导航（保持左对齐） -->
        <div class="left-section">
          <!-- Logo 结构不变 -->
          <div class="logo">
            <router-link to="/" class="logo-link">
              <div class="logo-icon">
                <div class="logo-d-shape" />
              </div>
              <span class="logo-text">校园新闻</span>
            </router-link>
          </div>

          <!-- 导航菜单 结构不变 -->
          <nav class="nav">
            <ul class="nav-list">
              <li class="nav-item">
                <router-link to="/" class="nav-link" :class="{ active: $route.path === '/' }">
                  首页
                </router-link>
              </li>
              <li class="nav-item">
                <router-link
                  to="/tagList"
                  class="nav-link"
                  :class="{ active: $route.path.startsWith('/tagList') }"
                >
                  标签
                </router-link>
              </li>
              <li class="nav-item">
                <router-link
                  to="/files"
                  class="nav-link"
                  :class="{ active: $route.path === '/files' }"
                >
                  文件下载
                </router-link>
              </li>
              <li class="nav-item">
                <router-link
                  to="/notices"
                  class="nav-link"
                  :class="{ active: $route.path === '/notices' }"
                >
                  公告
                </router-link>
              </li>
              <li class="nav-item">
                <router-link
                  to="/activity"
                  class="nav-link"
                  :class="{ active: $route.path === '/activity' }"
                >
                  参加活动
                </router-link>
              </li>
              <li class="nav-item">
                <router-link
                  to="/feedback"
                  class="nav-link"
                  :class="{ active: $route.path === '/feedback' }"
                >
                  意见反馈
                </router-link>
              </li>
            </ul>
          </nav>
        </div>

        <!-- 右侧：搜索框 + 用户区域（固定在最右侧） -->
        <div class="right-section">
          <!-- 搜索框：在搜索页面隐藏 -->
          <div class="search-container" v-if="!isSearchPage">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索新闻..."
              class="search-input"
              @keyup.enter="handleSearch"
            >
              <template #suffix>
                <el-icon class="search-icon" @click="handleSearch">
                  <Search />
                </el-icon>
              </template>
            </el-input>
          </div>
          <div class="chat-container">
            <el-tooltip content="AI聊天" placement="bottom">
              <el-icon class="chat-icon" @click="openAIChat"><ChatSquare /></el-icon>
            </el-tooltip>
            <AIChat v-model="showAIChat" />
          </div>

          <!-- 用户个人中心 / 登录按钮（紧跟搜索框右侧） -->
          <div class="user-area">
            <div class="user-section" v-if="store.userInfo">
              <div
                class="custom-dropdown"
                :class="{ 'is-open': isDropdownOpen }"
                @mouseenter="openDropdown"
                @mouseleave="closeDropdown"
              >
                <div class="user-info">
                  <el-avatar :size="32" class="user-avatar" :src="store.userInfo.avatar">
                    {{
                      store.userInfo.nickname?.charAt(0) ||
                      store.userInfo.username?.charAt(0) ||
                      store.userInfo.email?.charAt(0) ||
                      "U"
                    }}
                  </el-avatar>
                  <span class="username">{{
                    store.userInfo.nickname ||
                    store.userInfo.username ||
                    store.userInfo.email ||
                    "用户"
                  }}</span>
                  <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
                </div>

                <!-- 下拉菜单桥梁（透明区域，防止鼠标离开时关闭菜单） -->
                <div class="dropdown-bridge" v-show="isDropdownOpen" />

                <!-- 自定义下拉菜单 -->
                <div class="dropdown-menu" v-show="isDropdownOpen">
                  <div class="dropdown-header">
                    <img :src="store.userInfo.avatar" :alt="store.userInfo.nickname" />
                    <div class="user-details">
                      <span class="username">{{
                        store.userInfo.nickname ||
                        store.userInfo.username ||
                        store.userInfo.email ||
                        "用户"
                      }}</span>
                    </div>
                  </div>
                  <div class="dropdown-item" @click="handleUserCommand('profile')">
                    <el-icon class="dropdown-item-icon"><User /></el-icon>
                    <span>个人中心</span>
                  </div>

                  <div class="dropdown-divider" />

                  <div class="dropdown-item logout-item" @click="handleUserCommand('logout')">
                    <el-icon class="dropdown-item-icon"><SwitchButton /></el-icon>
                    <span>退出登录</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- 登录按钮 -->
            <el-button v-else type="primary" class="login-btn" @click="openLoginDialog">
              登录
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </header>

  <!-- 登录弹窗 -->
  <LoginModal />
</template>

<script setup>
// 脚本逻辑完全不变，保留原有功能
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { useRouter, useRoute } from "vue-router";
import { getCategoryAllApi } from "@/api/article/index.js";
import {
  ArrowDown,
  User,
  Search,
  Document,
  Star,
  Clock,
  SwitchButton,
  ChatSquare,
} from "@element-plus/icons-vue";
import LoginModal from "../Login/LoginModal.vue";
import AIChat from "../AIChat/index.vue";
import { useNewsStore } from "@/stores/index.js";

const router = useRouter();
const route = useRoute();
const store = useNewsStore();
const searchKeyword = ref("");
const categories = ref([]);
const isDropdownOpen = ref(false);
const showAIChat = ref(false);
let closeTimeout = null;

// 判断是否在搜索页面，隐藏搜索框
const isSearchPage = computed(() => route.path === "/search");

// 获取分类列表

// 搜索处理
const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    router.push({
      path: "/search",
      query: { search: searchKeyword.value },
    });
  }
};

// 显示登录弹窗
const openLoginDialog = () => {
  store.showLoginModal();
};

// 打开AI聊天
const openAIChat = () => {
  showAIChat.value = true;
};

// 打开下拉菜单
const openDropdown = () => {
  // 清除之前的关闭定时器
  if (closeTimeout) {
    clearTimeout(closeTimeout);
    closeTimeout = null;
  }
  isDropdownOpen.value = true;
};

// 关闭下拉菜单
const closeDropdown = () => {
  // 添加延迟关闭，给用户时间重新进入
  closeTimeout = setTimeout(() => {
    isDropdownOpen.value = false;
    closeTimeout = null;
  }, 300); // 300ms延迟
};
// 处理登录成功 - 现在通过 v-model 自动处理
// const handleLoginSuccess = (userInfo) => {
//   console.log('登录成功:', userInfo)
//   showLoginModal.value = false
//   // 不需要手动设置user.value，因为store会自动更新
// }

// 处理用户下拉菜单命令
const handleUserCommand = (command) => {
  closeDropdown(); // 关闭下拉菜单
  switch (command) {
    case "profile":
      router.push("/profile");
      break;
    case "articles":
      router.push("/profile/articles");
      break;
    case "favorites":
      router.push("/profile/favorites");
      break;
    case "history":
      router.push("/profile/history");
      break;
    case "logout":
      store.logout(); // 使用store的logout方法
      router.push("/");
      break;
  }
};

onMounted(() => {
  // 页面加载时检查登录状态
  if (store.token && !store.userInfo) {
    // 如果有token但没有用户信息，尝试获取
    store.getUserInfo();
  }
  // 获取分类列表
  getCategoryAllApi()
    .then((res) => {
      categories.value = res.data;
    })
    .catch((err) => {
      console.error("获取分类失败:", err);
    });
});

// 组件销毁前清理定时器
onBeforeUnmount(() => {
  if (closeTimeout) {
    clearTimeout(closeTimeout);
    closeTimeout = null;
  }
});
</script>

<style scoped>
/* 1. 头部容器：固定顶部，全屏宽度 */
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 64px;
  background-color: #070919; /* 深蓝色背景 */
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  z-index: 999;
}

/* 2. 核心修改：取消容器居中，改为全屏宽度（仅保留左右内边距） */
.container {
  width: 100%; /* 占满整个屏幕宽度 */
  max-width: none; /* 移除原居中限制 */
  margin: 0; /* 取消原有的左偏移和居中margin */
  padding: 0 20px; /* 左右留白，避免内容贴屏幕边缘 */
}

/* 3. 头部内容区：Flex布局，左侧居左、右侧居右 */
.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between; /* 关键：左右两端对齐 */
  height: 64px; /* 与header高度一致，垂直居中 */
  width: 100%; /* 确保内容区占满容器 */
}

/* 4. 左侧区域：Logo + 导航（左对齐） */
.left-section {
  margin-left: 100px;
  display: flex;
  align-items: center;
  gap: 40px; /* 替代原nav的margin-left，间距更灵活 */
}

/* Logo样式不变 */
.logo {
  display: flex;
  align-items: center;
}

.logo-link {
  display: flex;
  align-items: center;
  color: #fff;
  text-decoration: none;
}

.logo-icon {
  width: 32px;
  height: 32px;
  margin-right: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-d-shape {
  width: 24px;
  height: 24px;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  border-radius: 4px;
  position: relative;
  transform: rotate(45deg);
}

.logo-d-shape::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(-45deg);
  width: 12px;
  height: 12px;
  background: #070919; /* 修复原背景色语法错误 */
  border-radius: 2px;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
}

/* 导航菜单样式不变 */
.nav {
  display: flex;
  align-items: center;
}

.nav-list {
  display: flex;
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav-item {
  margin: 0 16px;
}

.nav-link {
  display: flex;
  align-items: center;
  padding: 8px 0;
  color: #fff;
  font-size: 14px;
  text-decoration: none;
  transition: all 0.3s ease;
  border-bottom: 2px solid transparent;
}

.nav-link:hover,
.nav-link.active {
  color: #3b82f6;
  border-bottom: 2px solid #3b82f6;
}

/* 5. 右侧区域：搜索栏 + 用户区域（固定最右侧） */
.right-section {
  display: flex;
  margin-right: 200px;
  align-items: center;
  gap: 20px; /* 搜索栏与用户区域的间距 */
}

/* 搜索框样式：保持原有尺寸 */
.search-container {
  min-width: 240px; /* 确保搜索栏有足够宽度，不被压缩 */
}

.search-input {
  --el-input-height: 36px;
  --el-input-bg-color: rgba(255, 255, 255, 0.1);
  --el-input-text-color: #fff;
  --el-input-placeholder-color: rgba(255, 255, 255, 0.5);
  border-radius: 6px;
}

.search-icon {
  color: rgba(255, 255, 255, 0.7);
  cursor: pointer;
}

/* AI聊天按钮样式 */
.chat-container {
  display: flex;
  width: 24px;
  height: 24px;
  align-items: center;
  justify-content: center;
  color: white;
}

.chat-icon {
  color: greenyellow;
  cursor: pointer;
  font-size: 24px;
}

/* 用户区域：搜索栏右侧，固定显示 */
.user-area {
  display: flex;
  align-items: center;
}

/* 用户信息样式不变 */
.user-section {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  border-radius: 20px;
  background-color: rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
}

.user-avatar {
  background-color: #3b82f6;
  color: #fff;
  font-weight: 600;
}

.username {
  color: #fff;
  font-size: 14px;
  font-weight: 500;
}

.dropdown-icon {
  color: rgba(255, 255, 255, 0.6);
  font-size: 12px;
  transition: transform 0.3s ease;
}

/* 自定义下拉菜单容器 */
.custom-dropdown {
  position: relative;
  display: inline-block;
}

/* 下拉菜单打开时的图标旋转 */
.custom-dropdown.is-open .dropdown-icon {
  transform: rotate(180deg);
}

/* 下拉菜单桥梁样式 */
.dropdown-bridge {
  position: absolute;
  top: 100%;
  right: 0;
  width: 200px;
  height: 8px;
  background: transparent;
  z-index: 999;
}

/* 自定义下拉菜单样式 */
.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px; /* 恢复间距，让菜单与桥梁有连接 */
  min-width: 200px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  overflow: hidden;
  z-index: 1000;
  animation: dropdownFadeIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes dropdownFadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* 下拉菜单项样式 */
.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: #374151;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.dropdown-item:hover {
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(29, 78, 216, 0.05));
  color: #3b82f6;
}

.dropdown-item-icon {
  font-size: 16px;
  color: #6b7280;
  transition: all 0.2s ease;
}

.dropdown-item:hover .dropdown-item-icon {
  color: #3b82f6;
  transform: scale(1.1);
}

/* 分隔线 */
.dropdown-divider {
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(0, 0, 0, 0.1), transparent);
  margin: 0;
}

/* 下拉菜单头部样式 */
.dropdown-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.05), rgba(29, 78, 216, 0.02));
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

.dropdown-header img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(59, 130, 246, 0.2);
}

.user-details {
  flex: 1;
}

.dropdown-header .username {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  margin: 0;
}

/* 退出登录项特殊样式 */
.logout-item {
  color: #dc2626;
}

.logout-item:hover {
  background: linear-gradient(135deg, rgba(220, 38, 38, 0.1), rgba(185, 28, 28, 0.05));
  color: #dc2626;
}

.logout-item:hover .dropdown-item-icon {
  color: #dc2626;
}

/* 登录按钮样式不变 */
.login-btn {
  --el-button-height: 36px;
  --el-button-font-size: 14px;
  --el-button-bg-color: #3b82f6;
  --el-button-border-color: #3b82f6;
  --el-button-hover-bg-color: #2563eb;
  --el-button-hover-border-color: #2563eb;
  border-radius: 6px;
  font-weight: 500;
}

/* 6. 响应式适配：确保小屏幕下右侧元素仍在最右 */
@media (max-width: 1200px) {
  .search-container {
    min-width: 200px; /* 缩小搜索栏宽度 */
  }
}

@media (max-width: 768px) {
  /* 移动端：隐藏导航，保留Logo + 搜索 + 用户 */
  .nav {
    display: none;
  }
  .search-container {
    min-width: 160px; /* 进一步缩小搜索栏 */
  }
  .username {
    display: none; /* 隐藏用户名，只留头像 */
  }
  .user-info {
    padding: 4px 8px; /* 压缩用户区域 padding */
  }
}

@media (max-width: 480px) {
  /* 超小屏：只保留Logo + 用户，隐藏搜索栏 */
  .search-container {
    display: none;
  }
  .right-section {
    gap: 8px; /* 缩小间距 */
  }
  .logo-text {
    font-size: 16px; /* 缩小Logo文字 */
  }
}
</style>
