import axios from "axios";
import { getToken } from "@/utils/cookie";

/**
 * 发送消息（SSE 流式响应）
 * @param {any} data - 请求数据
 * @param {AbortController} controller - 用于取消请求的控制器
 * @param {Function} onDownloadProgress - 流式数据回调函数，接收 AxiosProgressEvent
 * @returns {Promise} axios 原生响应 Promise
 */
export function sendMessageApi(data, controller, onDownloadProgress) {
  // 直接使用 axios 创建请求，绕过 request.js 的响应拦截器
  // 这样可以直接返回原生响应，用于 SSE 流式数据处理
  const headers = {
    "Content-Type": "application/json;charset=utf-8",
  };

  // 按照 request.js 的方式添加 token
  const token = getToken();
  if (token) {
    headers["Authorization"] = token;
  }

  return axios({
    method: "post",
    url: `${import.meta.env.VITE_APP_BASE_API}/api/chat/completions`,
    data,
    signal: controller.signal,
    timeout: 60000, // 设置超时时间为 30 秒（流式响应需要更长时间）
    headers,
    onDownloadProgress: onDownloadProgress,
  });
}
