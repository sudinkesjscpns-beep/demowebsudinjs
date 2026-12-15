import { fetchJsonWithRetry } from "./http_client.js";

const VALID_SLUG_PATTERN = /^[a-z0-9-]+$/;

/**
 * Lapisan Akses Data (Repository): mengambil berkas JSON menggunakan jalur relatif
 * agar portabel antara GitHub Pages dan domain resmi jakarta.go.id.
 */
export const ContentRepository = {
  getAnnouncement() {
    return fetchJsonWithRetry("data/announcements.json");
  },

  getProfile() {
    return fetchJsonWithRetry("data/profile.json");
  },

  getCategories() {
    return fetchJsonWithRetry("data/categories.json");
  },

  getDistricts() {
    return fetchJsonWithRetry("data/districts.json");
  },

  getArticlesIndex() {
    return fetchJsonWithRetry("data/articles_index.json");
  },

  getArticleBySlug(slug) {
    if (!slug || typeof slug !== "string" || !VALID_SLUG_PATTERN.test(slug)) {
      return Promise.reject(new Error("INVALID_ARTICLE_SLUG"));
    }
    return fetchJsonWithRetry(`data/articles/${encodeURIComponent(slug)}.json`);
  },

  getInstagramFeed() {
    return fetchJsonWithRetry("data/instagram_feed.json");
  },

  getFacilityTypes() {
    return fetchJsonWithRetry("data/facility_types.json");
  },

  getFacilities() {
    return fetchJsonWithRetry("data/facilities.json");
  }
};
