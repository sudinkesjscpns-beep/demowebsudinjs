import { NewsService } from "./services/news_service.js";
import { LayoutUI } from "./ui/layout_ui.js";
import { NewsUI } from "./ui/news_ui.js";

const state = {
  allArticles: [],
  query: "",
  categoryId: "",
  districtId: "",
  page: 1
};

function syncInitialFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  state.categoryId = params.get("kategori") || "";
  state.districtId = params.get("kecamatan") || "";
  state.query = params.get("q") || "";
}

function renderFilteredResults() {
  const listContainer = document.getElementById("archive-list-container");
  const paginationContainer = document.getElementById("archive-pagination-container");
  const summaryElement = document.getElementById("results-summary");

  const result = NewsService.filterAndPaginate(state.allArticles, {
    query: state.query,
    categoryId: state.categoryId,
    districtId: state.districtId,
    page: state.page,
    pageSize: 9
  });

  NewsUI.renderPaginatedArticles(
    listContainer,
    paginationContainer,
    summaryElement,
    result,
    {
      onShare: (title, path) => LayoutUI.copyShareLink(title, path),
      onPageChange: (nextPage) => {
        state.page = nextPage;
        renderFilteredResults();
        window.scrollTo({ top: 0, behavior: "smooth" });
      },
      onReset: () => {
        state.query = "";
        state.categoryId = "";
        state.districtId = "";
        state.page = 1;

        const searchInput = document.getElementById("filter-search");
        const categorySelect = document.getElementById("filter-category");
        const districtSelect = document.getElementById("filter-district");
        if (searchInput) searchInput.value = "";
        if (categorySelect) categorySelect.value = "";
        if (districtSelect) districtSelect.value = "";

        renderFilteredResults();
      }
    }
  );
}

function bindFilterEvents() {
  const form = document.getElementById("news-filter-form");
  const searchInput = document.getElementById("filter-search");
  const categorySelect = document.getElementById("filter-category");
  const districtSelect = document.getElementById("filter-district");
  const resetBtn = document.getElementById("filter-reset-btn");

  if (searchInput) {
    searchInput.value = state.query;
    let debounceTimer = null;
    searchInput.addEventListener("input", () => {
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        state.query = searchInput.value;
        state.page = 1;
        renderFilteredResults();
      }, 300);
    });
  }

  if (categorySelect) {
    categorySelect.addEventListener("change", () => {
      state.categoryId = categorySelect.value;
      state.page = 1;
      renderFilteredResults();
    });
  }

  if (districtSelect) {
    districtSelect.addEventListener("change", () => {
      state.districtId = districtSelect.value;
      state.page = 1;
      renderFilteredResults();
    });
  }

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      state.query = searchInput ? searchInput.value : "";
      state.page = 1;
      renderFilteredResults();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      state.query = "";
      state.categoryId = "";
      state.districtId = "";
      state.page = 1;
      if (searchInput) searchInput.value = "";
      if (categorySelect) categorySelect.value = "";
      if (districtSelect) districtSelect.value = "";
      renderFilteredResults();
    });
  }
}

async function initArchivePage() {
  const listContainer = document.getElementById("archive-list-container");
  const categorySelect = document.getElementById("filter-category");
  const districtSelect = document.getElementById("filter-district");

  NewsUI.renderListSkeleton(listContainer, 6);

  try {
    const catalog = await NewsService.loadCatalogData();
    state.allArticles = catalog.articles;

    NewsUI.populateFilterSelects(
      categorySelect,
      districtSelect,
      catalog.categories,
      catalog.districts,
      {
        categoryId: state.categoryId,
        districtId: state.districtId
      }
    );

    renderFilteredResults();
  } catch {
    NewsUI.renderListError(listContainer, initArchivePage);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  LayoutUI.initNetworkStatusMonitor();
  LayoutUI.initMobileNavigation();
  syncInitialFiltersFromUrl();
  bindFilterEvents();
  initArchivePage();
});
