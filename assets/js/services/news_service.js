import { ContentRepository } from "../repositories/content_repository.js";

const DEFAULT_PAGE_SIZE = 9;

export const NewsService = {
  async loadCatalogData() {
    const [articlesPayload, categoriesPayload, districtsPayload] = await Promise.all([
      ContentRepository.getArticlesIndex(),
      ContentRepository.getCategories(),
      ContentRepository.getDistricts()
    ]);

    const categories = Array.isArray(categoriesPayload.categories)
      ? categoriesPayload.categories
      : [];
    const districts = Array.isArray(districtsPayload.districts)
      ? districtsPayload.districts
      : [];

    const categoryMap = new Map(categories.map((cat) => [cat.category_id, cat.name]));
    const districtMap = new Map(districts.map((dist) => [dist.district_id, dist.name]));

    const rawArticles = Array.isArray(articlesPayload.articles)
      ? articlesPayload.articles
      : [];

    const enrichedArticles = rawArticles
      .slice()
      .sort((a, b) => new Date(b.published_at) - new Date(a.published_at))
      .map((article) => ({
        ...article,
        category_name: categoryMap.get(article.category_id) || "Informasi Umum",
        district_name: districtMap.get(article.district_id) || "Jakarta Selatan"
      }));

    return {
      articles: enrichedArticles,
      categories,
      districts
    };
  },

  filterAndPaginate(articles, filters = {}) {
    const query = (filters.query || "").trim().toLowerCase();
    const categoryId = filters.categoryId || "";
    const districtId = filters.districtId || "";
    const pageSize = filters.pageSize || DEFAULT_PAGE_SIZE;

    const filtered = articles.filter((item) => {
      const matchCategory = !categoryId || item.category_id === categoryId;
      const matchDistrict = !districtId || item.district_id === districtId;
      const matchQuery =
        !query ||
        (item.title && item.title.toLowerCase().includes(query)) ||
        (item.summary && item.summary.toLowerCase().includes(query));
      return matchCategory && matchDistrict && matchQuery;
    });

    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const currentPage = Math.min(Math.max(1, Number(filters.page) || 1), totalPages);
    const startIndex = (currentPage - 1) * pageSize;
    const paginatedItems = filtered.slice(startIndex, startIndex + pageSize);

    return {
      items: paginatedItems,
      total_items: totalItems,
      total_pages: totalPages,
      current_page: currentPage,
      page_size: pageSize
    };
  },

  async loadArticleDetail(slug) {
    const [article, categoriesPayload, districtsPayload] = await Promise.all([
      ContentRepository.getArticleBySlug(slug),
      ContentRepository.getCategories(),
      ContentRepository.getDistricts()
    ]);

    const categoryMap = new Map(
      (categoriesPayload.categories || []).map((cat) => [cat.category_id, cat.name])
    );
    const districtMap = new Map(
      (districtsPayload.districts || []).map((dist) => [dist.district_id, dist.name])
    );

    return {
      ...article,
      category_name: categoryMap.get(article.category_id) || "Informasi Umum",
      district_name: districtMap.get(article.district_id) || "Jakarta Selatan"
    };
  }
};
