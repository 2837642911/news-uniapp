<template>
  <view class="home-container">
    <view class="header">
      <text class="title">学校新闻</text>
    </view>
    <view class="content">
      <text>欢迎使用学校新闻 uni-app 版本</text>
    </view>
  </view>
</template>

<script setup>
import { onLoad, onPullDownRefresh } from "@dcloudio/uni-app";

onLoad(() => {
  console.log("首页加载");
});

onPullDownRefresh(() => {
  // 下拉刷新逻辑
  setTimeout(() => {
    uni.stopPullDownRefresh();
  }, 1000);
});
</script>

<style lang="scss" scoped>
.home-container {
  padding: 20px;

  .header {
    margin-bottom: 20px;

    .title {
      font-size: 24px;
      font-weight: bold;
      color: var(--text-primary);
    }
  }

  .content {
    color: var(--text-secondary);
  }
}
</style>
