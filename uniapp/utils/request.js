/**
 * uni-app 请求封装
 * 替代 axios，使用 uni.request
 */

// 配置基础 URL（可以根据环境变量配置）
// 在 uni-app 中，可以通过 manifest.json 中配置不同环境的域名
// 检查是否存在 process.env（在微信小程序等环境中不存在）
const BASE_URL =
  typeof process !== "undefined" && process.env && process.env.VUE_APP_BASE_API
    ? process.env.VUE_APP_BASE_API
    : "http://localhost:8900";

/**
 * 请求封装函数
 * @param {Object} options 请求配置
 * @param {string} options.url 请求地址
 * @param {string} options.method 请求方法 GET|POST|PUT|DELETE
 * @param {Object} options.data 请求数据（GET 请求作为 query 参数）
 * @param {Object} options.header 自定义请求头
 * @returns {Promise}
 */
/**
 * 过滤掉对象中的 null 和 undefined 值
 * 用于 GET 请求参数，避免将 null 序列化为字符串 "null"
 * @param {Object} params 原始参数对象
 * @returns {Object} 过滤后的参数对象
 */
function filterNullParams(params) {
  if (!params || typeof params !== "object") {
    return {};
  }
  const filtered = {};
  Object.keys(params).forEach((key) => {
    if (params[key] !== null && params[key] !== undefined) {
      filtered[key] = params[key];
    }
  });
  return filtered;
}

function request(options = {}) {
  return new Promise((resolve, reject) => {
    const { url, method = "GET", data = {}, header = {} } = options;

    // 获取 token
    const token = uni.getStorageSync("news_token") || "";

    // 构建请求头
    const requestHeader = {
      "Content-Type": "application/json;charset=utf-8",
      ...header,
    };

    // 如果有 token，添加到请求头
    if (token) {
      requestHeader["Authorization"] = token;
    }

    // 对于 GET 请求，过滤掉 null 和 undefined，避免被序列化为字符串 "null"
    // POST/PUT/DELETE 等请求保持原样（body 中可以包含 null）
    const requestData =
      method.toUpperCase() === "GET" ? filterNullParams(data) : data;

    uni.request({
      url: BASE_URL + url,
      method: method.toUpperCase(),
      data: requestData,
      header: requestHeader,
      timeout: 10000, // 增加超时时间到 10 秒
      success: (res) => {
        const { statusCode, data: responseData } = res;

        // HTTP 状态码检查
        if (statusCode === 200) {
          // 业务状态码检查
          if (responseData.code === 200) {
            resolve(responseData);
          } else if (responseData.code === 401) {
            // 登录过期，清除本地存储
            handleUnauthorized();
            reject(new Error(responseData.message || "登录已过期，请重新登录"));
          } else if (responseData.code === 404) {
            reject(new Error("请求路径不存在"));
          } else {
            // 其他业务错误
            uni.showToast({
              title: responseData.message || "请求失败",
              icon: "none",
              duration: 2000,
            });
            reject(new Error(responseData.message || "请求失败"));
          }
        } else {
          // HTTP 错误
          reject(new Error(`请求失败：${statusCode}`));
        }
      },
      fail: (err) => {
        console.error("请求失败:", err);
        uni.showToast({
          title: "网络请求失败",
          icon: "none",
          duration: 2000,
        });
        reject(err);
      },
    });
  });
}

/**
 * 处理未授权（401）情况
 */
function handleUnauthorized() {
  // 清除 token 和用户信息
  uni.removeStorageSync("news_token");
  uni.removeStorageSync("userInfo");

  // 跳转到首页或登录页
  uni.reLaunch({
    url: "/pages/index/index",
  });

  uni.showToast({
    title: "登录已过期，请重新登录",
    icon: "none",
    duration: 2000,
  });
}

// 导出常用请求方法
export default request;

export function get(url, params = {}, options = {}) {
  return request({
    url,
    method: "GET",
    data: filterNullParams(params),
    ...options,
  });
}

export function post(url, data = {}, options = {}) {
  return request({
    url,
    method: "POST",
    data,
    ...options,
  });
}

export function put(url, data = {}, options = {}) {
  return request({
    url,
    method: "PUT",
    data,
    ...options,
  });
}

export function del(url, data = {}, options = {}) {
  return request({
    url,
    method: "DELETE",
    data,
    ...options,
  });
}
