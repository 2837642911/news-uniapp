/**
 * 配置文件
 */

// 根据环境配置 API 地址
// 可以在 manifest.json 中配置不同环境的域名
const config = {
  // 开发环境
  development: {
    baseURL: "http://localhost:8090/api",
  },
  // 生产环境
  production: {
    baseURL: "https://your-api-domain.com/api",
  },
};

// 获取当前环境
// 检查是否存在 process.env（在微信小程序等环境中不存在）
const env =
  typeof process !== "undefined" && process.env && process.env.NODE_ENV
    ? process.env.NODE_ENV
    : "development";

// 导出配置
export default {
  ...config[env],
  // 其他配置
  timeout: 10000, // 请求超时时间
  tokenKey: "news_token", // token 存储 key
  userInfoKey: "userInfo", // 用户信息存储 key
};
