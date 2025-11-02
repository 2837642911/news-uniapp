<template>
  <div class="profile-page">
    <div class="container">
      <div class="content-layout">
        <!-- 左侧内容 -->
        <main class="main-column">
          <!-- 用户信息卡片 -->
          <section class="user-info">
            <div class="user-avatar">
              <el-avatar :size="80" :src="userInfo.avatar">
                {{ userInfo.nickname?.charAt(0) }}
              </el-avatar>
            </div>
            <div class="user-details">
              <h2 class="user-name">{{ userInfo.nickname }}</h2>
              <p class="user-email">{{ userInfo.email }}</p>
              <div class="user-stats">
                <div class="stat-item">
                  <span class="stat-number">{{ userInfo.articleCount || 0 }}</span>
                  <span class="stat-label">文章</span>
                </div>
                <div class="stat-item">
                  <span class="stat-number">{{ userInfo.commentCount || 0 }}</span>
                  <span class="stat-label">评论</span>
                </div>
                <div class="stat-item">
                  <span class="stat-number">{{ userInfo.favoriteCount || 0 }}</span>
                  <span class="stat-label">收藏</span>
                </div>
              </div>
            </div>
          </section>

          <!-- 导航标签 -->
          <section class="profile-nav">
            <el-tabs v-model="activeTab" @tab-change="handleTabChange">
              <el-tab-pane label="我的文章" name="articles">
                <MyArticles />
              </el-tab-pane>
              <el-tab-pane label="我的评论" name="comments">
                <MyComments />
              </el-tab-pane>
              <el-tab-pane label="我的收藏" name="favorites">
                <MyFavorites />
              </el-tab-pane>
              <el-tab-pane label="浏览历史" name="history">
                <MyHistory />
              </el-tab-pane>
            </el-tabs>
          </section>
        </main>

        <!-- 右侧边栏 -->
        <aside class="sidebar-column">
          <Sidebar />
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { userAPI } from '@/api'
import Sidebar from '@/components/Layout/Sidebar.vue'
import MyArticles from '@/views/profile/MyArticles.vue'
import MyComments from '@/views/profile/MyComments.vue'
import MyFavorites from '@/views/profile/MyFavorites.vue'
import MyHistory from '@/views/profile/MyHistory.vue'

const route = useRoute()

const userInfo = ref({})
const activeTab = ref('articles')

// 获取用户信息
const getUserInfo = async () => {
  try {
    const data = await userAPI.getProfile()
    userInfo.value = data
  } catch (error) {
    console.error('获取用户信息失败:', error)
  }
}

// 切换标签页
const handleTabChange = (tab) => {
  activeTab.value = tab
}

onMounted(() => {
  getUserInfo()
})
</script>

<style scoped lang="scss">
.profile-page {
  .content-layout {
    display: grid;
    grid-template-columns: 1fr 300px;
    gap: var(--spacing-xl);

    @media (max-width: 1199px) {
      grid-template-columns: 1fr 250px;
      gap: var(--spacing-lg);
    }

    @media (max-width: 991px) {
      grid-template-columns: 1fr;
      gap: var(--spacing-base);
    }
  }

  .user-info {
    background-color: var(--bg-primary);
    border-radius: 12px;
    padding: var(--spacing-xl);
    margin-bottom: var(--spacing-xl);
    display: flex;
    gap: var(--spacing-lg);
    align-items: center;

    .user-avatar {
      flex-shrink: 0;
    }

    .user-details {
      flex: 1;

      .user-name {
        font-size: var(--font-size-xl);
        font-weight: var(--font-weight-bold);
        color: var(--text-primary);
        margin: 0 0 var(--spacing-xs) 0;
      }

      .user-email {
        color: var(--text-secondary);
        margin: 0 0 var(--spacing-lg) 0;
      }

      .user-stats {
        display: flex;
        gap: var(--spacing-xl);

        .stat-item {
          text-align: center;

          .stat-number {
            display: block;
            font-size: var(--font-size-lg);
            font-weight: var(--font-weight-bold);
            color: var(--primary-color);
          }

          .stat-label {
            font-size: var(--font-size-sm);
            color: var(--text-tertiary);
          }
        }
      }
    }
  }

  .profile-nav {
    background-color: var(--bg-primary);
    border-radius: 12px;
    padding: var(--spacing-xl);
  }
}
</style>
