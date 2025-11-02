import App from "./App.vue";
import { createSSRApp } from "vue";
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import uView from "uview-plus";

// 导入全局样式
import "@/styles/global.scss";

export function createApp() {
  const app = createSSRApp(App);

  // 创建 Pinia 实例
  const pinia = createPinia();
  pinia.use(piniaPluginPersistedstate);

  // 注册 Pinia
  app.use(pinia);

  // 注册 uView Plus
  app.use(uView);

  return {
    app,
  };
}
