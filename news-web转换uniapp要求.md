# news-web 转换 uni-app 要求文档

本文档详细说明将 news-web 项目转换为 uni-app 项目的依赖替换规则和文件替换要求。

## 目录

1. [依赖替换规则](#依赖替换规则)
2. [文件替换规则](#文件替换规则)
3. [路由配置替换](#路由配置替换)
4. [API 请求替换](#api-请求替换)
5. [组件替换规则](#组件替换规则)
6. [样式文件替换](#样式文件替换)
7. [配置文件替换](#配置文件替换)
8. [环境变量替换](#环境变量替换)
9. [构建工具替换](#构建工具替换)

---

## 依赖替换规则

### 必须移除的依赖

以下依赖在 uni-app 中无法使用或需要替换：

| 原依赖                          | 移除原因                    | 替代方案                                 |
| ------------------------------- | --------------------------- | ---------------------------------------- |
| `vite`                          | uni-app 使用 HBuilderX 构建 | 无需替代                                 |
| `@vitejs/plugin-vue`            | Vite 插件                   | 无需替代                                 |
| `vite-plugin-vue-devtools`      | Vite 插件                   | 无需替代                                 |
| `unplugin-auto-import`          | Vite 插件                   | 手动导入                                 |
| `unplugin-vue-components`       | Vite 插件                   | 手动导入                                 |
| `vite-plugin-svg-icons`         | Vite 插件                   | 使用 uni-app 的图标方案                  |
| `vite-svg-loader`               | Vite 插件                   | 使用 uni-app 的图标方案                  |
| `svg-sprite-loader`             | Webpack/Vite 插件           | 使用 uni-app 的图标方案                  |
| `path-browserify`               | Node.js polyfill            | 使用 uni-app 的路径处理                  |
| `screenfull`                    | 浏览器全屏 API              | 移除（小程序不支持全屏）                 |
| `element-plus`                  | 桌面端 UI 框架              | 使用 `uView2`（推荐）或 `uni-ui`         |
| `@element-plus/icons-vue`       | Element Plus 图标           | 使用 `u-icon`（uView2）或 `uni-icons`    |
| `@mdi/font`                     | Material Design 图标        | 使用 `u-icon`（uView2）或 `uni-icons`    |
| `@fortawesome/fontawesome-free` | FontAwesome 图标            | 使用 `u-icon`（uView2）或 `uni-icons`    |
| `vue-router`                    | Web 端路由                  | 使用 uni-app 页面路由                    |
| `normalize.css`                 | CSS 重置                    | 移除，使用 uni-app 默认样式              |
| `nprogress`                     | 页面加载进度条              | 移除，使用 uni-app 导航栏进度            |
| `@vue-office/docx`              | Office 文档预览             | 使用后端转图片 + `<image>` 或 `web-view` |
| `@vue-office/excel`             | Office 文档预览             | 使用后端转图片 + `<image>` 或 `web-view` |
| `@vue-office/pdf`               | PDF 预览                    | 使用 `web-view` 组件                     |
| `@vue-office/pptx`              | PPT 预览                    | 使用后端转图片 + `<image>` 或 `web-view` |
| `@wangeditor/editor-for-vue`    | 富文本编辑器                | 使用 `editor` 原生组件或后端转图片方案   |
| `mavon-editor`                  | Markdown 编辑器             | 使用 `editor` 原生组件 + `marked`        |
| `marked`                        | Markdown 解析               | 完全兼容，推荐使用                       |
| `mammoth`                       | Word 文档转换               | 移除，使用后端转换服务                   |
| `file-saver`                    | 文件下载                    | 使用 `uni.downloadFile` + `uni.saveFile` |
| `highlight.js`                  | 代码高亮                    | 移除，使用 `shiki` 或后端高亮服务        |
| `echarts`                       | 图表库                      | 使用 `echarts-for-uniapp`（推荐）        |

### 可保留的依赖

以下依赖在 uni-app 中可以使用：

| 依赖                          | 说明             | 注意事项                                         |
| ----------------------------- | ---------------- | ------------------------------------------------ |
| `vue`                         | Vue 框架         | 使用 Vue 3 版本，uni-app 已内置                  |
| `pinia`                       | 状态管理         | 完全兼容                                         |
| `pinia-plugin-persistedstate` | Pinia 持久化插件 | 完全兼容                                         |
| `axios`                       | HTTP 请求库      | 移除，使用 `uni.request` 封装                    |
| `dayjs`                       | 日期处理库       | 完全兼容                                         |
| `js-cookie`                   | Cookie 操作      | 在 uni-app 中可使用，但建议使用 `uni.setStorage` |
| `cron-parser`                 | Cron 表达式解析  | 完全兼容                                         |
| `sass`                        | CSS 预处理器     | 完全兼容                                         |

### 需要添加的 uni-app 依赖

| 依赖                      | 说明                   | 安装命令                                  |
| ------------------------- | ---------------------- | ----------------------------------------- |
| `@dcloudio/uni-app`       | uni-app 核心           | 已包含在 uni-app 项目中                   |
| `@dcloudio/uni-app-plus`  | App 端支持             | 已包含                                    |
| `@dcloudio/uni-h5`        | H5 端支持              | 已包含                                    |
| `@dcloudio/uni-mp-weixin` | 微信小程序支持         | 已包含                                    |
| `uview-plus`              | uView2 UI 框架（推荐） | `npm install uview-plus`                  |
| `echarts-for-uniapp`      | uni-app 适配的 ECharts | `npm install echarts-for-uniapp echarts`  |
| `marked`                  | Markdown 解析库        | `npm install marked`                      |
| `shiki`                   | 代码高亮库（可选）     | `npm install shiki`（或使用后端高亮服务） |

---

## 文件替换规则

### 1. 入口文件替换

| 原文件路径             | 新文件路径          | 说明                                      |
| ---------------------- | ------------------- | ----------------------------------------- |
| `news-web/src/main.js` | `uniapp/main.js`    | 需要重写，移除 Vite/Element Plus 相关代码 |
| `news-web/index.html`  | `uniapp/index.html` | 保留基础结构，移除 Vite 相关配置          |

### 2. 路由文件替换

| 原文件路径                     | 新文件路径          | 说明                                         |
| ------------------------------ | ------------------- | -------------------------------------------- |
| `news-web/src/router/index.js` | `uniapp/pages.json` | 将 Vue Router 配置转换为 pages.json 页面配置 |

**转换规则：**

- Vue Router 的 `routes` 数组转换为 `pages.json` 的 `pages` 数组
- 路由的 `path` 转换为页面的 `path`
- 路由的 `name` 作为页面的名称标识
- 路由参数（如 `/article/:id`）需要在页面中通过 `onLoad` 接收

### 3. 视图文件替换

视图文件需要从 `news-web/src/views/` 复制到 `uniapp/pages/`，并进行以下修改：

| 原路径                            | 新路径                     | 主要修改                                 |
| --------------------------------- | -------------------------- | ---------------------------------------- |
| `views/Home.vue`                  | `pages/home/index.vue`     | 移除 Element Plus 组件，使用 uView2 组件 |
| `views/article/ArticleDetail.vue` | `pages/article/detail.vue` | 调整路由参数接收方式                     |
| `views/Category.vue`              | `pages/category/index.vue` | 同上                                     |
| `views/tag/index.vue`             | `pages/tag/index.vue`      | 同上                                     |
| `views/search/index.vue`          | `pages/search/index.vue`   | 同上                                     |
| `views/SchoolFile/index.vue`      | `pages/files/index.vue`    | 同上                                     |
| `views/Feedback/Feedback.vue`     | `pages/feedback/index.vue` | 同上                                     |
| `views/Notice/Notices.vue`        | `pages/notices/index.vue`  | 同上                                     |
| `views/Notice/NoticeDetail.vue`   | `pages/notices/detail.vue` | 同上                                     |
| `views/profile/index.vue`         | `pages/profile/index.vue`  | 同上                                     |
| `views/activity/index.vue`        | `pages/activity/index.vue` | 同上                                     |

**注意事项：**

- 所有文件路径需要使用相对路径或 `@/` 别名（需在 `manifest.json` 中配置）
- 移除所有 Element Plus 组件引用
- 移除 `vue-router` 的 `useRouter`、`useRoute` 等 API
- 使用 uni-app 的导航 API：`uni.navigateTo`、`uni.redirectTo`、`uni.switchTab` 等

### 4. 组件文件替换

组件文件从 `news-web/src/components/` 复制到 `uniapp/components/`，需要修改：

| 原路径                               | 新路径                                | 主要修改                            |
| ------------------------------------ | ------------------------------------- | ----------------------------------- |
| `components/SvgIcon/index.vue`       | `components/svg-icon/index.vue`       | 使用 uni-app 图标方案               |
| `components/Layout/Header.vue`       | `components/layout/header.vue`        | 移除 Element Plus，使用 uView2 组件 |
| `components/Layout/Sidebar.vue`      | `components/layout/sidebar.vue`       | 同上，或改为底部导航栏              |
| `components/Article/ArticleCard.vue` | `components/article/article-card.vue` | 移除 Element Plus，使用 uView2 组件 |
| `components/Article/CommentItem.vue` | `components/article/comment-item.vue` | 同上                                |
| `components/AIChat/index.vue`        | `components/ai-chat/index.vue`        | 测试兼容性                          |
| `components/FileIcon/index.vue`      | `components/file-icon/index.vue`      | 同上                                |
| `components/FilePreview/index.vue`   | `components/file-preview/index.vue`   | 使用 `web-view` 或后端转图片方案    |
| `components/Login/LoginModal.vue`    | `components/login/login-modal.vue`    | 改为页面或弹窗                      |

### 5. API 文件替换

API 文件结构可以保持不变，从 `news-web/src/api/` 复制到 `uniapp/api/`：

| 原路径         | 新路径         | 说明                   |
| -------------- | -------------- | ---------------------- |
| `api/index.js` | `api/index.js` | 需要修改请求工具       |
| `api/**/*.js`  | `api/**/*.js`  | 保持结构，修改导入路径 |

### 6. 工具文件替换

工具文件从 `news-web/src/utils/` 复制到 `uniapp/utils/`：

| 原路径                   | 新路径                    | 主要修改                                     |
| ------------------------ | ------------------------- | -------------------------------------------- |
| `utils/request.js`       | `utils/request.js`        | 将 `axios` 替换为 `uni.request`              |
| `utils/cookie.js`        | `utils/cookie.js`         | 改为使用 `uni.setStorage` / `uni.getStorage` |
| `utils/filterElement.js` | `utils/filter-element.js` | 测试兼容性，可能需要调整                     |

### 7. 状态管理文件替换

状态管理文件从 `news-web/src/stores/` 复制到 `uniapp/stores/`：

| 原路径            | 新路径            | 说明                           |
| ----------------- | ----------------- | ------------------------------ |
| `stores/index.js` | `stores/index.js` | 基本不需要修改，Pinia 完全兼容 |

### 8. 样式文件替换

样式文件从 `news-web/src/styles/` 复制到 `uniapp/styles/` 或 `uniapp/common/`：

| 原路径                  | 新路径                  | 说明                         |
| ----------------------- | ----------------------- | ---------------------------- |
| `styles/global.scss`    | `styles/global.scss`    | 移除 Element Plus 相关样式   |
| `styles/variables.scss` | `styles/variables.scss` | 可保留，在 `uni.scss` 中引入 |

### 9. 资源文件替换

| 原路径                 | 新路径                | 说明                               |
| ---------------------- | --------------------- | ---------------------------------- |
| `src/assets/images/**` | `static/images/**`    | uni-app 静态资源放在 `static` 目录 |
| `src/assets/icons/**`  | `static/icons/**`     | 同上                               |
| `src/icons/svg/**`     | `static/icons/svg/**` | 同上，或使用图标字体               |

### 10. 配置文件替换

| 原文件路径                | 新文件路径             | 说明                           |
| ------------------------- | ---------------------- | ------------------------------ |
| `news-web/vite.config.js` | 删除                   | uni-app 不需要 Vite 配置       |
| `news-web/index.html`     | `uniapp/index.html`    | 简化，移除 Vite 相关脚本       |
| -                         | `uniapp/manifest.json` | uni-app 配置文件，已存在需更新 |
| -                         | `uniapp/pages.json`    | uni-app 页面配置，需从路由转换 |
| `news-web/jsconfig.json`  | `uniapp/jsconfig.json` | 更新路径别名配置               |
| `news-web/package.json`   | `uniapp/package.json`  | 更新依赖列表                   |

---

## 路由配置替换

### Vue Router 到 pages.json 转换示例

**原 Vue Router 配置：**

```javascript
{
  path: '/article/:id',
  name: 'ArticleDetail',
  component: () => import('@/views/article/ArticleDetail.vue')
}
```

**转换为 pages.json：**

```json
{
  "path": "pages/article/detail",
  "style": {
    "navigationBarTitleText": "文章详情"
  }
}
```

**页面中接收参数：**

```javascript
// 在 ArticleDetail.vue 中
export default {
  onLoad(options) {
    const id = options.id; // 获取路由参数
  },
};
```

### 导航 API 替换

| Vue Router API            | uni-app API                              | 说明                                 |
| ------------------------- | ---------------------------------------- | ------------------------------------ |
| `router.push('/path')`    | `uni.navigateTo({ url: '/pages/path' })` | 保留当前页面，跳转到应用内的某个页面 |
| `router.replace('/path')` | `uni.redirectTo({ url: '/pages/path' })` | 关闭当前页面，跳转到应用内的某个页面 |
| `router.back()`           | `uni.navigateBack()`                     | 返回上一页面                         |
| `router.go(-1)`           | `uni.navigateBack({ delta: 1 })`         | 返回指定页面数                       |
| `$route.params.id`        | `onLoad(options)` 中的 `options.id`      | 获取路由参数                         |
| `$route.query.id`         | `onLoad(options)` 中的 `options.id`      | 获取查询参数                         |

---

## API 请求替换

### axios 到 uni.request 转换

**原 axios 配置：**

```javascript
import axios from "axios";
const service = axios.create({
  baseURL: import.meta.env.VITE_APP_BASE_API,
  timeout: 5000,
});
```

**转换为 uni.request：**

```javascript
// utils/request.js
const baseURL = process.env.VUE_APP_BASE_API || "http://localhost:8800";

const request = (options) => {
  return new Promise((resolve, reject) => {
    uni.request({
      url: baseURL + options.url,
      method: options.method || "GET",
      data: options.data,
      header: {
        "Content-Type": "application/json",
        Authorization: uni.getStorageSync("token") || "",
      },
      timeout: 5000,
      success: (res) => {
        if (res.statusCode === 200) {
          if (res.data.code === 200) {
            resolve(res.data);
          } else if (res.data.code === 401) {
            // 处理登录过期
            uni.removeStorageSync("token");
            uni.reLaunch({ url: "/pages/login/index" });
            reject(new Error("登录已过期"));
          } else {
            reject(new Error(res.data.message || "请求失败"));
          }
        } else {
          reject(new Error("网络请求失败"));
        }
      },
      fail: (err) => {
        reject(err);
      },
    });
  });
};

export default request;
```

### 使用方式转换

**原 axios 使用：**

```javascript
import request from "@/utils/request";
request.get("/api/article/list");
request.post("/api/article/create", { title: "标题" });
```

**转换为 uni.request：**

```javascript
import request from "@/utils/request";
request({ url: "/article/list", method: "GET" });
request({ url: "/article/create", method: "POST", data: { title: "标题" } });
```

---

## 组件替换规则

### uView2 安装和配置

**安装 uView2：**

```bash
npm install uview-plus
```

**在 main.js 中引入和配置：**

```javascript
import { createSSRApp } from "vue";
import App from "./App.vue";
import uviewPlus from "uview-plus";

export function createApp() {
  const app = createSSRApp(App);
  app.use(uviewPlus);
  return {
    app,
  };
}
```

**在 uni.scss 中引入样式：**

```scss
@import "uview-plus/theme.scss";
```

**在 App.vue 中引入基础样式：**

```vue
<style lang="scss">
@import "uview-plus/index.scss";
</style>
```

**在 pages.json 中配置 easycom：**

```json
{
  "easycom": {
    "^u-(.*)": "uview-plus/components/u-$1/u-$1.vue"
  }
}
```

更多配置请参考 [uView2 官方文档](https://uviewui.com/components/install.html)

### Element Plus 组件替换对照表

| Element Plus 组件   | uni-app 替代方案                          | 说明                                                |
| ------------------- | ----------------------------------------- | --------------------------------------------------- |
| `<el-button>`       | `<u-button>` 或 `<button>`                | 使用 uView2 的 `u-button` 组件（推荐）或原生 button |
| `<el-input>`        | `<u-input>` 或 `<input>`                  | 使用 uView2 的 `u-input` 组件（推荐）或原生 input   |
| `<el-form>`         | `<u-form>` 或 `<form>`                    | 使用 uView2 的 `u-form` 组件（推荐）或原生 form     |
| `<el-table>`        | `<u-table>` 或自定义列表                  | 使用 uView2 的 `u-table` 组件（推荐）或自定义实现   |
| `<el-pagination>`   | `<u-pagination>`                          | 使用 uView2 的 `u-pagination` 组件                  |
| `<el-dialog>`       | `<u-popup>`                               | 使用 uView2 的 `u-popup` 组件                       |
| `<el-message>`      | `uni.showToast()` 或 `uToast.show()`      | 使用 uni-app API 或 uView2 的 Toast                 |
| `<el-notification>` | `uni.showToast()` 或 `uToast.show()`      | 使用 uni-app API 或 uView2 的 Toast                 |
| `<el-loading>`      | `uni.showLoading()` / `uni.hideLoading()` | 使用 uni-app API                                    |
| `<el-menu>`         | `<u-navbar>` 或自定义导航                 | 使用 uView2 的 `u-navbar` 组件或自定义              |
| `<el-icon>`         | `<u-icon>` 或 `<uni-icons>`               | 使用 uView2 的 `u-icon` 组件（推荐）或 uni-icons    |
| `<el-upload>`       | `<u-upload>`                              | 使用 uView2 的 `u-upload` 组件                      |
| `<el-image>`        | `<u-image>` 或 `<image>`                  | 使用 uView2 的 `u-image` 组件（推荐）或原生 image   |
| `<el-link>`         | `<navigator>`                             | 使用原生 navigator 组件                             |
| `<el-tag>`          | `<u-tag>`                                 | 使用 uView2 的 `u-tag` 组件                         |
| `<el-card>`         | `<u-card>`                                | 使用 uView2 的 `u-card` 组件                        |
| `<el-breadcrumb>`   | 自定义面包屑                              | 需要自定义实现                                      |

---

## 样式文件替换

### SCSS 变量引入

**原 vite.config.js 配置：**

```javascript
css: {
  preprocessorOptions: {
    scss: {
      additionalData: '@use "@/styles/variables.scss" as *;';
    }
  }
}
```

**转换为 uni-app：**
在 `uni.scss` 文件中引入：

```scss
@import "@/styles/variables.scss";
```

### 全局样式

**原 main.js：**

```javascript
import "@/styles/global.scss";
```

**转换为 uni-app：**
在 `App.vue` 的 `<style>` 中引入：

```vue
<style lang="scss">
@import "@/styles/global.scss";
</style>
```

### 移除的样式导入

以下样式需要移除，因为它们属于 Element Plus 或其他不兼容的库：

- `element-plus/dist/index.css`
- `element-plus/theme-chalk/dark/css-vars.css`
- `mavon-editor/dist/css/index.css`
- `@fortawesome/fontawesome-free/css/all.min.css`
- `normalize.css`

---

## 配置文件替换

### manifest.json 配置

需要更新以下配置：

```json
{
  "name": "学校新闻管理系统",
  "appid": "",
  "description": "学校新闻管理系统 uni-app 版本",
  "versionName": "1.0.0",
  "versionCode": "100",
  "vueVersion": "3",
  "h5": {
    "router": {
      "mode": "hash"
    },
    "devServer": {
      "port": 3000,
      "proxy": {
        "/api": {
          "target": "http://localhost:8800",
          "changeOrigin": true,
          "pathRewrite": {
            "^/api": ""
          }
        }
      }
    }
  },
  "mp-weixin": {
    "appid": "",
    "setting": {
      "urlCheck": false
    }
  }
}
```

### pages.json 配置

需要将所有路由转换为页面配置，示例：

```json
{
  "pages": [
    {
      "path": "pages/home/index",
      "style": {
        "navigationBarTitleText": "首页"
      }
    },
    {
      "path": "pages/article/detail",
      "style": {
        "navigationBarTitleText": "文章详情"
      }
    }
  ],
  "globalStyle": {
    "navigationBarTextStyle": "black",
    "navigationBarTitleText": "学校新闻",
    "navigationBarBackgroundColor": "#F8F8F8",
    "backgroundColor": "#F8F8F8"
  },
  "tabBar": {
    "color": "#7A7E83",
    "selectedColor": "#3cc51f",
    "borderStyle": "black",
    "backgroundColor": "#ffffff",
    "list": [
      {
        "pagePath": "pages/home/index",
        "iconPath": "static/tab-home.png",
        "selectedIconPath": "static/tab-home-current.png",
        "text": "首页"
      }
    ]
  }
}
```

### jsconfig.json 配置

更新路径别名：

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src/**/*"]
}
```

---

## 环境变量替换

### 原环境变量（Vite）

- `import.meta.env.VITE_APP_BASE_API`
- `import.meta.env.VITE_APP_TITLE`
- `import.meta.env.VITE_APP_ENV`

### uni-app 环境变量

**方式一：使用 manifest.json**

```json
{
  "h5": {
    "devServer": {
      "env": {
        "VUE_APP_BASE_API": "http://localhost:8800"
      }
    }
  }
}
```

**方式二：创建 config.js**

```javascript
// config.js
const config = {
  development: {
    baseURL: "http://localhost:8800",
  },
  production: {
    baseURL: "https://api.example.com",
  },
};

export default config[process.env.NODE_ENV || "development"];
```

---

## 构建工具替换

### 原构建方式（Vite）

```bash
npm run dev      # 开发服务器
npm run build    # 生产构建
npm run preview  # 预览构建结果
```

### uni-app 构建方式

1. **使用 HBuilderX**（推荐）

   - 打开项目
   - 运行 -> 运行到浏览器 / 运行到小程序模拟器 / 发行

2. **使用 CLI**
   ```bash
   npm run dev:h5          # H5 开发
   npm run dev:mp-weixin   # 微信小程序开发
   npm run dev:app         # App 开发
   npm run build:h5         # H5 生产构建
   npm run build:mp-weixin  # 微信小程序构建
   ```

---

## 特殊功能处理

### 1. 文件预览功能

**原代码（使用 @vue-office）：**

```javascript
import { DocxPreview } from "@vue-office/docx";
```

**替换方案（小程序推荐）：**

- **方案一：使用 web-view 组件预览**（适合 PDF）
  ```vue
  <web-view :src="docUrl"></web-view>
  ```
- **方案二：后端转图片预览**（推荐，性能好）
  后端将 Office 文档转换为图片，前端使用 `<image>` 组件显示
- **方案三：使用后端预览服务**
  通过后端接口返回预览链接，使用 `web-view` 加载

### 2. 文件下载功能

**原代码（使用 file-saver）：**

```javascript
import { saveAs } from "file-saver";
saveAs(blob, "file.docx");
```

**替换为 uni-app（小程序原生方案）：**

```javascript
// utils/file-download.js
export const downloadFile = (fileUrl, fileName) => {
  return new Promise((resolve, reject) => {
    uni.downloadFile({
      url: fileUrl,
      success: (res) => {
        if (res.statusCode === 200) {
          // 小程序会自动保存到本地，用户可以通过右上角菜单打开文件
          uni.showToast({
            title: "下载成功",
            icon: "success",
          });
          resolve(res.tempFilePath);
        } else {
          reject(new Error("下载失败"));
        }
      },
      fail: (err) => {
        reject(err);
      },
    });
  });
};
```

### 3. 富文本编辑器

**替换方案（小程序原生方案）：**

- **方案一：使用 uni-app 原生 `editor` 组件**（推荐）
  ```vue
  <editor
    :placeholder="请输入内容"
    @input="onEditorInput"
    :show-img-size="true"
    :show-img-toolbar="true"
    :show-img-resize="true"
  ></editor>
  ```
- **方案二：后端转图片方案**
  在 PC 端使用富文本编辑器，保存时将内容转为图片，小程序端直接显示图片

### 4. 图表功能

**替换方案（推荐使用 echarts-for-uniapp）：**

```bash
npm install echarts-for-uniapp echarts
```

安装后需要在 `pages.json` 中配置 easycom：

```json
{
  "easycom": {
    "autoscan": true,
    "custom": {
      "^echarts": "echarts-for-uniapp/components/echarts/echarts"
    }
  }
}
```

使用示例：

```vue
<template>
  <view class="chart-container">
    <echarts :option="chartOption" :canvasId="canvasId"></echarts>
  </view>
</template>

<script>
import { ref } from "vue";
import * as echarts from "echarts/core";

export default {
  setup() {
    const canvasId = ref("chart-canvas-" + Date.now());
    const chartOption = ref({
      xAxis: { type: "category", data: ["Mon", "Tue", "Wed"] },
      yAxis: { type: "value" },
      series: [{ data: [120, 200, 150], type: "bar" }],
    });
    return { chartOption, canvasId };
  },
};
</script>
```

或使用 `u-charts`（uView2 组件，更简单，但功能相对较少）：

```vue
<u-charts type="column" :data="chartData" />
```

### 5. 图标处理

**替换方案（小程序推荐）：**

- 使用 `u-icon`（uView2 组件，推荐）
  ```vue
  <u-icon name="home" size="20" color="#333"></u-icon>
  ```
- 使用 `uni-icons` 组件
  ```vue
  <uni-icons type="home" size="20"></uni-icons>
  ```
- 使用 iconfont 图标字体（需要转换为 base64 或使用图片）
- 使用 SVG 转为图片或使用 `<image>` 组件

**移除所有图标字体库**（@mdi/font, @fortawesome/fontawesome-free），小程序不支持字体文件加载

### 6. 代码高亮功能

**替换方案（小程序推荐）：**

- **方案一：使用后端高亮服务**（推荐，性能最好）
  后端将代码转换为高亮的 HTML 或图片，前端直接显示
- **方案二：使用 shiki**（纯 JavaScript，兼容小程序）

  ```bash
  npm install shiki
  ```

  ```javascript
  import { getHighlighter } from "shiki";

  const highlighter = await getHighlighter({ theme: "github-dark" });
  const html = highlighter.codeToHtml(code, { lang: "javascript" });
  ```

  注意：shiki 体积较大，建议按需加载或使用后端服务

- **方案三：移除高亮功能**
  直接使用 `<text>` 组件显示代码，或使用等宽字体样式

---

## 转换检查清单

### 依赖检查

- [ ] 移除所有 Vite 相关依赖
- [ ] 移除 Element Plus 及相关依赖
- [ ] 移除 vue-router
- [ ] 移除不兼容的第三方库
- [ ] 安装 uni-ui 或 uView2（推荐安装 uView2）

### 文件检查

- [ ] 转换所有视图文件到 pages 目录
- [ ] 转换所有组件到 components 目录
- [ ] 转换 API 文件并更新请求工具
- [ ] 转换工具文件
- [ ] 转换样式文件
- [ ] 移动静态资源到 static 目录

### 代码检查

- [ ] 移除所有 Element Plus 组件引用
- [ ] 替换所有 Vue Router API
- [ ] 替换所有 axios 请求为 uni.request
- [ ] 替换所有 Cookie 操作为 Storage
- [ ] 更新所有导入路径
- [ ] 移除所有条件编译代码，使用原生 API

### 配置检查

- [ ] 更新 manifest.json
- [ ] 更新 pages.json（从路由转换）
- [ ] 更新 jsconfig.json
- [ ] 更新 package.json

### 功能测试

- [ ] 页面路由跳转
- [ ] API 请求
- [ ] 用户登录/登出
- [ ] 数据展示
- [ ] 文件上传/下载（如需要）
- [ ] 各平台兼容性测试

---

## 注意事项

1. **使用原生 API**：优先使用 uni-app 原生 API，避免使用浏览器特定 API：

   - 网络请求：使用 `uni.request`，不使用 `axios` 或 `fetch`
   - 文件操作：使用 `uni.downloadFile`、`uni.saveFile`、`uni.getFileSystemManager`
   - 存储：使用 `uni.setStorage`、`uni.getStorage`，不使用 `localStorage` 或 `cookie`
   - 导航：使用 `uni.navigateTo`、`uni.redirectTo`，不使用 `vue-router`
   - 图片：使用 `<image>` 组件，支持懒加载和占位图

2. **性能优化**：

   - 图片使用 webp 格式
   - 合理使用懒加载
   - 避免过深的页面层级

3. **兼容性**：

   - 测试各个平台的功能
   - 注意不同平台的 API 差异
   - 注意样式在不同平台的显示效果

4. **权限配置**：

   - 在 manifest.json 中配置所需权限
   - 某些功能需要用户授权

5. **路由限制**：
   - uni-app 的页面栈最多 10 层
   - 超过 10 层需要使用 `uni.reLaunch` 或 `uni.redirectTo`

---

## 参考资源

- [uni-app 官方文档](https://uniapp.dcloud.net.cn/)
- [uni-ui 组件库](https://uniapp.dcloud.net.cn/component/uniui/uni-ui.html)
- [uView2 官方文档](https://uviewui.com/)
- [uView2 组件库](https://uviewui.com/components/install.html)
- [uni-app API 文档](https://uniapp.dcloud.net.cn/api/)

---

**文档版本：** v1.0
**最后更新：** 2025 年
