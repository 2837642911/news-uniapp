<template>
  <!-- AI聊天弹窗 -->
  <div v-if="drawerVisible" class="chat-sidebar">
    <div class="chat-modal">
      <!-- 聊天头部 -->
      <div class="chat-header">
        <div class="chat-avatar">
          <el-icon><ChatLineRound /></el-icon>
        </div>
        <span class="chat-title">AI助手</span>
        <button class="chat-close" @click="closeChat">
          <el-icon><Close /></el-icon>
        </button>
      </div>

      <!-- 聊天内容区域 -->
      <div class="chat-content">
        <div class="chat-messages" ref="chatMessages">
          <template v-if="messages.length === 0">
            <div class="message ai-message">
              <div class="message-avatar">
                <el-icon><ChatLineRound /></el-icon>
              </div>
              <div class="message-bubble">你好!我是你的AI助手,有什么我可以帮助你的吗?</div>
            </div>
          </template>
          <template v-else>
            <!-- 用户消息 -->
            <div
              v-for="message in messages"
              :key="message.id"
              class="message"
              :class="message.type"
            >
              <div class="message-avatar" v-if="message.type === 'ai-message'">
                <el-icon><ChatLineRound /></el-icon>
              </div>
              <div class="message-bubble">
                <span v-if="message.content" v-html="message.content" />
                <span v-else class="typing-indicator">
                  <span />
                  <span />
                  <span />
                </span>
              </div>
              <div class="message-avatar" v-if="message.type === 'user-message'">
                <el-icon><User /></el-icon>
              </div>
            </div>
          </template>
        </div>
      </div>

      <!-- 输入区域 -->
      <div class="chat-input">
        <input
          v-model="inputMessage"
          @keyup.enter="sendMessage"
          placeholder="输入你的消息..."
          class="message-input"
          ref="inputRef"
          :disabled="loading"
        />
        <button v-if="!loading" @click="sendMessage" class="send-button" :disabled="loading">
          <el-icon><Promotion /></el-icon>
        </button>
        <button v-if="loading" @click="handleStop" class="send-button stop-button">
          <el-icon><Close /></el-icon>
        </button>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { ChatLineRound, Close, User, Promotion } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { sendMessageApi } from "@/api/chat";
import axios from "axios";
import { marked } from "marked";

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(["update:modelValue"]);

const drawerVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit("update:modelValue", val),
});

// 聊天相关
const inputMessage = ref("");
const messages = ref([]);
const chatMessages = ref(null);
const inputRef = ref(null);
const loading = ref(false);
let controller = new AbortController();

// 关闭聊天
const closeChat = () => {
  emit("update:modelValue", false);
};

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim() || loading.value) return;

  const userMessage = inputMessage.value.trim();
  const messageId = Date.now();

  // 创建新的 AbortController
  controller = new AbortController();

  // 添加用户消息
  messages.value.push({
    id: messageId,
    type: "user-message",
    content: userMessage,
  });

  inputMessage.value = "";

  // 滚动到底部
  await nextTick();
  scrollToBottom();

  // 创建 AI 消息占位符
  const aiMessageId = messageId + 1;
  messages.value.push({
    id: aiMessageId,
    type: "ai-message",
    content: "",
  });

  loading.value = true;

  await nextTick();
  scrollToBottom();

  // 调用 API 发送消息
  await onChat(userMessage, aiMessageId);
};

