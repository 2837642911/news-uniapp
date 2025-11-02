<template>
  <el-dialog
    v-model="store.loginModalVisible"
    title=""
    width="800px"
    :show-close="false"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    center
    class="login-dialog"
  >
    <div class="login-card">
      <!-- 关闭按钮 -->
      <div class="close-button" @click="handleClose">
        <el-icon><Close /></el-icon>
      </div>

      <!-- 品牌标题 -->
      <div class="brand-header">
        <div class="logo-container">
          <div class="logo-icon">
            <el-icon size="32"><Document /></el-icon>
          </div>
        </div>
        <h1 class="brand-title">{{ currentForm === 'login' ? '校园新闻登录' : currentForm === 'register' ? '用户注册' : '忘记密码' }}</h1>
        <p class="brand-subtitle">
          {{ currentForm === 'login' ? '欢迎回来，请登录您的账号' :
            currentForm === 'register' ? '创建新账号，开始您的校园新闻之旅' :
            '输入您的邮箱，我们将发送重置链接' }}
        </p>
      </div>

      <!-- 表单区域 -->
      <div class="form-container">
        <!-- 登录方式切换 -->
        <div v-if="currentForm === 'login'" class="login-tabs">
          <div
            class="tab-item"
            :class="{ active: loginType === 'account' }"
            @click="loginType = 'account'"
          >
            <el-icon><User /></el-icon>
            账号登录
          </div>
          <div
            class="tab-item"
            :class="{ active: loginType === 'qrcode' }"
            @click="loginType = 'qrcode'"
          >
            <el-icon><component :is="QrCode" /></el-icon>
            小程序登录
          </div>
        </div>

        <!-- 表单内容 -->
        <transition name="fade-transform" mode="out-in">
          <!-- 登录表单 -->
          <el-form
            v-if="currentForm === 'login' && loginType === 'account'"
            ref="loginFormRef"
            :model="loginForm"
            :rules="loginRules"
            @keyup.enter="handleLogin"
            class="login-form"
          >
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                placeholder="请输入用户名"
                prefix-icon="User"
                size="large"
              />
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                placeholder="请输入密码"
                prefix-icon="Lock"
                show-password
                size="large"
              />
            </el-form-item>

            <div class="login-options">
              <el-checkbox v-model="rememberMe">记住我</el-checkbox>
              <a href="#" class="forgot-password" @click="currentForm = 'forgot'">忘记密码？</a>
            </div>

            <div class="button-group">
              <el-button
                :loading="loading"
                type="primary"
                class="login-button"
                size="large"
                @click="handleLogin"
              >
                {{ loading ? "登录中..." : "登录" }}
              </el-button>
              <el-button
                type="default"
                class="register-button"
                size="large"
                @click="currentForm = 'register'"
              >
                注册账号
              </el-button>
            </div>
          </el-form>

          <!-- 二维码登录 -->
          <div v-else-if="currentForm === 'login' && loginType === 'qrcode'" class="qrcode-container">
            <div class="qrcode-wrapper">
              <div class="qrcode-scanner" />
              <img :src="qrCodeUrl" alt="二维码" class="qrcode-img" />
              <transition name="fade">
                <div class="qrcode-mask" v-if="qrCodeExpired">
                  <el-icon class="expired-icon"><Warning /></el-icon>
                  <p>二维码已过期</p>
                  <el-button type="primary" @click="refreshQrCode" round>
                    <el-icon><RefreshRight /></el-icon>
                    刷新二维码
                  </el-button>
                </div>
              </transition>
            </div>
            <p class="qrcode-tip">
              <el-icon><Iphone /></el-icon>
              请使用手机扫码登录
            </p>
          </div>

          <!-- 注册表单 -->
          <el-form
            v-else-if="currentForm === 'register'"
            ref="registerFormRef"
            :model="registerForm"
            :rules="registerRules"
            @keyup.enter="handleRegister"
            class="register-form"
          >
            <el-form-item prop="nickname">
              <el-input
                v-model="registerForm.nickname"
                placeholder="请输入昵称"
                prefix-icon="User"
                size="large"
              />
            </el-form-item>
            <el-form-item prop="email">
              <el-input
                v-model="registerForm.email"
                placeholder="请输入邮箱"
                prefix-icon="Message"
                size="large"
              />
            </el-form-item>

            <el-form-item prop="code">
              <div class="code-input-group">
                <el-input
                  v-model="registerForm.code"
                  placeholder="请输入验证码"
                  prefix-icon="Key"
                  size="large"
                  class="code-input"
                />
                <el-button
                  type="primary"
                  :loading="loading"
                  @click="sendCode(registerForm.email)"
                  :disabled="!registerForm.email || countdown > 0 || loading"
                  size="large"
                  class="send-code-btn"
                >
                  {{ loading ? '发送中...' : (countdown > 0 ? `${countdown}s后重试` : '发送验证码') }}
                </el-button>
              </div>
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="registerForm.password"
                type="password"
                placeholder="请输入密码"
                prefix-icon="Lock"
                show-password
                size="large"
              />
            </el-form-item>
            <el-form-item prop="confirmPassword">
              <el-input
                v-model="registerForm.confirmPassword"
                type="password"
                placeholder="确认密码"
                prefix-icon="Lock"
                show-password
                size="large"
              />
            </el-form-item>

            <div class="button-group">
              <el-button
                :loading="loading"
                type="primary"
                class="register-button"
                size="large"
                @click="handleRegister"
              >
                {{ loading ? "注册中..." : "注册" }}
              </el-button>
              <el-button
                type="default"
                class="back-to-login-button"
                size="large"
                @click="currentForm = 'login'"
              >
                返回登录
              </el-button>
            </div>
          </el-form>

          <!-- 忘记密码表单 -->
          <el-form
            v-else-if="currentForm === 'forgot'"
            ref="forgotFormRef"
            :model="forgotForm"
            :rules="forgotRules"
            @keyup.enter="handleForgot"
            class="forgot-form"
          >
            <el-form-item prop="email">
              <el-input
                v-model="forgotForm.email"
                placeholder="请输入注册邮箱"
                prefix-icon="Message"
                size="large"
              />
            </el-form-item>
            <el-form-item prop="code">
              <div class="code-input-group">
                <el-input
                  v-model="forgotForm.code"
                  placeholder="请输入验证码"
                  prefix-icon="Key"
                  size="large"
                  class="code-input"
                />
                <el-button
                  type="primary"
                  :loading="loading"
                  @click="sendCode(forgotForm.email)"
                  :disabled="!forgotForm.email || countdown > 0 || loading"
                  size="large"
                  class="send-code-btn"
                >
                  {{ loading ? '发送中...' : (countdown > 0 ? `${countdown}s后重试` : '发送验证码') }}
                </el-button>
              </div>
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="forgotForm.password"
                type="password"
                placeholder="请输入新密码"
                prefix-icon="Lock"
                show-password
                size="large"
              />
            </el-form-item>

            <div class="button-group">
              <el-button
                :loading="loading"
                type="primary"
                class="forgot-button"
                size="large"
                @click="handleForgot"
              >
                {{ loading ? "重置中..." : "重置密码" }}
              </el-button>
              <el-button
                type="default"
                class="back-to-login-button"
                size="large"
                @click="currentForm = 'login'"
              >
                返回登录
              </el-button>
            </div>
          </el-form>
        </transition>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { Document, Close, User, Warning, RefreshRight, Iphone } from "@element-plus/icons-vue";
