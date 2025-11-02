import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home.vue')
  },
  {
    path: '/article/:id',
    name: 'ArticleDetail',
    component: () => import('@/views/article/ArticleDetail.vue')
  },
  {
    path: '/category/:id',
    name: 'Category',
    component: () => import('@/views/Category.vue')
  },
  {
    path: '/tagList',
    name: 'TagList',
    component: () => import('@/views/tag/index.vue')
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('@/views/search/index.vue')
  },
  {
    path: '/files',
    name: 'Files',
    component: () => import('@/views/SchoolFile/index.vue')
  },
  {
    path: '/feedback',
    name: 'Feedback',
    component: () => import('@/views/Feedback/Feedback.vue')
  },
  {
    path: '/notices',
    name: 'Notices',
    component: () => import('@/views/Notice/Notices.vue')
  },
  {
    path: '/notice/:id',
    name: 'NoticeDetail',
    component: () => import('@/views/Notice/NoticeDetail.vue')
  },
  {
    path: '/test',
    name: '/test',
    component: () => import('@/views/test/test.vue')
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/views/profile/index.vue')
  },
  {
    path: '/activity',
    name: 'activity',
    component:() =>import('@/views/activity/index.vue')
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

export default router