// 处理聊天请求
async function onChat(message, aiMessageId) {
  try {
    const chatReq = {
      content: message,
    };

    await sendMessageApi(chatReq, controller, async ({ event }) => {
      const list = event.target.responseText.split("\n\n");

      let text = "";
      let isRun = true;
      list.forEach((i) => {
        if (i.startsWith("data:Error")) {
          isRun = false;
          text += i.substring(5, i.length);
          const aiMessage = messages.value.find((msg) => msg.id === aiMessageId);
          if (aiMessage) {
            aiMessage.content = marked.parse(text);
          }
          return;
        }
        if (!i.startsWith("data:{") && !i.startsWith("data: {")) {
          return;
        }

        try {
          const dataStr = i.startsWith("data:{") ? i.substring(5) : i.substring(6);
          const { done, message: msgContent } = JSON.parse(dataStr);
          if (done || msgContent === null) {
            return;
          }
          text += msgContent;
        } catch (e) {
          console.error("解析数据失败:", e, i);
        }
      });

      if (!isRun) {
        await nextTick();
        scrollToBottom();
        return;
      }

      const aiMessage = messages.value.find((msg) => msg.id === aiMessageId);
      if (aiMessage) {
        // 实时转换Markdown为HTML
        aiMessage.content = marked.parse(text);
      }
      await nextTick();
      scrollToBottom();
    })
      .catch((e) => {
        // 检查是否是用户主动取消的请求
        const isCanceled =
          axios.isCancel(e) || e?.name === "CanceledError" || e?.message?.includes("canceled");
        if (isCanceled) {
          // 用户主动取消，不显示错误信息，保持当前的消息内容
          console.log("请求已取消");
          return;
        }
        loading.value = false;
        console.error("chat error", e);
        const aiMessage = messages.value.find((msg) => msg.id === aiMessageId);
        if (aiMessage) {
          if (e.message !== undefined) {
            aiMessage.content = e.message || "chat error";
            return;
          }
          if (e.startsWith && e.startsWith("data:Error")) {
            aiMessage.content = e.substring(5, e.length);
            return;
          }
          aiMessage.content = "抱歉，出现了错误，请稍后重试。";
        }
      })
      .finally(() => {
        loading.value = false;
        nextTick(() => {
          scrollToBottom();
        });
      });
  } finally {
    loading.value = false;
  }
}

// 停止发送
function handleStop() {
  if (loading.value) {
    controller.abort();
    controller = new AbortController();
    loading.value = false;
  }
}

// 滚动到底部
const scrollToBottom = () => {
  if (chatMessages.value) {
    chatMessages.value.scrollTop = chatMessages.value.scrollHeight;
  }
};

// 监听弹窗打开
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      // 聚焦输入框
      nextTick(() => {
        inputRef.value?.focus();
      });
    }
  }
);
</script>
<style lang="scss" scoped>
// 聊天侧边栏样式
.chat-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  animation: fadeIn 0.3s ease;
}