import { ref, reactive, computed, watch, onUnmounted, markRaw, h } from "vue";
import router from "@/router/index.js";
import { ElMessage } from "element-plus";
import { useNewsStore } from "@/stores/index.js";
import { sendEmailCodeApi, registerApi, forgotPasswordApi } from "@/api/auth/index.js";

// 使用 Pinia store 管理状态
const store = useNewsStore();

const QrCode = markRaw({
  name: "QrCode",
  render() {
    return h(
      "svg",
      {
        viewBox: "0 0 1024 1024",
        width: "1em",
        height: "1em",
        fill: "currentColor",
      },
      [
        h("path", {
          d: "M468 128H160c-17.7 0-32 14.3-32 32v308c0 4.4 3.6 8 8 8h332c4.4 0 8-3.6 8-8V136c0-4.4-3.6-8-8-8zm-56 284H192V192h220v220zm-138-74h56c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8h-56c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8zm444-140H556c-4.4 0-8 3.6-8 8v332c0 4.4 3.6 8 8 8h276c4.4 0 8-3.6 8-8V160c0-17.7-14.3-32-32-32zm-56 284H556V192h220v220zm-138-74h56c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8h-56c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8zM192 556v308c0 17.7 14.3 32 32 32h308c4.4 0 8-3.6 8-8V556c0-4.4-3.6-8-8-8H160c-4.4 0-8 3.6-8 8zm56 284V556h220v284H192zm-64-220h56c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8h-56c-4.4 0-8 3.6-8 8v56c0 4.4 3.6 8 8 8zm500 220c0 4.4 3.6 8 8 8h108v108c0 4.4 3.6 8 8 8h56c4.4 0 8-3.6 8-8V556c0-4.4-3.6-8-8-8H556c-4.4 0-8 3.6-8 8v332zm64-216h108v108H748V624z",
        }),
      ]
    );
  },
});

