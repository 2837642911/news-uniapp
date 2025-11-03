<template>
  <uv-tabbar :value="currentName" :fixed="true" @change="handleChange">
    <uv-tabbar-item text="首页" icon="home" name="home"></uv-tabbar-item>
    <uv-tabbar-item text="公告" icon="bell" name="notice"></uv-tabbar-item>
    <uv-tabbar-item text="文件" icon="file-text" name="files"></uv-tabbar-item>
    <uv-tabbar-item
      text="活动"
      icon="play-right"
      name="activity"
    ></uv-tabbar-item>
    <uv-tabbar-item
      text="个人中心"
      icon="account"
      name="profile"
    ></uv-tabbar-item>
  </uv-tabbar>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { onShow } from "@dcloudio/uni-app";

const props = defineProps({
  current: {
    type: [Number, String],
    default: null,
  },
});

// 页面路径映射
const pageMap = {
  home: "pages/index/index",
  notice: "pages/notice/list",
  files: "pages/files/index",
  activity: "pages/activity/index",
  profile: "pages/profile/index",
};

// 反向映射：根据路径找到名称
const pathToName = {
  "pages/index/index": "home",
  "pages/notice/list": "notice",
  "pages/files/index": "files",
  "pages/activity/index": "activity",
  "pages/profile/index": "profile",
};

// 当前选中的名称
const currentName = ref("home");

// 获取当前页面路径
const getCurrentPagePath = () => {
  const pages = getCurrentPages();
  if (pages.length === 0) return "";
  const currentPage = pages[pages.length - 1];
  return currentPage.route;
};

// 更新当前选中项
const updateCurrent = () => {
  const currentPath = getCurrentPagePath();
  const name = pathToName[currentPath];
  if (name) {
    currentName.value = name;
  } else if (props.current !== null) {
    // 如果 props 有传入，使用 props
    const indexMap = {
      0: "home",
      1: "notice",
      2: "files",
      3: "activity",
      4: "profile",
    };
    if (typeof props.current === "number") {
      currentName.value = indexMap[props.current] || "home";
    } else {
      currentName.value = props.current;
    }
  }
};

// 处理切换事件
const handleChange = (name) => {
  const pagePath = pageMap[name] || pageMap.home;
  uni.switchTab({
    url: `/${pagePath}`,
    fail: (err) => {
      console.error("切换 Tab 失败:", err);
      // 如果 switchTab 失败，尝试使用 navigateTo
      uni.navigateTo({
        url: `/${pagePath}`,
      });
    },
  });
};

// 页面显示时更新
onShow(() => {
  updateCurrent();
});

// 初始化
onMounted(() => {
  updateCurrent();
});
</script>

<style lang="scss" scoped></style>
