<template>
  <div class="profile-container">
    <!-- 头部信息 -->
    <div class="profile-header">
      <div class="header-content">
        <div class="avatar-section">
          <el-avatar
            :size="80"
            :src="userInfo.avatar"
            class="user-avatar"
          >
            <el-icon><User /></el-icon>
          </el-avatar>
          <div class="user-info">
            <h2>{{ userInfo.nickname || '用户' }}</h2>
            <p class="user-introduction">{{ userInfo.introduction || '这个人很神秘，还没有写简介' }}</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="profile-content">
      <!-- 标签页 -->
      <el-tabs v-model="activeTab" class="profile-tabs">
        <!-- 个人资料 -->
        <el-tab-pane label="个人资料" name="profile">
          <div class="profile-form">
            <el-form
              ref="profileFormRef"
              :model="profileForm"
              :rules="profileRules"
              label-width="100px"
              class="profile-form-content"
            >
              <el-form-item label="头像" prop="avatar">
                <div class="avatar-upload">
                  <el-upload
                    class="avatar-uploader"
                    :action="uploadUrl"
                    :headers="uploadHeaders"
                    :show-file-list="false"
                    :on-success="handleAvatarSuccess"
                    :before-upload="beforeAvatarUpload"
                  >
                    <img v-if="profileForm.avatar" :src="profileForm.avatar" class="avatar" />
                    <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
                  </el-upload>
                </div>
              </el-form-item>

              <el-form-item label="昵称" prop="nickname">
                <el-input v-model="profileForm.nickname" placeholder="请输入昵称" />
              </el-form-item>

              <el-form-item label="用户名" prop="username">
                <el-input v-model="profileForm.username" placeholder="用户名" disabled />
              </el-form-item>

              <el-form-item label="性别" prop="sex">
                <el-radio-group v-model="profileForm.sex">
                  <el-radio :label="1">男</el-radio>
                  <el-radio :label="2">女</el-radio>
                  <el-radio :label="0">保密</el-radio>
                </el-radio-group>
              </el-form-item>

              <el-form-item label="个人简介" prop="introduction">
                <el-input
                  v-model="profileForm.introduction"
                  type="textarea"
                  :rows="4"
                  placeholder="请输入个人简介"
                />
              </el-form-item>

              <el-form-item>
                <el-button type="primary" @click="updateProfile" :loading="updateLoading">
                  保存修改
                </el-button>
                <el-button @click="resetProfileForm">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>

        <!-- 修改密码 -->
        <el-tab-pane label="修改密码" name="password">
          <div class="password-section">
            <el-form
              ref="passwordFormRef"
              :model="passwordForm"
              :rules="passwordRules"
              label-width="120px"
              class="password-form"
            >
              <el-form-item label="当前密码" prop="oldPassword">
                <el-input
                  v-model="passwordForm.oldPassword"
                  type="password"
                  placeholder="请输入当前密码"
                  show-password
                />
              </el-form-item>

              <el-form-item label="新密码" prop="newPassword">
                <el-input
                  v-model="passwordForm.newPassword"
                  type="password"
                  placeholder="请输入新密码"
                  show-password
                />
              </el-form-item>

              <el-form-item label="确认新密码" prop="confirmPassword">
                <el-input
                  v-model="passwordForm.confirmPassword"
                  type="password"
                  placeholder="请再次输入新密码"
                  show-password
                />
              </el-form-item>

              <el-form-item>
                <el-button
                  type="primary"
                  @click="updatePassword"
                  :loading="passwordLoading"
                >
                  修改密码
                </el-button>
                <el-button @click="resetPasswordForm">重置</el-button>
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>
        <!-- 我的历史 -->
        <el-tab-pane label="我的历史" name="history">
          <div class="history-section">
            <div class="section-header">
              <h3>我的历史</h3>
              <el-button type="primary" @click="refreshHistory">刷新</el-button>
            </div>
            <div v-loading="historyLoading" class="history-list">
              <div v-if="myHistory.length === 0" class="empty-state">
                <el-empty description="暂无浏览历史" />
              </div>
              <div v-else>
                <div
                  v-for="item in myHistory"
                  :key="item.id"
                  class="history-item"
                >
                  <div class="history-content">
                    <p class="history-title clickable" @click="goToArticle(item.id)">{{ item.title }}</p>
                    <div class="history-meta">
                      <span class="history-time">
                        <el-icon><Clock /></el-icon>
                        {{ formatDate(item.behaviorTime) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <!-- 加载更多指示器 -->
            <div v-if="myHistory.length > 0" class="load-more-wrapper">
              <div v-if="historyLoading" class="loading-more">
                <el-icon class="is-loading"><Loading /></el-icon>
                <span>加载中...</span>
              </div>
              <div v-else-if="!hasMoreHistory" class="no-more-data">
                没有更多数据了
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 我的收藏 -->
        <el-tab-pane label="我的收藏" name="favorite">
          <div class="favorite-section">
            <div class="section-header">
              <h3>我的收藏</h3>
              <el-button type="primary" @click="refreshFavorite">刷新</el-button>
            </div>
            <div v-loading="favoriteLoading" class="favorite-list">
              <div v-if="myFavorite.length === 0" class="empty-state">
                <el-empty description="暂无收藏" />
              </div>
              <div v-else>
                <div
                  v-for="item in myFavorite"
                  :key="item.id"
                  class="favorite-item"
                >
                  <div class="favorite-content">
                    <p class="favorite-title clickable" @click="goToArticle(item.id)">{{ item.title }}</p>
                    <div class="favorite-meta">
                      <span class="favorite-time">
                        <el-icon><Clock /></el-icon>
                        {{ formatDate(item.behaviorTime) }}
                      </span>
                    </div>
                  </div>
                  <div class="favorite-actions">
                    <el-button
                      type="danger"
                      size="small"
                      @click="cancelFavorite(item.id)"
                    >
                      <el-icon><Delete /></el-icon>
                      取消收藏
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
            <!-- 加载更多指示器 -->
            <div v-if="myFavorite.length > 0" class="load-more-wrapper">
              <div v-if="favoriteLoading" class="loading-more">
                <el-icon class="is-loading"><Loading /></el-icon>
                <span>加载中...</span>
              </div>
              <div v-else-if="!hasMoreFavorite" class="no-more-data">
                没有更多数据了
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 我的评论 -->
        <el-tab-pane label="我的评论" name="comments">
          <div class="comments-section">
            <div class="section-header">
              <h3>我的评论</h3>
              <el-button type="primary" @click="refreshComments">刷新</el-button>
            </div>
            <div v-loading="commentsLoading" class="comments-list">
              <div v-if="myComments.length === 0" class="empty-state">
                <el-empty description="暂无评论" />
              </div>
              <div v-else>
                <div
                  v-for="comment in myComments"
                  :key="comment.id"
                  class="comment-item"
                >
                  <div class="comment-content">
                    <p class="comment-text">{{ comment.content }}</p>
                    <div class="comment-meta">
                      <span
                        class="comment-article clickable"
                        @click="goToArticle(comment.articleId)"
                      >
                        文章: {{ comment.articleTitle }}
                      </span>
                      <span class="comment-time">
                        <el-icon><Clock /></el-icon>
                        {{ formatDate(comment.createTime) }}
                      </span>
                    </div>
                  </div>
                  <div class="comment-actions">
                    <el-button
                      type="danger"
                      size="small"
                      @click="deleteComment(comment.id)"
                    >
                      <el-icon><Delete /></el-icon>
                      删除
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
            <!-- 加载更多指示器 -->
            <div v-if="myComments.length > 0" class="load-more-wrapper">
              <div v-if="commentsLoading" class="loading-more">
                <el-icon class="is-loading"><Loading /></el-icon>
                <span>加载中...</span>
              </div>
              <div v-else-if="!hasMoreComments" class="no-more-data">
                没有更多数据了
              </div>
            </div>
          </div>
        </el-tab-pane>

        <!-- 我的回复 -->
        <el-tab-pane label="我的回复" name="replies">
          <div class="replies-section">
            <div class="section-header">
              <h3>我的回复</h3>
              <el-button type="primary" @click="refreshReplies">刷新</el-button>
            </div>
            <div v-loading="repliesLoading" class="replies-list">
              <div v-if="myReplies.length === 0" class="empty-state">
                <el-empty description="暂无回复" />
              </div>
              <div v-else>
                <div
                  v-for="reply in myReplies"
                  :key="reply.id"
                  class="reply-item"
                >
                  <div class="reply-content">
                    <div class="reply-header">
                      <div class="reply-context">
                        回复 @{{ reply.replyNickname }}
                      </div>
                      <p class="reply-text">{{ reply.content }}</p>
                    </div>
                    <div class="reply-meta">
                      <span
                        class="reply-article clickable"
                        @click="goToArticle(reply.articleId)"
                      >
                        文章: {{ reply.articleTitle }}
                      </span>
                      <span class="reply-time">
                        <el-icon><Clock /></el-icon>
                        {{ formatDate(reply.createTime) }}
                      </span>
                    </div>
                  </div>
                  <div class="reply-actions">
                    <el-button
                      type="danger"
                      size="small"
                      @click="deleteReply(reply.id)"
                    >
                      <el-icon><Delete /></el-icon>
                      删除
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
            <!-- 加载更多指示器 -->
            <div v-if="myReplies.length > 0" class="load-more-wrapper">
              <div v-if="repliesLoading" class="loading-more">
                <el-icon class="is-loading"><Loading /></el-icon>
                <span>加载中...</span>
              </div>
              <div v-else-if="!hasMoreReplies" class="no-more-data">
                没有更多数据了
              </div>
            </div>
          </div>
        </el-tab-pane>




        <!-- 反馈 -->
        <el-tab-pane label="反馈" name="feedback">
          <div class="feedback-section">
            <div class="section-header">
              <h3>意见反馈</h3>
              <p class="section-desc">您的建议是我们改进的动力</p>
            </div>

            <el-form
              ref="feedbackFormRef"
              :model="feedbackForm"
              :rules="feedbackRules"
              label-width="120px"
              class="feedback-form"
            >
              <el-form-item label="反馈类型" prop="type">
                <el-select v-model="feedbackForm.type" placeholder="请选择反馈类型">
                  <el-option label="新闻内容问题" value="news" />
                  <el-option label="功能建议" value="suggestion" />
                  <el-option label="问题反馈" value="bug" />
                  <el-option label="其他" value="other" />
                </el-select>
              </el-form-item>

              <el-form-item label="反馈内容" prop="content">
                <el-input
                  v-model="feedbackForm.content"
                  type="textarea"
                  :rows="6"
                  placeholder="请详细描述您的反馈内容,如果反馈的是新闻内容问题，请提供新闻标题和链接（空一行输入）"
                />
              </el-form-item>

              <el-form-item label="联系方式(可选)" prop="contact">
                <el-input
                  v-model="feedbackForm.contact"
                  placeholder="请输入您的邮箱或电话 (方便我们回复您)"
                />

              </el-form-item>

              <el-form-item>
                <div class="anonymous-option">
                  <el-checkbox v-model="feedbackForm.isAnonymous">
                    匿名提交 (选中后不会记录您的身份信息)
                  </el-checkbox>
                </div>
              </el-form-item>

              <el-form-item>
                <el-button
                  type="primary"
                  @click="submitFeedback"
                  :loading="feedbackLoading"
                >
                  {{ feedbackForm.isAnonymous ? '匿名提交' : '提交反馈' }}
                </el-button>
                <el-button @click="resetFeedbackForm">重置</el-button>
              </el-form-item>
            </el-form>

            <!-- 反馈历史 -->
            <div class="feedback-history">
              <div class="feedback-history-header">
                <h4>反馈历史</h4>
                <span class="feedback-count">{{ feedbackTotal }} 条记录</span>
              </div>
              <div v-loading="feedbackHistoryLoading" class="feedback-cards-container">
                <div v-if="feedbackHistory.length === 0" class="empty-state">
                  <el-empty description="暂无反馈记录" />
                </div>
                <div v-else class="feedback-cards">
                  <div
                    v-for="feedback in feedbackHistory"
                    :key="feedback.id"
                    class="feedback-card"
                  >
                    <!-- 左侧内容区域 -->
                    <div class="feedback-card-content">
                      <!-- 反馈内容 -->
                      <div class="feedback-content-section">
                        <h5 class="section-title">反馈内容</h5>
                        <p class="feedback-content">{{ feedback.content }}</p>
                      </div>

                      <!-- 回复内容 -->
                      <div class="feedback-reply-section" v-if="feedback.replyContent">
                        <h5 class="section-title">官方回复</h5>

                        {{ feedback.replyContent }}

                      </div>
                      <div class="feedback-reply-section" v-else>
                        <h5 class="section-title">官方回复</h5>

                        暂无回复，我们会尽快处理

                      </div>
                    </div>

                    <!-- 右侧元数据区域 -->
                    <div class="feedback-card-meta">
                      <!-- 反馈类型 -->
                      <div class="feedback-meta-item">
                        <span class="meta-label">问题类型:</span>
                        <span class="meta-value" style="color: var(--el-color-primary)">{{ getFeedbackTypeText(feedback.type) }}</span>
                      </div>

                      <!-- 处理状态 -->
                      <div class="feedback-meta-item">
                        <span class="meta-label">处理状态:</span>
                        <span class="meta-value" style="color: var(--el-color-danger)">{{  getFeedbackStatusText(feedback.status) }}</span>
                      </div>

                      <!-- 提交时间 -->
                      <div class="feedback-meta-item">
                        <span class="meta-label">提交时间:</span>
                        <div class="feedback-time">
                          <el-icon><Clock /></el-icon>
                          <span>{{ formatDate(feedback.createTime) }}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 加载更多状态 -->
                  <div v-if="feedbackLoading" class="loading-more">
                    <el-icon class="is-loading"><Loading /></el-icon>
                    <span>加载中...</span>
                  </div>
                  <div v-else-if="!hasMoreFeedback" class="no-more-data">
                    没有更多数据了
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { User, Plus, Clock, Delete, Loading, InfoFilled } from '@element-plus/icons-vue'
import { useNewsStore } from '@/stores/index.js'
import { getMyCommentsApi, getMyRepliesApi, delMyCommentApi, getMyHistoryApi, getMyFavoriteApi } from '@/api/user/index.js'
import { favoriteArticleApi } from '@/api/article/index.js'
import { getProfileFeedbackApi, addFeedbackApi } from '@/api/feedback/index.js'

// Store
const newsStore = useNewsStore()

// Router
const router = useRouter()

// 响应式数据 - 从sessionStorage恢复当前tab状态
const activeTab = ref(sessionStorage.getItem('profileActiveTab') || 'profile')
const updateLoading = ref(false)
const passwordLoading = ref(false)
const feedbackLoading = ref(false)
const feedbackHistoryLoading = ref(false)

// 模拟用户信息
// 用户信息 - 从store获取
const userInfo = computed(() => newsStore.userInfo || {})

// 个人资料表单
const profileForm = reactive({
  nickname: '',
  avatar: '',
  username: '',
  sex: null,
  introduction: ''
})

// 监听store中的userInfo变化，同步到表单
watch(() => newsStore.userInfo, (newUserInfo) => {
  if (newUserInfo) {
    profileForm.nickname = newUserInfo.nickname || ''
    profileForm.avatar = newUserInfo.avatar || ''
    profileForm.username = newUserInfo.username || ''
    profileForm.sex = newUserInfo.sex || null
    profileForm.introduction = newUserInfo.introduction || ''
  }
}, { immediate: true })

// 密码表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 反馈表单
const feedbackForm = reactive({
  type: '',
  content: '',
  contact: '',
  isAnonymous: false
})

// 我的评论数据 - 无限滚动
const myComments = ref([])
const commentsCurrentPage = ref(1)
const commentsPageSize = ref(10)
const commentsTotal = ref(0)
const commentsLoading = ref(false)
const hasMoreComments = ref(true)

// 我的回复数据 - 无限滚动
const myReplies = ref([])
const repliesCurrentPage = ref(1)
const repliesPageSize = ref(10)
const repliesTotal = ref(0)
const repliesLoading = ref(false)
const hasMoreReplies = ref(true)

// 我的历史数据 - 无限滚动
const myHistory = ref([])
const historyCurrentPage = ref(1)
const historyPageSize = ref(10)
const historyTotal = ref(0)
const historyLoading = ref(false)
const hasMoreHistory = ref(true)

// 我的收藏数据 - 无限滚动
const myFavorite = ref([])
const favoriteCurrentPage = ref(1)
const favoritePageSize = ref(10)
const favoriteTotal = ref(0)
const favoriteLoading = ref(false)
const hasMoreFavorite = ref(true)


// 反馈历史数据 - 无限滚动
const feedbackHistory = ref([])
const feedbackCurrentPage = ref(1)
const feedbackPageSize = ref(10)
const feedbackTotal = ref(0)
const hasMoreFeedback = ref(true)

// 表单引用
const profileFormRef = ref()
const passwordFormRef = ref()
const feedbackFormRef = ref()

// 上传配置
const uploadUrl = ref('/api/upload/avatar')
const uploadHeaders = computed(() => ({
  'Authorization': 'Bearer mock-token'
}))

// 表单验证规则
const profileRules = {
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  introduction: [
    { max: 200, message: '个人简介不能超过200个字符', trigger: 'blur' }
  ]
}

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const feedbackRules = {
  type: [
    { required: true, message: '请选择反馈类型', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入反馈内容', trigger: 'blur' },
    { min: 10, max: 500, message: '反馈内容长度在 10 到 500 个字符', trigger: 'blur' }
  ]
}

// 工具函数
const formatDate = (date) => {
  return date
}

const getFeedbackTypeText = (type) => {
  const typeMap = {
    news: '新闻内容问题',
    suggestion: '功能建议',
    bug: '问题反馈',
    other: '其他'
  }
  return typeMap[type] || '未知'
}

const getFeedbackStatusText = (status) => {
  const statusMap = {
    0: '待收到',
    1: '处理中',
    2: '您的反馈已收到，我们将重点标记',
    3: '以改进完成'
  }
  return statusMap[status] || '未知'
}

// 更新个人资料
const updateProfile = async () => {
  updateLoading.value = true
  try {
    // 调用更新个人资料接口
    const { updateProfileApi } = await import('@/api/user/index.js')
    await updateProfileApi({
      nickname: profileForm.nickname,
      avatar: profileForm.avatar,
      sex: profileForm.sex,
      introduction: profileForm.introduction
    })

    // 更新store中的用户信息
    const updatedUserInfo = {
      ...newsStore.userInfo,
      nickname: profileForm.nickname,
      avatar: profileForm.avatar,
      sex: profileForm.sex,
      introduction: profileForm.introduction
    }
    newsStore.setUserInfo(updatedUserInfo)
    ElMessage.success('个人资料更新成功')
  } catch (error) {
    ElMessage.error('更新失败，请重试')
  } finally {
    updateLoading.value = false
  }
}

const resetProfileForm = () => {
  Object.assign(profileForm, {
    nickname: userInfo.value.nickname || '',
    avatar: userInfo.value.avatar || '',
    username: userInfo.value.username || '',
    sex: userInfo.value.sex || null,
    introduction: userInfo.value.introduction || ''
  })
}

const handleAvatarSuccess = (response) => {
  if (response && response.data) {
    profileForm.avatar = response.data
    ElMessage.success('头像上传成功')
  } else {
    ElMessage.error('头像上传失败')
  }
}

const beforeAvatarUpload = (file) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPG) {
    ElMessage.error('头像图片只能是 JPG/PNG 格式!')
  }
  if (!isLt2M) {
    ElMessage.error('头像图片大小不能超过 2MB!')
  }
  return isJPG && isLt2M
}

const updatePassword = async () => {
  // 先进行表单验证
  try {
    await passwordRef.value.validate()
  } catch (error) {
    ElMessage.error('两次输入密码不一致')
    return
  }



  passwordLoading.value = true
  try {
    // 调用修改密码接口
    const { updatePwdApi } = await import('@/api/user/index.js')
    await updatePwdApi({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })

    ElMessage.success('密码修改成功，请重新登录')
    resetPasswordForm()

    // 密码修改成功后自动退出登录
    await newsStore.logout()

    // 跳转到首页或登录页面
    window.location.href = '/'
  } catch (error) {
    ElMessage.error('密码修改失败，请检查旧密码是否正确')
  } finally {
    passwordLoading.value = false
  }
}

const resetPasswordForm = () => {
  Object.assign(passwordForm, {
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
}

// 获取评论数据 - 支持无限滚动
const getMyComments = async (isLoadMore = false) => {
  commentsLoading.value = true
  try {
    const response = await getMyCommentsApi({
      pageNum: commentsCurrentPage.value,
      pageSize: commentsPageSize.value
    })
    if (response && response.data) {
      const newComments = response.data.records || response.data || []
      myComments.value = isLoadMore ? [...myComments.value, ...newComments] : newComments
      commentsTotal.value = response.data.total || 0
      hasMoreComments.value = myComments.value.length < commentsTotal.value
    }
  } catch (error) {
    console.error('获取我的评论失败:', error)
    ElMessage.error('获取评论失败，请重试')
  } finally {
    commentsLoading.value = false
  }
}

// 加载更多评论
const loadMoreComments = async () => {
  if (commentsLoading.value || !hasMoreComments.value) return
  commentsCurrentPage.value += 1
  await getMyComments(true)
}

// 初始加载评论
const loadMyComments = async () => {
  commentsCurrentPage.value = 1
  myComments.value = []
  hasMoreComments.value = true
  await getMyComments()
}

const deleteComment = async (commentId) => {
  try {
    await ElMessageBox.confirm('确定要删除这条评论吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    // 调用后端API删除评论
    await delMyCommentApi([commentId])

    // 从前端数组中移除
    myComments.value = myComments.value.filter(comment => comment.id !== commentId)

    // 更新总数
    commentsPagination.value.total -= 1

    ElMessage.success('评论删除成功')
  } catch (error) {
    if (error === 'cancel') {
      // 用户取消删除，不显示错误信息
      return
    }
    console.error('删除评论失败:', error)
    ElMessage.error('删除评论失败，请重试')
  }
}

// 获取回复数据 - 支持无限滚动
const getMyReplies = async (isLoadMore = false) => {
  repliesLoading.value = true
  try {
    const response = await getMyRepliesApi({
      pageNum: repliesCurrentPage.value,
      pageSize: repliesPageSize.value
    })
    if (response && response.data) {
      const newReplies = response.data.records || response.data || []
      myReplies.value = isLoadMore ? [...myReplies.value, ...newReplies] : newReplies
      repliesTotal.value = response.data.total || 0
      hasMoreReplies.value = myReplies.value.length < repliesTotal.value
    }
  } catch (error) {
    console.error('获取我的回复失败:', error)
    ElMessage.error('获取回复失败，请重试')
  } finally {
    repliesLoading.value = false
  }
}

// 加载更多回复
const loadMoreReplies = async () => {
  if (repliesLoading.value || !hasMoreReplies.value) return
  repliesCurrentPage.value += 1
  await getMyReplies(true)
}

// 初始加载回复
const loadMyReplies = async () => {
  repliesCurrentPage.value = 1
  myReplies.value = []
  hasMoreReplies.value = true
  await getMyReplies()
}

// 获取历史记录数据 - 支持无限滚动
const getMyHistory = async (isLoadMore = false) => {
  historyLoading.value = true
  try {
    const response = await getMyHistoryApi({
      pageNum: historyCurrentPage.value,
      pageSize: historyPageSize.value
    })
    if (response && response.data) {
      const newHistory = response.data.records || response.data || []
      myHistory.value = isLoadMore ? [...myHistory.value, ...newHistory] : newHistory
      historyTotal.value = response.data.total || 0
      hasMoreHistory.value = myHistory.value.length < historyTotal.value
    }
  } catch (error) {
    console.error('获取我的历史失败:', error)
    ElMessage.error('获取历史记录失败，请重试')
  } finally {
    historyLoading.value = false
  }
}

// 加载更多历史记录
const loadMoreHistory = async () => {
  if (historyLoading.value || !hasMoreHistory.value) return
  historyCurrentPage.value += 1
  await getMyHistory(true)
}

// 初始加载历史记录
const loadMyHistory = async () => {
  historyCurrentPage.value = 1
  myHistory.value = []
  hasMoreHistory.value = true
  await getMyHistory()
}

// 获取收藏数据 - 支持无限滚动
const getMyFavorite = async (isLoadMore = false) => {
  favoriteLoading.value = true
  try {
    const response = await getMyFavoriteApi({
      pageNum: favoriteCurrentPage.value,
      pageSize: favoritePageSize.value
    })
    if (response && response.data) {
      const newFavorite = response.data.records || response.data || []
      myFavorite.value = isLoadMore ? [...myFavorite.value, ...newFavorite] : newFavorite
      favoriteTotal.value = response.data.total || 0
      hasMoreFavorite.value = myFavorite.value.length < favoriteTotal.value
    }
  } catch (error) {
    console.error('获取我的收藏失败:', error)
    ElMessage.error('获取收藏失败，请重试')
  } finally {
    favoriteLoading.value = false
  }
}

// 加载更多收藏
const loadMoreFavorite = async () => {
  if (favoriteLoading.value || !hasMoreFavorite.value) return
  favoriteCurrentPage.value += 1
  await getMyFavorite(true)
}

// 初始加载收藏
const loadMyFavorite = async () => {
  favoriteCurrentPage.value = 1
  myFavorite.value = []
  hasMoreFavorite.value = true
  await getMyFavorite()
}

const deleteReply = async (replyId) => {
  try {
    await ElMessageBox.confirm('确定要删除这条回复吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    // 调用后端API删除回复（使用同一个接口）
    await delMyCommentApi([replyId])

    // 从前端数组中移除
    myReplies.value = myReplies.value.filter(reply => reply.id !== replyId)

    // 更新总数
    repliesPagination.value.total -= 1

    ElMessage.success('回复删除成功')
  } catch (error) {
    if (error === 'cancel') {
      // 用户取消删除
    } else {
      console.error('删除回复失败:', error)
      ElMessage.error('删除回复失败，请重试')
    }
  }
}


// 刷新方法 - 会切换到对应tab并加载数据
const refreshComments = () => {
  activeTab.value = 'comments'
  loadMyComments()
}

const refreshReplies = () => {
  activeTab.value = 'replies'
  loadMyReplies()
}


const refreshHistory = () => {
  activeTab.value = 'history'
  loadMyHistory()
}

const refreshFavorite = () => {
  activeTab.value = 'favorite'
  loadMyFavorite()
}


// 取消收藏
const cancelFavorite = async (articleId) => {
  try {
    await ElMessageBox.confirm('确定要取消收藏这篇文章吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    // 调用取消收藏API
    await favoriteArticleApi(articleId)

    // 从前端数组中移除
    myFavorite.value = myFavorite.value.filter(item => item.id !== articleId)

    // 更新总数
    favoriteTotal.value -= 1

    ElMessage.success('取消收藏成功')
  } catch (error) {
    if (error === 'cancel') {
      // 用户取消操作
    } else {
      console.error('取消收藏失败:', error)
      ElMessage.error('取消收藏失败，请重试')
    }
  }
}

const submitFeedback = async () => {
  feedbackLoading.value = true
  try {
    // 准备提交数据
    const submitData = {
      type: feedbackForm.type,
      content: feedbackForm.content,
      contact: feedbackForm.contact
    }

    // 如果不是匿名反馈，则添加userId
    if (!feedbackForm.isAnonymous) {
      submitData.userId = userInfo.value.id
    }

    // 调用提交反馈API
    await addFeedbackApi(submitData)

    ElMessage.success(feedbackForm.isAnonymous ? '匿名反馈提交成功，感谢您的建议！' : '反馈提交成功，感谢您的建议！')
    resetFeedbackForm()

    // 重新加载反馈历史
    loadFeedbackHistory()
  } catch (error) {
    console.error('提交反馈失败:', error)
    ElMessage.error('反馈提交失败，请重试')
  } finally {
    feedbackLoading.value = false
  }
}

const resetFeedbackForm = () => {
  Object.assign(feedbackForm, {
    type: '',
    content: '',
    contact: '',
    isAnonymous: false
  })
}

// 获取反馈历史数据
const getFeedbackHistory = async (isLoadMore = false) => {
  if (isLoadMore) {
    feedbackLoading.value = true
  } else {
    feedbackHistoryLoading.value = true
  }

  try {
    const response = await getProfileFeedbackApi({
      pageNum: feedbackCurrentPage.value,
      pageSize: feedbackPageSize.value
    })

    if (response && response.data) {
      const newFeedback = response.data.records || response.data || []
      feedbackHistory.value = isLoadMore ? [...feedbackHistory.value, ...newFeedback] : newFeedback
      feedbackTotal.value = response.data.total || 0
      hasMoreFeedback.value = feedbackHistory.value.length < feedbackTotal.value
    }
  } catch (error) {
    console.error('获取反馈历史失败:', error)
    ElMessage.error('获取反馈历史失败，请重试')
  } finally {
    feedbackLoading.value = false
    feedbackHistoryLoading.value = false
  }
}

// 加载更多反馈历史
const loadMoreFeedbackHistory = async () => {
  if (feedbackLoading.value || !hasMoreFeedback.value) return
  feedbackCurrentPage.value += 1
  await getFeedbackHistory(true)
}

// 初始加载反馈历史
const loadFeedbackHistory = async () => {
  feedbackCurrentPage.value = 1
  feedbackHistory.value = []
  hasMoreFeedback.value = true
  await getFeedbackHistory()
}

// 全局滚动监听器
const handleScroll = () => {
  const { scrollTop, clientHeight } = document.documentElement
  const { scrollHeight } = document.body

  if (scrollTop + clientHeight >= scrollHeight - 100) {
    // 根据当前标签页加载更多数据
    if (activeTab.value === 'comments' && !commentsLoading.value && hasMoreComments.value) {
      loadMoreComments()
    } else if (activeTab.value === 'replies' && !repliesLoading.value && hasMoreReplies.value) {
      loadMoreReplies()
    } else if (activeTab.value === 'history' && !historyLoading.value && hasMoreHistory.value) {
      loadMoreHistory()
    } else if (activeTab.value === 'favorite' && !favoriteLoading.value && hasMoreFavorite.value) {
      loadMoreFavorite()
    } else if (activeTab.value === 'feedback' && !feedbackLoading.value && hasMoreFeedback.value) {
      loadMoreFeedbackHistory()
    }
  }
}

// 监听标签页切换
watch(activeTab, (newTab) => {
  // 保存当前tab到sessionStorage，确保刷新后保持在当前tab
  sessionStorage.setItem('profileActiveTab', newTab)

  if (newTab === 'comments') {
    loadMyComments()
  } else if (newTab === 'replies') {
    loadMyReplies()
  } else if (newTab === 'history') {
    loadMyHistory()
  } else if (newTab === 'favorite') {
    loadMyFavorite()
  } else if (newTab === 'feedback') {
    loadFeedbackHistory()
  }
})

// 跳转到文章详情页
const goToArticle = (articleId) => {
  if (articleId) {
    // 使用路由跳转到文章详情页
    router.push(`/article/${articleId}`)
  }
}

// 组件挂载时初始化
onMounted(() => {
  // 根据当前tab加载对应数据
  const currentTab = activeTab.value
  if (currentTab === 'comments') {
    loadMyComments()
  } else if (currentTab === 'replies') {
    loadMyReplies()
  } else if (currentTab === 'history') {
    loadMyHistory()
  } else if (currentTab === 'favorite') {
    loadMyFavorite()
  } else if (currentTab === 'feedback') {
    loadFeedbackHistory()
  }

  // 添加滚动监听器
  window.addEventListener('scroll', handleScroll)
})

// 组件卸载时清理
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>
<style scoped  lang="scss">
.profile-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

/* 保留原有渐变头部 */
.profile-header {
  background: linear-gradient(135deg, #070919 0%, white 100%);
  border-radius: 12px;
  padding: 30px;
  margin-bottom: 20px;
  color: white;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: flex-start;
  align-items: center;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-avatar {
  border: 4px solid rgba(255, 255, 255, 0.3);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.user-info h2 {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 600;
}

.user-introduction {
  margin: 4px 0;
  opacity: 0.9;
  font-size: 14px;
  max-width: 300px;
  word-wrap: break-word;
  line-height: 1.4;
}

/* 主内容区 - 弱化容器感 */
.profile-content {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

/* 标签页样式保持不变 */
.profile-tabs {
  padding: 0;
}

.profile-tabs :deep(.el-tabs__header) {
  margin: 0;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.profile-tabs :deep(.el-tabs__nav-wrap) {
  padding: 0 20px;
}

.profile-tabs :deep(.el-tabs__item) {
  padding: 0 24px;
  height: 60px;
  line-height: 60px;
  font-weight: 500;
  color: #6c757d;
}

.profile-tabs :deep(.el-tabs__item.is-active) {
  color: #070919;
  font-weight: 600;
}

.profile-tabs :deep(.el-tabs__active-bar) {
  background: #070919;
  height: 3px;
}

.profile-tabs :deep(.el-tabs__content) {
  padding: 30px;
}

/* 表单区域样式保持 */
.profile-form-content {
  max-width: 600px;
}

.avatar-upload {
  display: flex;
  align-items: center;
  gap: 20px;
}

.avatar-uploader :deep(.el-upload) {
  border: 2px solid #d9d9d9;
  border-radius: 50%;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: all 0.3s;
  width: 100px;
  height: 100px;
}

.avatar-uploader :deep(.el-upload:hover) {
  border-color: #070919;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  line-height: 100px;
  text-align: center;
}

.avatar {
  width: 100px;
  height: 100px;
  display: block;
  object-fit: cover;
  border-radius: 50%;
}

/* 区域标题栏 */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #f0f0f0;
}

.section-header h3 {
  margin: 0;
  color: #333;
  font-size: 20px;
  font-weight: 600;
}

.section-desc {
  margin: 5px 0 0 0;
  color: #666;
  font-size: 14px;
}

/* 核心改动：移除卡片样式，改为连贯布局 */
.history-list,
.favorite-list,
.comments-list,
.replies-list {
  max-height: 520px;
  overflow-y: auto;
  padding-right: 8px;
  /* 自定义滚动条 */
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background-color: #e0e0e0;
    border-radius: 3px;
    &:hover {
      background-color: #c9c9c9;
    }
  }
}

/* 移除卡片边框、阴影、圆角，改用底部分隔线实现连贯感 */
.history-item,
.favorite-item,
.comment-item,
.reply-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 18px 0; /* 只保留上下内边距 */
  margin: 0; /* 移除间距 */
  background: transparent; /* 透明背景 */
  border: none; /* 移除边框 */
  border-bottom: 1px solid #f0f0f0; /* 底部细线分隔 */
  border-radius: 0; /* 移除圆角 */
  box-shadow: none; /* 移除阴影 */
  transition: background-color 0.25s ease; /* 简化hover效果 */

  /* 最后一项移除底部边框 */
  &:last-child {
    border-bottom: none;
  }

  /* hover效果改为背景色变化，强化连贯感 */
  &:hover {
    background-color: #fafafa;
    transform: none; /* 移除上移动效 */
  }
}

/* 内容区域样式调整 */
.history-content,
.favorite-content,
.comment-content,
.reply-content {
  flex: 1;
  margin-right: 16px;
}

/* 历史/收藏标题 */
.history-title,
.favorite-title {
  margin: 0 0 8px 0;
  font-size: 15px;
  font-weight: 500;
  color: #333;
  line-height: 1.5;
  word-break: break-word;
  &:hover {
    color: #070919;
    text-decoration: underline;
    text-underline-offset: 4px;
  }
}

/* 评论内容 */
.comment-text {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #444;
  line-height: 1.6;
  word-break: break-word;
}

/* 回复样式调整 */
.reply-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.reply-context {
  font-size: 12px;
  color: #070919;
  background: #f5f7ff;
  padding: 2px 8px;
  border-radius: 12px;
}

.reply-text {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #444;
  line-height: 1.6;
  word-break: break-word;
  padding-left: 8px;
  border-left: 2px solid #e6eaf5;
}

/* 元信息样式 */
.history-meta,
.favorite-meta,
.comment-meta,
.reply-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
  color: #999;
}

.history-time,
.favorite-time,
.comment-time,
.reply-time {
  display: flex;
  align-items: center;
  gap: 4px;
  & svg {
    width: 14px;
    height: 14px;
  }
}

.comment-article,
.reply-article {
  padding: 2px 8px;
  font-size: 12px;
  color: #070919;
  background: #f5f7ff;
  border-radius: 4px;
  &:hover {
    background: #e6eaf5;
  }
}

/* 操作按钮样式调整 */
.favorite-actions,
.comment-actions,
.reply-actions {
  display: flex;
  gap: 8px;
  align-items: center; /* 垂直居中 */
}

.favorite-actions .el-button,
.comment-actions .el-button,
.reply-actions .el-button {
  padding: 3px 10px;
  font-size: 12px;
  border-radius: 4px;
  & svg {
    width: 14px;
    height: 14px;
    margin-right: 3px;
  }
  &.el-button--danger {
    &:hover {
      background: #f04848;
      border-color: #f04848;
    }
  }
}

/* 反馈区域样式保持 */
.password-form,
.feedback-form {
  max-width: 500px;
}

/* 反馈历史容器 */
.feedback-history {
  width: 100%;
  padding: 16px;
  box-sizing: border-box;
  font-family: "Helvetica Neue", Arial, sans-serif;
}

/* 头部：标题 + 记录数 */
.feedback-history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.feedback-history-header h4 {
  font-size: 16px;
  font-weight: 500;
  color: var(--el-text-color-primary);
  margin: 0;
}

.feedback-count {
  font-size: 14px;
  color: var(--el-text-color-secondary);
}

/* 反馈列表容器 */
.feedback-cards-container {
  min-height: 200px;
  max-height: 520px;
  overflow-y: auto;
  padding-right: 8px;
  /* 自定义滚动条 */
  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-thumb {
    background-color: #e0e0e0;
    border-radius: 3px;
    &:hover {
      background-color: #c9c9c9;
    }
  }
}

.feedback-cards {
  display: flex;
  flex-direction: column;
}

/* 反馈项目 - 采用连贯布局 */
.feedback-card {
  display: flex;
  gap: 24px;
  padding: 20px;
  background: var(--el-bg-color-base);

}
.feedback-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}


.feedback-card:last-child {
  border-bottom: none;
}

/* 左侧内容区域 */
.feedback-card-content {
  flex: 1;
  min-width: 0;
}

/* 右侧元数据区域 */
.feedback-card-meta {
  width: 240px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.feedback-meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.meta-label {
  font-size: 12px;
  color: #999;
  font-weight: 500;
  flex-shrink: 0;
}

.meta-value {
  font-size: 12px;
  font-weight: 500;
}

.feedback-type-badge {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid;
  display: inline-block;
  text-align: center;
  min-width: 60px;
}

.feedback-type-badge.type-news {
  background: #fef0f0;
  color: #f56c6c;
  border-color: #fbc4c4;
}

.feedback-type-badge.type-suggestion {
  background: #fef0f0;
  color: #f56c6c;
  border-color: #fbc4c4;
}

.feedback-type-badge.type-bug {
  background: #fef0f0;
  color: #f56c6c;
  border-color: #fbc4c4;
}

.feedback-type-badge.type-other {
  background: #fef0f0;
  color: #f56c6c;
  border-color: #fbc4c4;
}

.feedback-status-badge {
  font-size: 12px;
  font-weight: 600;
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid;
  display: inline-block;
  text-align: center;
  min-width: 60px;
}

.feedback-status-badge.status-0 {
  background: #f8f9fa;
  color: #6c757d;
  border-color: #dee2e6;
}

.feedback-status-badge.status-1 {
  background: #e3f2fd;
  color: #1976d2;
  border-color: #90caf9;
}

.feedback-status-badge.status-2 {
  background: #e8f5e8;
  color: #2e7d32;
  border-color: #81c784;
}

.feedback-status-badge.status-3 {
  background: #fff3e0;
  color: #f57c00;
  border-color: #ffb74d;
}

/* 反馈内容文本 */
.feedback-content {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #495057;
  line-height: 1.6;
  word-break: break-word;
  font-weight: 500;
}

.reply-content,
.no-reply {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: #495057;
  line-height: 1.6;
  word-break: break-word;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: #666;
  margin: 0 0 6px 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

.section-title::before {
  content: '';
  width: 4px;
  height: 4px;
  background: #3b82f6;
  border-radius: 50%;
  flex-shrink: 0;
}


.no-reply {
  color: #999;
  font-style: italic;
  text-align: center;
  margin: 8px 0;
}

/* 反馈时间样式 */
.feedback-time {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #666;
  font-weight: 500;
}

.feedback-time svg {
  width: 14px;
  height: 14px;
  color: #999;
}



/* 匿名选项样式 */


/* 官方回复区域 */
.feedback-reply-section {
  padding: 12px;
  background: var(--el-fill-color-light);
  border-radius: 4px;
}

/* 暂无回复文本 */
.feedback-reply-section:has(.section-title) + div:not(:has(feedback.replyContent)) {
  color: var(--el-text-color-placeholder);
  font-size: 14px;
  line-height: 1.5;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
}

.load-more-wrapper {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  padding: 20px 0;
}

.loading-more {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #070919;
  font-size: 14px;
}

.no-more-data {
  color: var(--el-text-color-secondary);
  font-size: 14px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .profile-container {
    padding: 10px;
  }

  .header-content {
    flex-direction: column;
    gap: 20px;
    text-align: center;
  }

  .avatar-section {
    flex-direction: column;
    text-align: center;
  }

  /* 移动端保持连贯布局 */
  .history-item,
  .favorite-item,
  .comment-item,
  .reply-item {
    flex-direction: column;
    gap: 10px;
    padding: 14px 0;
  }

  .favorite-actions,
  .comment-actions,
  .reply-actions {
    width: 100%;
    justify-content: flex-start;
    padding-top: 8px;
    border-top: 1px dashed #f0f0f0; /* 虚线分隔更柔和 */
  }

  .history-meta,
  .favorite-meta,
  .comment-meta,
  .reply-meta {
    flex-wrap: wrap;
    gap: 8px 16px;
  }

  /* 反馈移动端适配 */
  .feedback-card {
    flex-direction: column;
    gap: 16px;
    padding: 16px 0;
  }

  .feedback-card-content {
    order: 1;
  }

  .feedback-card-meta {
    order: 2;
    width: 100%;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 12px;
  }

  .feedback-meta-item {
    flex: 1;
    min-width: 120px;
  }

  .feedback-type-badge,
  .feedback-status-badge {
    font-size: 11px;
    padding: 4px 8px;
    min-width: 50px;
  }

  .section-title {
    font-size: 12px;
  }

  .feedback-content {
    font-size: 14px;
    color: var(--el-text-color-primary);
    line-height: 1.5;
    margin: 0;
    word-break: break-word;
  }
  .reply-content,
  .no-reply {
    font-size: 13px;
  }

  .feedback-time {
    font-size: 12px;
  }

  .meta-label {
    font-size: 11px;
  }
}
</style>