const userStore = useNewsStore();
const loginFormRef = ref();
const registerFormRef = ref();
const forgotFormRef = ref();
const loading = ref(false);
const rememberMe = ref(false);
const currentForm = ref('login'); // 'login', 'register', 'forgot'
const loginType = ref("account");
const qrCodeUrl = ref("");
const qrCodeExpired = ref(false);

// 验证码倒计时
const countdown = ref(0);
const countdownTimer = ref(null);

// 登录表单
const loginForm = reactive({
  username: "",
  password: "",
  rememberMe: false,
});

// 注册表单
const registerForm = reactive({
  nickname: "",
  email: "",
  password: "",
  confirmPassword: "",
  code: ""
});

// 忘记密码表单
const forgotForm = reactive({
  email: "",
  code: "",
  password: ""
});

// 表单验证规则
const loginRules = {
  username: [
    { required: true, message: "请输入邮箱账号", trigger: "blur" },
    { type: 'email', message: "请输入正确的邮箱格式", trigger: "blur" },
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, max: 20, message: "长度在 6 到 20 个字符", trigger: "blur" },
  ],
};

const registerRules = {
  nickname: [
    { required: true, message: "请输入昵称", trigger: "blur" },
    { min: 2, max: 20, message: "长度在 2 到 20 个字符", trigger: "blur" },
  ],
  email: [
    { required: true, message: "请输入邮箱", trigger: "blur" },
    { type: 'email', message: "请输入正确的邮箱格式", trigger: "blur" },
  ],
  password: [
    { required: true, message: "请输入密码", trigger: "blur" },
    { min: 6, max: 20, message: "长度在 6 到 20 个字符", trigger: "blur" },
  ],
  confirmPassword: [
    { required: true, message: "请确认密码", trigger: "blur" },
    {
      validator: (rule, value, callback) => {
        if (value !== registerForm.password) {
          callback(new Error('两次输入密码不一致'));
        } else {
          callback();
        }
      },
      trigger: 'blur'
    }
  ],
  code: [
    { required: true, message: "请输入验证码", trigger: "blur" },
    { len: 6, message: "验证码为6位数字", trigger: "blur" },
  ],
};

