<template>
  <div id="app">
    <Header />
    <main class="main-content">
      <router-view v-slot="{ Component }">
        <keep-alive
          :include="includeComponents"
          :exclude="excludeComponents"
          :max="2"
        >
          <component :is="Component" />
        </keep-alive>
      </router-view>
    </main>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import Header from "@/components/Layout/Header.vue";
import { useNewsStore } from "@/stores/index.js";

// KeepAlive 配置 - 只缓存主要页面
const includeComponents = ref([
  'Home',
  'Category',
  'Search',
  'Files',
  'TagList',
  'Notices',
  'Profile',
  'activity'
]);

const excludeComponents = ref([
  'ArticleDetail',
  'NoticeDetail',
  'Login',
  'Register'
]);

const store = useNewsStore();

onMounted(() => {
  // 应用启动时检查登录状态
  if (store.token && !store.userInfo) {
    // 如果有token但没有用户信息，尝试获取
    store.getUserInfo();
  }
});
</script>

<style lang="scss" scoped>
#app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;

  .main-content {
    margin-top: 100px;
    flex: 1;
  }
}
</style>
