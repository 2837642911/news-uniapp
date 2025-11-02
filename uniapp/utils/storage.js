/**
 * 存储工具函数
 * 替代 js-cookie，使用 uni.setStorage / uni.getStorage
 */

const TOKEN_KEY = "news_token";
const USERINFO_KEY = "userInfo";

/**
 * Token 相关操作
 */
export function getToken() {
  return uni.getStorageSync(TOKEN_KEY) || "";
}

export function setToken(token) {
  return uni.setStorageSync(TOKEN_KEY, token);
}

export function removeToken() {
  return uni.removeStorageSync(TOKEN_KEY);
}

/**
 * 用户信息相关操作
 */
export function getUserInfo() {
  const userInfo = uni.getStorageSync(USERINFO_KEY);
  return userInfo
    ? typeof userInfo === "string"
      ? JSON.parse(userInfo)
      : userInfo
    : null;
}

export function setUserInfo(userInfo) {
  return uni.setStorageSync(
    USERINFO_KEY,
    typeof userInfo === "string" ? userInfo : JSON.stringify(userInfo)
  );
}

export function removeUserInfo() {
  return uni.removeStorageSync(USERINFO_KEY);
}

/**
 * 通用存储操作
 */
export function setStorage(key, value) {
  return uni.setStorageSync(
    key,
    typeof value === "string" ? value : JSON.stringify(value)
  );
}

export function getStorage(key) {
  const value = uni.getStorageSync(key);
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

export function removeStorage(key) {
  return uni.removeStorageSync(key);
}

export function clearStorage() {
  return uni.clearStorageSync();
}
