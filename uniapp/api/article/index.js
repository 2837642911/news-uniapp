import request from "@/utils/request";

// 获取文章列表
export function getArticleListApi(params) {
  return request({
    url: "/api/article/list",
    method: "GET",
    data: params,
  });
}

export function getArticleListWithTagApi(params) {
  return request({
    url: "/api/article/list/tag",
    method: "GET",
    data: params,
  });
}

// 获取文章详情
export function getArticleDetailApi(id) {
  return request({
    url: `/api/article/detail/${id}`,
    method: "GET",
  });
}

// 获取文章标签数据
export function getArticleTagApi() {
  return request({
    url: "/api/article/tagList",
    method: "GET",
  });
}

// 获取所有分类
export function getCategoryAllApi() {
  return request({
    url: "/api/article/categorie-all",
    method: "GET",
  });
}

// 获取轮播文章
export function getCarouselArticleApi() {
  return request({
    url: "/api/article/getCarousels",
    method: "GET",
  });
}

// 获取推荐文章
export function getRecommendArticleApi() {
  return request({
    url: "/api/article/getRecommends",
    method: "GET",
  });
}

// 获取标签列表
export function getTagListApi() {
  return request({
    url: "/api/tag/list",
    method: "GET",
  });
}

// 获取热搜
export function getHotSearchApi(type) {
  return request({
    url: `/api/getHotSearch/${type}`,
    method: "GET",
  });
}

// 添加访问量
export function reportApi() {
  return request({
    url: "/api/report",
    method: "GET",
  });
}

// 点赞文章
export function likeArticleApi(id) {
  return request({
    url: `/api/article/like/${id}`,
    method: "GET",
  });
}

// 收藏文章
export function favoriteArticleApi(id) {
  return request({
    url: `/api/article/favorite/${id}`,
    method: "GET",
  });
}

// 搜索文章
export function searchArticleListApi(params) {
  return request({
    url: "/api/article/search",
    method: "GET",
    data: params,
  });
}

// 获取热门文章（用于侧边栏）
export function getHotArticleApi() {
  return request({
    url: "/api/article/hotArticle",
    method: "GET",
  });
}
