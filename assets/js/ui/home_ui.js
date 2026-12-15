import { SanitizerService } from "../services/sanitizer_service.js";

function createInlineFallbackSvg(labelText) {
  const safeLabel = SanitizerService.escapeHtml(
    labelText || "Suku Dinas Kesehatan Kota Administrasi Jakarta Selatan"
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450"><rect width="800" height="450" fill="#e6f4f1"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#0b5d56" font-family="sans-serif" font-size="20" font-weight="bold">${safeLabel}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export const HomeUI = {
  renderAnnouncement(container, announcement) {
    if (!container) {
      return;
    }
    if (!announcement || !announcement.message) {
      container.innerHTML = "";
      return;
    }

    const badge = SanitizerService.escapeHtml(announcement.badge || "Pengumuman");
    const message = SanitizerService.escapeHtml(announcement.message);
    const ctaLabel = SanitizerService.escapeHtml(announcement.cta_label || "Selengkapnya");
    const ctaUrl = SanitizerService.sanitizeUrl(announcement.cta_url, "berita.html");

    container.innerHTML = `
      <div class="alert-banner" role="region" aria-label="${badge}">
        <div>
          <span class="alert-badge">${badge}</span>
          <div>${message}</div>
        </div>
        <a class="btn btn-outline" href="${ctaUrl}">${ctaLabel}</a>
      </div>
    `;
  },

  renderNewsSkeleton(container, count = 3) {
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
            <div class="skeleton-box skeleton-line skeleton-line--short"></div>
          </div>
        </article>
      `
      )
      .join("");

    container.innerHTML = `<div class="grid-cards">${cards}</div>`;
  },

  renderNewsList(container, articles, onShareCallback) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "false");

    if (!articles || articles.length === 0) {
      container.innerHTML = `
        <div class="state-panel" role="status">
          <h3>Belum Ada Berita Dipublikasikan</h3>
          <p>Artikel kegiatan dan edukasi kesehatan terbaru akan segera tampil di halaman ini.</p>
          <a class="btn btn-primary" href="profil.html">
            Lihat Profil Suku Dinas Kesehatan Kota Administrasi Jakarta Selatan
          </a>
        </div>
      `;
      return;
    }

    const cardsHtml = articles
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
              <h3><a href="${detailUrl}">${title}</a></h3>
              <p class="card-summary">${summary}</p>
            </div>
            <div class="card-footer">
              <a class="btn btn-primary" href="${detailUrl}">Baca Selengkapnya</a>
              <button
                type="button"
                class="btn btn-outline js-share-btn"
                data-share-title="${title}"
                data-share-path="${detailUrl}"
                aria-label="Salin tautan berita ${title}"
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
        if (typeof onShareCallback === "function") {
          onShareCallback(button.dataset.shareTitle, button.dataset.sharePath);
        }
      });
    });
  },

  renderNewsError(container, onRetryCallback) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "false");
    container.innerHTML = `
      <div class="state-panel state-panel--error" role="alert">
        <h3>Gagal Memuat Berita Terbaru</h3>
        <p>Terjadi kendala saat mengambil data kegiatan. Periksa koneksi internet Anda lalu coba kembali.</p>
        <button type="button" class="btn btn-primary js-retry-news">Muat Ulang Berita</button>
      </div>
    `;

    const retryButton = container.querySelector(".js-retry-news");
    if (retryButton && typeof onRetryCallback === "function") {
      retryButton.addEventListener("click", onRetryCallback);
    }
  },

  renderInstagramSkeleton(container, count = 4) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "true");
    const skeletons = Array.from({ length: count })
      .map(
        () => `
        <article class="card" aria-hidden="true">
          <div class="skeleton-box skeleton-media skeleton-media--square"></div>
          <div class="card-body">
            <div class="skeleton-box skeleton-line"></div>
            <div class="skeleton-box skeleton-line skeleton-line--short"></div>
          </div>
        </article>
      `
      )
      .join("");

    container.innerHTML = `<div class="grid-instagram">${skeletons}</div>`;
  },

  renderInstagramFeed(container, feedData) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "false");

    const profileUrl = SanitizerService.sanitizeUrl(
      feedData && feedData.profile_url,
      "https://www.instagram.com/sudinkes_jaksel/"
    );
    const username = SanitizerService.escapeHtml(
      (feedData && feedData.account_username) || "sudinkes_jaksel"
    );

    if (!feedData || !Array.isArray(feedData.posts) || feedData.posts.length === 0) {
      container.innerHTML = `
        <div class="state-panel" role="status">
          <h3>Postingan Instagram Belum Tersedia</h3>
          <p>Lihat informasi grafis dan kegiatan terbaru secara langsung melalui akun resmi Instagram @${username}.</p>
          <a class="btn btn-primary" href="${profileUrl}" target="_blank" rel="noopener noreferrer">
            Buka Instagram @${username}
          </a>
        </div>
      `;
      return;
    }

    const postsHtml = feedData.posts
      .map((post) => {
        const caption = SanitizerService.escapeHtml(post.caption);
        const altText = SanitizerService.escapeHtml(post.alt_text || post.caption);
        const permalink = SanitizerService.sanitizeUrl(post.permalink, profileUrl);
        const imgUrl = SanitizerService.sanitizeUrl(
          post.local_image_url,
          createInlineFallbackSvg(`@${username}`)
        );
        const dateLabel = SanitizerService.escapeHtml(
          SanitizerService.formatDateIndonesian(post.timestamp)
        );

        return `
          <article class="card">
            <div class="card-media card-media--square">
              <img
                src="${imgUrl}"
                alt="${altText}"
                loading="lazy"
                decoding="async"
                data-fallback-label="@${username}"
              />
            </div>
            <div class="card-body">
              <div class="card-meta">
                <span class="tag">@${username}</span>
                <time datetime="${SanitizerService.escapeHtml(post.timestamp)}">${dateLabel}</time>
              </div>
              <p class="card-summary">${caption}</p>
            </div>
            <div class="card-footer">
              <a
                class="btn btn-outline"
                href="${permalink}"
                target="_blank"
                rel="noopener noreferrer"
              >
                Lihat di Instagram
              </a>
            </div>
          </article>
        `;
      })
      .join("");

    container.innerHTML = `<div class="grid-instagram">${postsHtml}</div>`;
    this.attachImageFallbacks(container);
  },

  renderInstagramFallback(container) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "false");
    container.innerHTML = `
      <div class="state-panel" role="region" aria-label="Tautan Instagram Resmi">
        <h3>Kunjungi Instagram Resmi Suku Dinas Kesehatan Kota Administrasi Jakarta Selatan</h3>
        <p>Pratinjau unggahan tidak dapat dimuat saat ini. Anda tetap dapat mengikuti edukasi kesehatan harian melalui profil resmi kami.</p>
        <a
          class="btn btn-primary"
          href="https://www.instagram.com/sudinkes_jaksel/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Buka @sudinkes_jaksel di Instagram
        </a>
      </div>
    `;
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
  },

  showToast(toastElement, message) {
    if (!toastElement) {
      return;
    }
    toastElement.textContent = message;
    toastElement.hidden = false;
    window.clearTimeout(toastElement._hideTimer);
    toastElement._hideTimer = window.setTimeout(() => {
      toastElement.hidden = true;
    }, 3500);
  }
};
