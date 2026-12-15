import { NewsService } from "./services/news_service.js";
import { LayoutUI } from "./ui/layout_ui.js";
import { NewsUI } from "./ui/news_ui.js";

async function initDetailPage() {
  const container = document.getElementById("article-detail-container");
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");

  if (!slug) {
    NewsUI.renderDetailError(container, true);
    return;
  }

  NewsUI.renderDetailSkeleton(container);

  try {
    const article = await NewsService.loadArticleDetail(slug);
    NewsUI.renderArticleDetail(container, article, (title, url) =>
      LayoutUI.copyShareLink(title, url)
    );
  } catch (error) {
    const isNotFound =
      error &&
      (error.message === "INVALID_ARTICLE_SLUG" || error.message === "HTTP_404");
    NewsUI.renderDetailError(container, isNotFound, initDetailPage);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  LayoutUI.initNetworkStatusMonitor();
  LayoutUI.initMobileNavigation();
  initDetailPage();
});
