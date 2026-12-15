import { ContentRepository } from "../repositories/content_repository.js";

/**
 * Lapisan Logika Bisnis (Service): menggabungkan data relasional (3NF)
 * di memori untuk mencegah pola N+1 request.
 */
export const HomeService = {
  async loadActiveAnnouncement() {
    const payload = await ContentRepository.getAnnouncement();
    return payload && payload.active_announcement ? payload.active_announcement : null;
  },

  async loadLatestArticles(limit = 3) {
    const [articlesPayload, categoriesPayload, districtsPayload] = await Promise.all([
      ContentRepository.getArticlesIndex(),
      ContentRepository.getCategories(),
      ContentRepository.getDistricts()
    ]);

    const categoryMap = new Map(
      (categoriesPayload.categories || []).map((cat) => [cat.category_id, cat.name])
    );
    const districtMap = new Map(
      (districtsPayload.districts || []).map((dist) => [dist.district_id, dist.name])
    );

    const rawArticles = Array.isArray(articlesPayload.articles)
      ? articlesPayload.articles
      : [];

    return rawArticles
      .slice()
      .sort((a, b) => new Date(b.published_at) - new Date(a.published_at))
      .slice(0, limit)
      .map((article) => ({
        ...article,
        category_name: categoryMap.get(article.category_id) || "Informasi Umum",
        district_name: districtMap.get(article.district_id) || "Jakarta Selatan"
      }));
  },

  async loadInstagramPosts(limit = 4) {
    const payload = await ContentRepository.getInstagramFeed();
    const posts = Array.isArray(payload.posts) ? payload.posts : [];

    return {
      account_username: payload.account_username || "sudinkes_jaksel",
      profile_url: payload.profile_url || "https://www.instagram.com/sudinkes_jaksel/",
      last_synced_at: payload.last_synced_at || null,
      posts: posts.slice(0, limit)
    };
  }
};
