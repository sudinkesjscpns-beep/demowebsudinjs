import { SanitizerService } from "../services/sanitizer_service.js";
import { NewsUI } from "./news_ui.js";
import { HomeUI } from "./home_ui.js";

export const FacilityUI = {
  populateFilters(typeSelect, districtSelect, facilityTypes, districts) {
    if (typeSelect) {
      typeSelect.innerHTML = [
        `<option value="">Semua Jenis Fasyankes</option>`,
        ...facilityTypes.map(
          (t) =>
            `<option value="${SanitizerService.escapeHtml(t.facility_type_id)}">${SanitizerService.escapeHtml(t.name)}</option>`
        )
      ].join("");
    }

    if (districtSelect) {
      districtSelect.innerHTML = [
        `<option value="">Semua Kecamatan (10 Wilayah)</option>`,
        ...districts.map(
          (d) =>
            `<option value="${SanitizerService.escapeHtml(d.district_id)}">${SanitizerService.escapeHtml(d.name)}</option>`
        )
      ].join("");
    }
  },

  renderSkeleton(container, count = 6) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "true");
    const cards = Array.from({ length: count })
      .map(
        () => `
        <article class="card" aria-hidden="true">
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

  renderDirectory(container, paginationContainer, summaryElement, result, callbacks) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "false");

    if (summaryElement) {
      summaryElement.textContent = `Menampilkan ${result.items.length} dari ${result.total_items} fasilitas pelayanan kesehatan`;
    }

    if (result.total_items === 0) {
      if (paginationContainer) {
        paginationContainer.innerHTML = "";
      }
      container.innerHTML = `
        <div class="state-panel" role="status">
          <h3>Fasilitas Kesehatan Tidak Ditemukan</h3>
          <p>Tidak ada Puskesmas atau RSUD yang cocok dengan kata kunci atau filter wilayah yang Anda pilih.</p>
          <button type="button" class="btn btn-primary js-reset-fasyankes">Tampilkan Semua Fasilitas</button>
        </div>
      `;
      const resetBtn = container.querySelector(".js-reset-fasyankes");
      if (resetBtn && callbacks && typeof callbacks.onReset === "function") {
        resetBtn.addEventListener("click", callbacks.onReset);
      }
      return;
    }

    const cardsHtml = result.items
      .map((fac) => {
        const name = SanitizerService.escapeHtml(fac.name);
        const typeName = SanitizerService.escapeHtml(fac.facility_type_name);
        const districtName = SanitizerService.escapeHtml(fac.district_name);
        const address = SanitizerService.escapeHtml(fac.address);
        const hours = SanitizerService.escapeHtml(fac.service_hours);
        const cleanPhone = String(fac.phone || "112").replace(/[^0-9+]/g, "");
        const displayPhone = SanitizerService.escapeHtml(fac.phone || "112");
        const mapsUrl = SanitizerService.sanitizeUrl(
          fac.maps_url,
          "https://maps.google.com/"
        );

        const rawBuildingUrl =
          fac.building_image && typeof fac.building_image.url === "string"
            ? fac.building_image.url.trim()
            : "";
        const sanitizedBuildingUrl = rawBuildingUrl
          ? SanitizerService.sanitizeUrl(rawBuildingUrl, "")
          : "";
        const buildingAlt = SanitizerService.escapeHtml(
          (fac.building_image && fac.building_image.alt) || `Gedung ${fac.name}`
        );

        const mediaHtml = sanitizedBuildingUrl
          ? `
            <div class="card-media">
              <img
                src="${sanitizedBuildingUrl}"
                alt="${buildingAlt}"
                loading="lazy"
                decoding="async"
                data-fallback-label="${name}"
              />
            </div>
          `
          : "";

        const servicesHtml = fac.services
          .map((srv) => `<span class="tag">${SanitizerService.escapeHtml(srv)}</span>`)
          .join(" ");

        return `
          <article class="card">
            ${mediaHtml}
            <div class="card-body">
              <div class="card-meta">
                <span class="tag">${typeName}</span>
                <span>Kec. ${districtName}</span>
              </div>
              <h2>${name}</h2>
              <p class="card-summary"><strong>Alamat:</strong> ${address}</p>
              <p class="card-summary"><strong>Jam Layanan:</strong> ${hours}</p>
              <div class="card-meta" style="margin-top: 8px;">${servicesHtml}</div>
            </div>
            <div class="card-footer">
              <a
                class="btn btn-primary"
                href="${mapsUrl}"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Buka petunjuk arah peta ke ${name}"
              >
                Petunjuk Arah
              </a>
              <a
                class="btn btn-outline"
                href="tel:${cleanPhone}"
                aria-label="Hubungi ${name} di nomor ${displayPhone}"
              >
                Hubungi (${displayPhone})
              </a>
            </div>
          </article>
        `;
      })
      .join("");

    container.innerHTML = `<div class="grid-cards">${cardsHtml}</div>`;
    HomeUI.attachImageFallbacks(container);
    NewsUI.renderPagination(paginationContainer, result, callbacks && callbacks.onPageChange);
  },

  renderError(container, onRetry) {
    if (!container) {
      return;
    }
    container.setAttribute("aria-busy", "false");
    container.innerHTML = `
      <div class="state-panel state-panel--error" role="alert">
        <h3>Gagal Memuat Direktori Fasilitas Kesehatan</h3>
        <p>Terjadi kendala saat mengambil daftar Puskesmas dan RSUD. Periksa koneksi internet Anda lalu coba kembali.</p>
        <button type="button" class="btn btn-primary js-retry-fasyankes">Muat Ulang Direktori</button>
      </div>
    `;
    const retryBtn = container.querySelector(".js-retry-fasyankes");
    if (retryBtn && typeof onRetry === "function") {
      retryBtn.addEventListener("click", onRetry);
    }
  }
};