const forgotRules = {
  email: [
    { required: true, message: "请输入邮箱", trigger: "blur" },
    { type: 'email', message: "请输入正确的邮箱格式", trigger: "blur" },
  ],
  code: [
    { required: true, message: "请输入验证码", trigger: "blur" },
    { len: 6, message: "验证码为6位数字", trigger: "blur" },
  ],
  password: [
    { required: true, message: "请输入新密码", trigger: "blur" },
    { min: 6, max: 20, message: "长度在 6 到 20 个字符", trigger: "blur" },
  ],
};

// 登录处理
const login = () => {
  loading.value = true;
  userStore
    .loginAction(loginForm)
    .then((res) => {
      ElMessage.success("登录成功");
      // 登录成功后关闭弹窗
      store.hideLoginModal();
    })
    .catch((error) => {
      ElMessage.error("登录失败，请检查用户名和密码");
      console.error("登录失败:", error);
    })
    .finally(() => {
      loading.value = false;
    });
};

// 关闭模态框
const handleClose = () => {
  store.hideLoginModal();
};

const handleLogin = async () => {
  loginFormRef.value?.validate((valid) => {
    if (valid) {
      login();
    }
  });
};

// 注册处理
const handleRegister = async () => {
  registerFormRef.value?.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        await registerApi(registerForm);
        ElMessage.success("注册成功，请登录");
        currentForm.value = 'login';
        loading.value = false;
      } catch (error) {
        ElMessage.error("注册失败，请重试");
        loading.value = false;
      }
    }
  });
};

// 发送验证码
const sendCode = async (email) => {
  if (!email) {
    ElMessage.warning("请先输入邮箱");
    return;
  }

  if (countdown.value > 0) {
    ElMessage.warning(`请等待 ${countdown.value} 秒后再试`);
    return;
  }

  // 根据当前表单进行验证
  let formRef = null;
  let emailField = '';

  if (currentForm.value === 'register') {
    formRef = registerFormRef.value;
    emailField = 'email';
  } else if (currentForm.value === 'forgot') {
    formRef = forgotFormRef.value;
    emailField = 'email';
  }

  if (formRef) {
    // 验证邮箱字段
    const valid = await new Promise((resolve) => {
      formRef.validateField(emailField, (valid) => {
        resolve(valid);
      });
    });

    if (!valid) {
      ElMessage.warning("请检查邮箱格式是否正确");
      return;
    }
  }

  try {
    loading.value = true;
    await sendEmailCodeApi(email);
    ElMessage.success("验证码已发送到您的邮箱");
    loading.value = false;
    startCountdown();
  } catch (error) {
    ElMessage.error("发送验证码失败，请重试");
    loading.value = false;
  }
};

// 开始倒计时
const startCountdown = () => {
  countdown.value = 60;
  countdownTimer.value = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      clearInterval(countdownTimer.value);
      countdownTimer.value = null;
    }
  }, 1000);
};

// 清理倒计时
const clearCountdown = () => {
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value);
    countdownTimer.value = null;
  }
  countdown.value = 0;
};

// 忘记密码处理
const handleForgot = async () => {
  forgotFormRef.value?.validate(async (valid) => {
    if (valid) {
      loading.value = true;
      try {
        await forgotPasswordApi(forgotForm);
        ElMessage.success("密码重置成功，请使用新密码登录");
        currentForm.value = 'login';
        loading.value = false;
      } catch (error) {
        ElMessage.error("密码重置失败，请重试");
        loading.value = false;
      }
    }
  });
};

// 二维码相关
const refreshQrCode = async () => {
  qrCodeExpired.value = false;
  // TODO: 调用后端接口获取新的二维码
};

// 暴露方法给父组件
defineExpose({
  open: () => {
    store.showLoginModal();
  },
  close: () => {
    store.hideLoginModal();
  }
});

