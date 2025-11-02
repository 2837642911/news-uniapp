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
// 字体变量定义
page {
  /* 字体族 - B站风格字体栈 */
  --font-family-base: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI",
    "Microsoft YaHei", "Noto Sans CJK SC", -apple-system, "Helvetica Neue",
    Helvetica, Arial, "Roboto", sans-serif;
  /* 应用字体到 page 元素，子元素会继承 */
  font-family: var(--font-family-base);
}

// 确保所有文本元素使用全局字体（兼容小程序）
text,
button,
input,
textarea,
view,
navigator,
picker,
swiper-item,
label {
  font-family: var(--font-family-base);
}
</style>
