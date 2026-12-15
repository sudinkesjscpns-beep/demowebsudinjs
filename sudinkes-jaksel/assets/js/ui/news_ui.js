import { SanitizerService } from "../services/sanitizer_service.js";

function createInlineFallbackSvg(labelText) {
  const safeLabel = SanitizerService.escapeHtml(
    labelText || "Suku Dinas Kesehatan Kota Administrasi Jakarta Selatan"
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><rect width="800" height="450" fill="#e6f4f1"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#0b5d56" font-family="sans-serif" font-size="20" font-weight="bold">${safeLabel}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const NewsUI = {
  populateFilterSelects(categorySelect, districtSelect, categories, districts, initialValues = {}) {
    if (categorySelect) {
      const optionsHtml = [
        `<option value="">Semua Kategori</option>`,
        ...categories.map(
          (cat) =>
            `<option value="${SanitizerService.escapeHtml(cat.category_id)}">${SanitizerService.escapeHtml(cat.name)}</option>`
        )
      ].join("");
      categorySelect.innerHTML = optionsHtml;
      if (initialValues.categoryId) {
        categorySelect.value = initialValues.categoryId;
      }
    }

    if (districtSelect) {
      const optionsHtml = [
        `<option value="">Semua Kecamatan</option>`,
        ...districts.map(
          (dist) =>
            `<option value="${SanitizerService.escapeHtml(dist.district_id)}">${SanitizerService.escapeHtml(dist.name)}</option>`
        )
      ].join("");
      districtSelect.innerHTML = optionsHtml;
      if (initialValues.districtId) {
        districtSelect.value = initialValues.districtId;
      }
    }
  },

  renderListSkeleton(container, count = 6) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "true");
    const cards = Array.from({ length: count })
      .map(
        () => `
        <article class="card" aria-hidden="true">
          <div class="skeleton-box skeleton-media"></div>
          <div class="card-body">
            <div class="skeleton-box skeleton-line skeleton-line--short"></div>
            <div class="skeleton-box skeleton-line skeleton-line--title"></div>
            <div class="skeleton-box skeleton-line"></div>
          </div>
        </article>
      `
      )
      .join("");
    container.innerHTML = `<div class="grid-cards">${cards}</div>`;
  },

  renderPaginatedArticles(container, paginationContainer, summaryElement, result, callbacks) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "false");

    if (summaryElement) {
      summaryElement.textContent = `Menampilkan ${result.items.length} dari ${result.total_items} publikasi`;
    }

    if (result.total_items === 0) {
      if (paginationContainer) {
        paginationContainer.innerHTML = "";
      }
      container.innerHTML = `
        <div class="state-panel" role="status">
          <h3>Tidak Ada Artikel yang Sesuai</h3>
          <p>Kata kunci atau kombinasi filter yang Anda pilih belum ditemukan dalam arsip publikasi.</p>
          <button type="button" class="btn btn-primary js-reset-filters">Reset Pencarian &amp; Filter</button>
        </div>
      `;
      const resetBtn = container.querySelector(".js-reset-filters");
      if (resetBtn && callbacks && typeof callbacks.onReset === "function") {
        resetBtn.addEventListener("click", callbacks.onReset);
      }
      return;
    }

    const cardsHtml = result.items
      .map((article) => {
        const title = SanitizerService.escapeHtml(article.title);
        const summary = SanitizerService.escapeHtml(article.summary);
        const category = SanitizerService.escapeHtml(article.category_name);
        const district = SanitizerService.escapeHtml(article.district_name);
        const formattedDate = SanitizerService.escapeHtml(
          SanitizerService.formatDateIndonesian(article.published_at)
        );
        const detailUrl = SanitizerService.sanitizeUrl(
          `detail.html?slug=${encodeURIComponent(article.slug)}`,
          "berita.html"
        );
        const imgUrl = SanitizerService.sanitizeUrl(
          article.cover_image && article.cover_image.url,
          createInlineFallbackSvg(article.category_name)
        );
        const imgAlt = SanitizerService.escapeHtml(
          (article.cover_image && article.cover_image.alt) || article.title
        );

        return `
          <article class="card">
            <div class="card-media">
              <img
                src="${imgUrl}"
                alt="${imgAlt}"
                loading="lazy"
                decoding="async"
                data-fallback-label="${category}"
              />
            </div>
            <div class="card-body">
              <div class="card-meta">
                <span class="tag">${category}</span>
                <span>${district}</span>
                <span aria-hidden="true">•</span>
                <time datetime="${SanitizerService.escapeHtml(article.published_at)}">${formattedDate}</time>
              </div>
              <h2><a href="${detailUrl}">${title}</a></h2>
              <p class="card-summary">${summary}</p>
            </div>
            <div class="card-footer">
              <a class="btn btn-primary" href="${detailUrl}">Baca Selengkapnya</a>
              <button
                type="button"
                class="btn btn-outline js-share-btn"
                data-share-title="${title}"
                data-share-path="${detailUrl}"
                aria-label="Salin tautan ${title}"
              >
                Bagikan
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    container.innerHTML = `<div class="grid-cards">${cardsHtml}</div>`;
    this.attachImageFallbacks(container);

    container.querySelectorAll(".js-share-btn").forEach((button) => {
      button.addEventListener("click", () => {
        if (callbacks && typeof callbacks.onShare === "function") {
          callbacks.onShare(button.dataset.shareTitle, button.dataset.sharePath);
        }
      });
    });

    this.renderPagination(paginationContainer, result, callbacks && callbacks.onPageChange);
  },

  renderPagination(container, result, onPageChange) {
    if (!container) {
      return;
    }
    if (result.total_pages <= 1) {
      container.innerHTML = "";
      return;
    }

    const pages = Array.from({ length: result.total_pages }, (_, idx) => idx + 1);
    const pageButtonsHtml = pages
      .map((pageNumber) => {
        const isCurrent = pageNumber === result.current_page;
        return `
          <button
            type="button"
            class="page-btn js-page-btn"
            data-page="${pageNumber}"
            ${isCurrent ? 'aria-current="page"' : ""}
            aria-label="Halaman ${pageNumber}"
          >
            ${pageNumber}
          </button>
        `;
      })
      .join("");

    container.innerHTML = `
      <nav class="pagination" aria-label="Navigasi Halaman">
        <button
          type="button"
          class="page-btn js-page-btn"
          data-page="${result.current_page - 1}"
          ${result.current_page <= 1 ? "disabled" : ""}
        >
          Sebelumnya
        </button>
        ${pageButtonsHtml}
        <button
          type="button"
          class="page-btn js-page-btn"
          data-page="${result.current_page + 1}"
          ${result.current_page >= result.total_pages ? "disabled" : ""}
        >
          Berikutnya
        </button>
      </nav>
    `;

    container.querySelectorAll(".js-page-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetPage = Number(btn.dataset.page);
        if (typeof onPageChange === "function" && targetPage >= 1 && targetPage <= result.total_pages) {
          onPageChange(targetPage);
        }
      });
    });
  },

  renderListError(container, onRetry) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "false");
    container.innerHTML = `
      <div class="state-panel state-panel--error" role="alert">
        <h3>Gagal Memuat Daftar Publikasi</h3>
        <p>Terjadi kendala saat mengambil data berita dan edukasi. Silakan periksa koneksi Anda dan coba kembali.</p>
        <button type="button" class="btn btn-primary js-retry-list">Muat Ulang Data</button>
      </div>
    `;
    const retryBtn = container.querySelector(".js-retry-list");
    if (retryBtn && typeof onRetry === "function") {
      retryBtn.addEventListener("click", onRetry);
    }
  },

  renderDetailSkeleton(container) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "true");
    container.innerHTML = `
      <article class="article-detail" aria-hidden="true">
        <div class="skeleton-box skeleton-line skeleton-line--short"></div>
        <div class="skeleton-box skeleton-line skeleton-line--title"></div>
        <div class="skeleton-box skeleton-media" style="margin-block: 24px;"></div>
        <div class="skeleton-box skeleton-line"></div>
        <div class="skeleton-box skeleton-line"></div>
        <div class="skeleton-box skeleton-line skeleton-line--short"></div>
      </article>
    `;
  },

  renderArticleDetail(container, article, onShare) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "false");

    const title = SanitizerService.escapeHtml(article.title);
    const category = SanitizerService.escapeHtml(article.category_name);
    const district = SanitizerService.escapeHtml(article.district_name);
    const authorUnit = SanitizerService.escapeHtml(
      article.author_unit || "Suku Dinas Kesehatan Kota Administrasi Jakarta Selatan"
    );
    const publishedDate = SanitizerService.escapeHtml(
      SanitizerService.formatDateIndonesian(article.published_at)
    );
    const safeBodyHtml = SanitizerService.sanitizeRichHtml(article.body_html);
    const imgUrl = SanitizerService.sanitizeUrl(
      article.cover_image && article.cover_image.url,
      createInlineFallbackSvg(article.category_name)
    );
    const imgAlt = SanitizerService.escapeHtml(
      (article.cover_image && article.cover_image.alt) || article.title
    );

    document.title = `${article.title} - Suku Dinas Kesehatan Kota Administrasi Jakarta Selatan`;

    container.innerHTML = `
      <article class="article-detail">
        <div class="card-meta">
          <span class="tag">${category}</span>
          <span>Wilayah: ${district}</span>
          <span aria-hidden="true">•</span>
          <time datetime="${SanitizerService.escapeHtml(article.published_at)}">${publishedDate}</time>
        </div>
        <h1 style="margin-top: 12px;">${title}</h1>
        <p class="card-meta">Diterbitkan oleh: ${authorUnit}</p>

        <div class="article-hero-media">
          <img
            src="${imgUrl}"
            alt="${imgAlt}"
            decoding="async"
            data-fallback-label="${category}"
          />
        </div>

        <div class="article-content">
          ${safeBodyHtml}
        </div>

        <div class="article-actions">
          <a href="berita.html" class="btn btn-outline">Kembali ke Daftar Berita</a>
          <button type="button" class="btn btn-primary js-share-detail">Salin Tautan Artikel</button>
        </div>
      </article>
    `;

    this.attachImageFallbacks(container);

    const shareBtn = container.querySelector(".js-share-detail");
    if (shareBtn && typeof onShare === "function") {
      shareBtn.addEventListener("click", () => {
        onShare(article.title, window.location.href);
      });
    }
  },

  renderDetailError(container, isNotFound = false, onRetry = null) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "false");
    const heading = isNotFound ? "Artikel Tidak Ditemukan" : "Gagal Memuat Artikel";
    const description = isNotFound
      ? "Tautan artikel yang Anda buka tidak tersedia atau telah dipindahkan."
      : "Terjadi gangguan koneksi saat memuat isi berita. Silakan coba beberapa saat lagi.";

    container.innerHTML = `
      <div class="state-panel state-panel--error" role="alert">
        <h3>${heading}</h3>
        <p>${description}</p>
        <div style="display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;">
          <a href="berita.html" class="btn btn-outline">Kembali ke Arsip Berita</a>
          ${!isNotFound ? '<button type="button" class="btn btn-primary js-retry-detail">Muat Ulang</button>' : ""}
        </div>
      </div>
    `;

    const retryBtn = container.querySelector(".js-retry-detail");
    if (retryBtn && typeof onRetry === "function") {
      retryBtn.addEventListener("click", onRetry);
    }
  },

  attachImageFallbacks(rootElement) {
    rootElement.querySelectorAll("img").forEach((img) => {
      img.addEventListener(
        "error",
        () => {
          const fallbackLabel =
            img.dataset.fallbackLabel ||
            "Suku Dinas Kesehatan Kota Administrasi Jakarta Selatan";
          img.src = createInlineFallbackSvg(fallbackLabel);
        },
        { once: true }
      );
    });
  }
};
