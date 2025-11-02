# 学校新闻 uni-app 项目

这是将 news-web 项目转换为 uni-app 的版本，支持多端发布（H5、小程序、App）。

## 项目结构

```
uniapp/
├── api/              # API 接口
├── components/       # 组件
├── pages/           # 页面
├── static/          # 静态资源
├── stores/          # Pinia 状态管理
├── styles/          # 样式文件
├── utils/           # 工具函数
├── App.vue          # 应用入口
├── main.js          # 主入口文件
├── manifest.json    # 应用配置
├── pages.json       # 页面配置
└── uni.scss         # 全局样式变量
```

## 安装依赖

```bash
npm install
```

## 开发运行

### H5 开发

```bash
npm run dev:h5
```

### 微信小程序开发

```bash
npm run dev:mp-weixin
```

### App 开发

使用 HBuilderX 打开项目，运行到 App

## 构建打包

### H5 构建

```bash
npm run build:h5
```

### 微信小程序构建

```bash
npm run build:mp-weixin
```

## 主要依赖

- **vue**: ^3.2.47
- **pinia**: 状态管理
- **pinia-plugin-persistedstate**: 状态持久化
- **uview-plus**: UI 组件库
- **dayjs**: 日期处理
- **marked**: Markdown 解析
- **sass**: CSS 预处理器

## 环境变量配置

在项目根目录创建 `.env` 文件：

```
VUE_APP_BASE_API=http://localhost:8080/api
```

## 注意事项

1. 使用 `uni.request` 替代 `axios` 进行网络请求
2. 使用 `uni.setStorage` / `uni.getStorage` 替代 `cookie`
3. 使用 `uni.navigateTo` / `uni.redirectTo` 替代 `vue-router`
4. 使用 `<image>` 组件替代 `<img>` 标签
5. 使用 `<view>` / `<text>` 替代 `<div>` / `<span>`

## 开发规范

- 使用 Vue 3 Composition API
- 使用 `<script setup>` 语法
- 使用 Pinia 进行状态管理
- 使用 SCSS 编写样式
- 遵循 uni-app 开发规范
