<script setup>
import { onLaunch, onShow, onHide } from "@dcloudio/uni-app";
import { useNewsStore } from "@/stores/index.js";

onLaunch(() => {
  console.log("App Launch");

  // 应用启动时检查登录状态
  const store = useNewsStore();
  if (store.token && !store.userInfo) {
    // 如果有token但没有用户信息，尝试获取
    store.getUserInfo();
  }
});

onShow(() => {
  console.log("App Show");
});

onHide(() => {
  console.log("App Hide");
});
</script>

<style lang="scss">
/* 每个页面公共css */
/* uni-app 会自动导入 uni.scss */
</style>