// 监听表单切换，重置表单数据
watch(currentForm, (newForm) => {
  // 切换表单时清理倒计时
  clearCountdown();

  if (newForm === 'login') {
    //username绑定的是email，用的是email
    Object.assign(loginForm, {
      username: "",
      password: "",
      rememberMe: false,
    });
  } else if (newForm === 'register') {
    Object.assign(registerForm, {
      nickname: "",
      email: "",
      password: "",
      confirmPassword: ""
    });
  } else if (newForm === 'forgot') {
    Object.assign(forgotForm, {
      username: "",
      code: "",
      password: ""
    });
  }
});

// 监听模态框打开，清空所有表单数据
watch(() => store.loginModalVisible, (newVisible) => {
  if (newVisible) {
    // 模态框打开时清空所有表单
    Object.assign(loginForm, {
      username: "",
      password: "",
      rememberMe: false,
    });

    Object.assign(registerForm, {
      nickname: "",
      email: "",
      password: "",
      confirmPassword: ""
    });

    Object.assign(forgotForm, {
      username: "",
      code: "",
      password: ""
    });
  }
});

let qrCodeTimer;
watch(loginType, (newVal) => {
  if (newVal === "qrcode") {
    refreshQrCode();
    qrCodeTimer = window.setInterval(() => {
      // TODO: 检查二维码状态
    }, 3000);
  } else {
    clearInterval(qrCodeTimer);
  }
});

onUnmounted(() => {
  clearInterval(qrCodeTimer);
  clearCountdown();
});
</script>

<style scoped lang="scss">