.chat-modal {
  width: 400px;
  height: 600px;
  max-height: 80vh;
  background: white;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  margin-right: 75px;
  animation: slideInRight 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideInRight {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.chat-header {
  background: #070919;
  color: white;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.chat-avatar {
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.chat-title {
  font-size: 16px;
  font-weight: 600;
  flex: 1;
}

.chat-close {
  width: 32px;
  height: 32px;
  background: rgba(255, 255, 255, 0.2);
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }
}

.chat-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.chat-messages {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message {
  display: flex;
  align-items: flex-start;
  gap: 8px;

  &.user-message {
    flex-direction: row-reverse;
  }
}

.message-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  flex-shrink: 0;
}

.ai-message .message-avatar {
  background: #f0f0f0;
  color: #666;
}

.user-message .message-avatar {
  background: #667eea;
  color: white;
}

.message-bubble {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.6;
  word-wrap: break-word;
}

.ai-message .message-bubble {
  background: #f5f5f5;
  color: #333;
  border-bottom-left-radius: 4px;
}

.user-message .message-bubble {
  background: #667eea;
  color: white;
  border-bottom-right-radius: 4px;
}

// Markdown内容样式
.message-bubble {
  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4),
  :deep(h5),
  :deep(h6) {
    margin: 12px 0 8px 0;
    font-weight: 600;
    line-height: 1.4;
  }

  :deep(h1) {
    font-size: 20px;
    border-bottom: 2px solid rgba(255, 255, 255, 0.2);
    padding-bottom: 8px;
  }

  :deep(h2) {
    font-size: 18px;
  }

  :deep(h3) {
    font-size: 16px;
  }

  :deep(h4),
  :deep(h5),
  :deep(h6) {
    font-size: 14px;
  }

  :deep(p) {
    margin: 8px 0;
    line-height: 1.6;
  }

  :deep(ul),
  :deep(ol) {
    margin: 8px 0;
    padding-left: 24px;
  }

  :deep(li) {
    margin: 4px 0;
    line-height: 1.6;
  }

  :deep(blockquote) {
    margin: 8px 0;
    padding: 8px 16px;
    border-left: 4px solid #667eea;
    background: rgba(102, 126, 234, 0.05);
    color: #555;
    border-radius: 4px;
  }

  :deep(code) {
    padding: 2px 6px;
    background: rgba(0, 0, 0, 0.06);
    border-radius: 4px;
    font-family: "Consolas", "Monaco", "Courier New", monospace;
    font-size: 13px;
    color: #e83e8c;
  }

  :deep(pre) {
    margin: 12px 0;
    padding: 12px 16px;
    background: #f6f8fa;
    border-radius: 8px;
    overflow-x: auto;
    border: 1px solid #e5e5e5;

    code {
      padding: 0;
      background: transparent;
      color: #333;
      font-size: 13px;
      line-height: 1.6;
    }
  }

  :deep(a) {
    color: #667eea;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }

  :deep(img) {
    max-width: 100%;
    height: auto;
    border-radius: 8px;
    margin: 12px 0;
  }

  :deep(table) {
    width: 100%;
    border-collapse: collapse;
    margin: 12px 0;
    font-size: 14px;

    th,
    td {
      padding: 8px 12px;
      border: 1px solid #e5e5e5;
      text-align: left;
    }

    th {
      background: #f6f8fa;
      font-weight: 600;
    }
  }

  :deep(hr) {
    margin: 16px 0;
    border: none;
    border-top: 1px solid #e5e5e5;
  }

  :deep(strong) {
    font-weight: 600;
    color: #333;
  }

  :deep(em) {
    font-style: italic;
  }
}

// AI消息中的Markdown样式
.ai-message .message-bubble {
  :deep(h1) {
    border-bottom-color: #e5e5e5;
  }

  :deep(blockquote) {
    border-left-color: #667eea;
    background: rgba(102, 126, 234, 0.05);
  }

  :deep(code) {
    background: rgba(0, 0, 0, 0.06);
    color: #e83e8c;
  }
}

// 用户消息中的Markdown样式（保持白色文本）
.user-message .message-bubble {
  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4),
  :deep(h5),
  :deep(h6),
  :deep(p),
  :deep(li),
  :deep(strong),
  :deep(em),
  :deep(code),
  :deep(a) {
    color: white;
  }

  :deep(h1) {
    border-bottom-color: rgba(255, 255, 255, 0.3);
  }

  :deep(blockquote) {
    border-left-color: rgba(255, 255, 255, 0.5);
    background: rgba(255, 255, 255, 0.1);
    color: white;
  }

  :deep(code) {
    background: rgba(255, 255, 255, 0.2);
    color: white;
  }

  :deep(pre) {
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(255, 255, 255, 0.3);

    code {
      color: white;
    }
  }

  :deep(table) {
    th,
    td {
      border-color: rgba(255, 255, 255, 0.3);
    }

    th {
      background: rgba(255, 255, 255, 0.1);
      color: white;
    }

    td {
      color: white;
    }
  }

  :deep(hr) {
    border-top-color: rgba(255, 255, 255, 0.3);
  }
}

.chat-input {
  padding: 16px 20px;
  border-top: 1px solid #eee;
  display: flex;
  gap: 12px;
  align-items: center;
}

.message-input {
  flex: 1;
  border: 1px solid #ddd;
  border-radius: 20px;
  padding: 10px 16px;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s;

  &:focus {
    border-color: #667eea;
  }

  &::placeholder {
    color: #999;
  }
}

.send-button {
  width: 40px;
  height: 40px;
  background: #667eea;
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: #5a6fd8;
  }

  &:active:not(:disabled) {
    transform: scale(0.95);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.message-input:disabled {
  background: #f5f5f5;
  cursor: not-allowed;
}

.loading-tip {
  text-align: center;
  color: #999;
  padding: 20px;
  font-size: 14px;
}

.typing-indicator {
  display: inline-flex;
  gap: 4px;
  align-items: center;

  span {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: #999;
    animation: typing 1.4s infinite;
    display: inline-block;

    &:nth-child(2) {
      animation-delay: 0.2s;
    }

    &:nth-child(3) {
      animation-delay: 0.4s;
    }
  }
}

@keyframes typing {
  0%,
  60%,
  100% {
    opacity: 0.3;
    transform: translateY(0);
  }
  30% {
    opacity: 1;
    transform: translateY(-10px);
  }
}

// 响应式设计
@media (max-width: 768px) {
  .chat-modal {
    width: 90%;
    max-width: 400px;
    height: 80%;
    margin-right: 20px;
  }

  .chat-header {
    padding: 12px 16px;
  }

  .chat-messages {
    padding: 16px;
  }

  .chat-input {
    padding: 12px 16px;
  }
}
</style>
