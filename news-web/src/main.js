import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import mavonEditor from 'mavon-editor'
import './../public/materialdesignicons.css'
// 样式导入
import '@/styles/global.scss'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import 'mavon-editor/dist/css/index.css'
import '@fortawesome/fontawesome-free/css/all.min.css'

// 应用组件
import App from './App.vue'
import router from './router'

// 插件和指令

// 全局组件
import SvgIcon from '@/components/SvgIcon/index.vue'

/**
 * 应用初始化函数
 * 配置Vue应用实例，注册插件、组件和指令
 */
function createVueApp() {
  const app = createApp(App)

  // 创建 Pinia 状态管理实例
  const pinia = createPinia()
  pinia.use(piniaPluginPersistedstate)

  // 注册状态管理
  app.use(pinia)

  // 注册路由
  app.use(router)

  // 注册 Element Plus UI 库
  app.use(ElementPlus, {
    locale: zhCn,
    size: 'default'
  })

  // 注册 Markdown 编辑器
  app.use(mavonEditor)

  // 注册全局组件
  app.component('svg-icon', SvgIcon)

  // 初始化插件

  return app
}

// 创建并挂载应用
const app = createVueApp()
app.mount('#app')

// 开发环境下的全局错误处理
if (process.env.NODE_ENV === 'development') {
  app.config.errorHandler = (err, instance, info) => {
    console.error('Vue应用错误:', err)
    console.error('错误信息:', info)
    console.error('组件实例:', instance)
  }

  // 全局警告处理
  app.config.warnHandler = (msg, instance, trace) => {
    console.warn('Vue应用警告:', msg)
    console.warn('警告追踪:', trace)
  }
}