.login-card {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 800px;
  height: 480px;
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(20px);
  border-radius: 16px;
  padding: 32px;

  animation: slideUp 0.8s ease-out;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 40px;

  /* 关闭按钮 */
  .close-button {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 36px;
    height: 36px;
    background: rgba(0, 0, 0, 0.05);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    z-index: 10;

    &:hover {
      background: rgba(0, 0, 0, 0.1);
      transform: scale(1.1);
    }

    .el-icon {
      font-size: 18px;
      color: #666;
    }
  }

  /* 品牌标题区域 */
  .brand-header {
    flex: 1;
    text-align: center;
    padding: 20px;

    .logo-container {
      margin-bottom: 24px;

      .logo-icon {
        width: 80px;
        height: 80px;
        margin: 0 auto;
        background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
        border-radius: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        box-shadow: 0 8px 24px rgba(59, 130, 246, 0.3);
        animation: float 6s ease-in-out infinite;
      }
    }

    .brand-title {
      font-size: 32px;
      font-weight: 700;
      color: #1a1a1a;
      margin: 0 0 12px 0;
      letter-spacing: -0.5px;
    }

    .brand-subtitle {
      font-size: 18px;
      color: #666;
      margin: 0;
      font-weight: 400;
      line-height: 1.5;
    }
  }

  /* 表单容器 */
  .form-container {
    flex: 1;
    padding: 20px;

    /* 验证码输入组 */
    .code-input-group {
      display: flex;
      gap: 12px;
      align-items: flex-start;

      .code-input {
        flex: 1;
      }

      .send-code-btn {
        flex-shrink: 0;
        min-width: 120px;
        height: 48px;
        border-radius: 12px;
        font-size: 14px;
        font-weight: 600;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

        &:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(59, 130, 246, 0.4);
        }

        &:active {
          transform: translateY(0);
        }

        &:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      }
    }

    /* 登录方式切换 */
    .login-tabs {
      display: flex;
      margin-bottom: 32px;
      background: rgba(0, 0, 0, 0.04);
      padding: 4px;
      border-radius: 12px;
      position: relative;

      .tab-item {
        flex: 1;
        padding: 12px 16px;
        text-align: center;
        cursor: pointer;
        border-radius: 8px;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        color: #666;
        font-weight: 500;
        font-size: 14px;

        &.active {
          background: white;
          color: #3b82f6;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
          transform: translateY(-1px);
        }

        &:hover:not(.active) {
          color: #333;
          background: rgba(255, 255, 255, 0.5);
        }

        .el-icon {
          font-size: 16px;
        }
      }
    }

    /* 登录表单 */
    .login-form {
      :deep(.el-form-item) {
        margin-bottom: 24px;

        .el-input__wrapper {
          padding: 0 16px;
          height: 48px;
          border-radius: 12px;
          background: rgba(0, 0, 0, 0.02);
          border: 2px solid transparent;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);

          &:hover {
            border-color: rgba(59, 130, 246, 0.3);
            background: rgba(59, 130, 246, 0.02);
          }

          &.is-focus {
            border-color: #3b82f6;
            background: white;
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
          }

          .el-input__inner {
            font-size: 15px;
            color: #1a1a1a;

            &::placeholder {
              color: #999;
            }
          }

          .el-input__prefix {
            color: #999;
          }
        }
      }

      /* 登录选项 */
      .login-options {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 24px 0 32px 0;

        .el-checkbox {
          color: #666;
          font-size: 14px;

          :deep(.el-checkbox__label) {
            color: #666;
          }
        }

        .forgot-password {
          color: #3b82f6;
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          transition: color 0.3s;

          &:hover {
            color: #5a6fd8;
          }
        }
      }

      /* 按钮组 */
      .button-group {
        display: flex;
        gap: 12px;
        margin-top: 8px;

        .el-button {
          flex: 1;
          height: 48px;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

          &:hover:not(:disabled) {
            transform: translateY(-2px);
          }

          &:active {
            transform: translateY(0);
          }
        }

        /* 登录按钮 */
        .login-button {
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          border: none;
          color: white;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);

          &:hover:not(:disabled) {
            box-shadow: 0 8px 24px rgba(59, 130, 246, 0.4);
          }
        }

        /* 注册按钮保持绿色，但使用登录按钮的样式 */
        .register-button {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          border: none;
          color: white;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
          border-radius: 12px;
          font-weight: 600;
          font-size: 16px;
          transition: all 0.3s ease;

          &:hover:not(:disabled) {
            box-shadow: 0 8px 24px rgba(16, 185, 129, 0.4);
            transform: translateY(-2px);
          }

          &:active:not(:disabled) {
            transform: translateY(0);
          }

          &:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
          }
        }

        /* 忘记密码按钮使用蓝色，但使用登录按钮的样式 */
        .forgot-button {
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          border: none;
          color: white;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
          border-radius: 12px;
          font-weight: 600;
          font-size: 16px;
          transition: all 0.3s ease;

          &:hover:not(:disabled) {
            box-shadow: 0 8px 24px rgba(59, 130, 246, 0.4);
            transform: translateY(-2px);
          }

          &:active:not(:disabled) {
            transform: translateY(0);
          }

          &:disabled {
            opacity: 0.6;
            cursor: not-allowed;
            transform: none;
          }
        }

        /* 返回登录按钮 */
        .back-to-login-button {
          background: rgba(0, 0, 0, 0.05);
          border: 1px solid rgba(0, 0, 0, 0.1);
          color: #666;

          &:hover:not(:disabled) {
            background: rgba(0, 0, 0, 0.08);
            border-color: rgba(0, 0, 0, 0.15);
            color: #333;
          }
        }
      }

      /* 二维码登录样式 */
      .qrcode-container {
        text-align: center;
        padding: 20px 0;

        .qrcode-wrapper {
          width: 200px;
          height: 200px;
          margin: 0 auto 24px;
          padding: 20px;
          background: white;
          border-radius: 16px;
          position: relative;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);

          .qrcode-scanner {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 2px;
            background: linear-gradient(90deg, #3b82f6, #1d4ed8);
            animation: scan 2s linear infinite;
          }

          .qrcode-img {
            width: 100%;
            height: 100%;
            object-fit: contain;
          }

          .qrcode-mask {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(255, 255, 255, 0.95);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 16px;
            border-radius: 16px;
            backdrop-filter: blur(10px);

            .expired-icon {
              font-size: 32px;
              color: #f56565;
            }

            p {
              margin: 0;
              color: #666;
              font-weight: 500;
            }
          }
        }

        .qrcode-tip {
          margin: 0;
          color: #666;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 14px;

          .el-icon {
            font-size: 16px;
          }
        }
      }
    }

    /* 注册表单和忘记密码表单复用登录表单样式 */
    .register-form,
    .forgot-form {
      :deep(.el-form-item) {
        margin-bottom: 24px;

        .el-input__wrapper {
          padding: 0 16px;
          height: 48px;
          border-radius: 12px;
          background: rgba(0, 0, 0, 0.02);
          border: 2px solid transparent;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);

          &:hover {
            border-color: rgba(59, 130, 246, 0.3);
            background: rgba(59, 130, 246, 0.02);
          }

          &.is-focus {
            border-color: #3b82f6;
            background: white;
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.15);
          }

          .el-input__inner {
            font-size: 15px;
            color: #1a1a1a;

            &::placeholder {
              color: #999;
            }
          }

          .el-input__prefix {
            color: #999;
          }
        }
      }
    }
  }
}

/* 动画效果 */
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes float {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }
  33% {
    transform: translateY(-20px) rotate(2deg);
  }
  66% {
    transform: translateY(-10px) rotate(-1deg);
  }
}

@keyframes glowPulse {
  0%,
  100% {
    opacity: 0.3;
    transform: scale(0.95);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.05);
  }
}

@keyframes scan {
  0% {
    top: 0;
  }
  50% {
    top: calc(100% - 2px);
  }
  100% {
    top: 0;
  }
}

/* 过渡动画 */
.fade-transform-enter-active,
.fade-transform-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .login-container {
    padding: 20px;
  }

  .login-card {
    max-width: 100%;
    height: auto;
    flex-direction: column;
    padding: 32px 24px;
    border-radius: 20px;
    gap: 20px;

    .brand-header {
      padding: 0;
      margin-bottom: 0;

      .logo-container .logo-icon {
        width: 64px;
        height: 64px;
      }

      .brand-title {
        font-size: 24px;
      }

      .brand-subtitle {
        font-size: 14px;
      }
    }

    .form-container {
      padding: 0;

      .login-tabs .tab-item {
        padding: 10px 12px;
        font-size: 13px;
      }

      .login-form {
        :deep(.el-form-item) {
          margin-bottom: 20px;

          .el-input__wrapper {
            height: 44px;
            padding: 0 14px;
          }
        }

        .button-group {
          .el-button {
            height: 44px;
            font-size: 15px;
          }
        }
      }

      .qrcode-container .qrcode-wrapper {
        width: 180px;
        height: 180px;
        padding: 16px;
      }
    }
  }
}

@media (max-width: 480px) {
  .login-card {
    padding: 24px 20px;

    .brand-header {
      .brand-title {
        font-size: 22px;
      }
    }

    .form-container {
      .login-tabs .tab-item {
        padding: 8px 10px;
        font-size: 12px;
      }
    }
  }
}

/* 高对比度模式 */
@media (prefers-contrast: high) {
  .login-card {
    border: 2px solid #000;
    box-shadow: 0 0 0 1px #000;

    .brand-header .brand-title {
      color: #000;
    }

    .form-container .login-tabs .tab-item.active {
      background: #000;
      color: #fff;
    }
  }
}

/* 减少动画模式 */
@media (prefers-reduced-motion: reduce) {
  .background-decoration .floating-shapes .shape,
  .background-decoration .gradient-overlay,
  .login-card {
    animation: none;
  }

  .fade-transform-enter-active,
  .fade-transform-leave-active,
  .fade-enter-active,
  .fade-leave-active {
    transition: none;
  }
}
</style>
