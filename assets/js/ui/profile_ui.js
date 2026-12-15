import { SanitizerService } from "../services/sanitizer_service.js";

export const ProfileUI = {
  renderProfile(headingEl, leadEl, containerEl, profile) {
    if (headingEl && profile.page_title) {
      headingEl.textContent = profile.page_title;
    }
    if (leadEl && profile.page_lead) {
      leadEl.textContent = profile.page_lead;
    }
    if (!containerEl) {
      return;
    }

    const kedudukanHeading = SanitizerService.escapeHtml(profile.kedudukan.heading);
    const kedudukanParagraphsHtml = profile.kedudukan.paragraphs
      .map((para, idx) => {
        const isLast = idx === profile.kedudukan.paragraphs.length - 1;
        const styleAttr = isLast ? ' style="margin-bottom: 0;"' : "";
        return `<p${styleAttr}>${SanitizerService.escapeHtml(para)}</p>`;
      })
      .join("");

    const visiBadge = SanitizerService.escapeHtml(profile.visi.badge);
    const visiHeading = SanitizerService.escapeHtml(profile.visi.heading);
    const visiDesc = SanitizerService.escapeHtml(profile.visi.description);

    const misiBadge = SanitizerService.escapeHtml(profile.misi.badge);
    const misiHeading = SanitizerService.escapeHtml(profile.misi.heading);
    const misiItemsHtml = profile.misi.items
      .map((item) => `<li>${SanitizerService.escapeHtml(item)}</li>`)
      .join("");

    const strukturHeading = SanitizerService.escapeHtml(profile.struktur.heading);
    const strukturSubtitle = SanitizerService.escapeHtml(profile.struktur.subtitle);
    const unitsHtml = profile.struktur.units
      .map((unit) => {
        const badge = SanitizerService.escapeHtml(unit.badge || "");
        const name = SanitizerService.escapeHtml(unit.name || "");
        const desc = SanitizerService.escapeHtml(unit.description || "");
        const ctaLabel = (unit.cta_label || "").trim();
        const ctaUrl = SanitizerService.sanitizeUrl(unit.cta_url, "");

        const footerHtml =
          ctaLabel && ctaUrl
            ? `<div class="card-footer"><a href="${ctaUrl}" class="btn btn-outline">${SanitizerService.escapeHtml(ctaLabel)}</a></div>`
            : "";

        return `
          <article class="card">
            <div class="card-body">
              <span class="tag">${badge}</span>
              <h3>${name}</h3>
              <p class="card-summary">${desc}</p>
            </div>
            ${footerHtml}
          </article>
        `;
      })
      .join("");

    const maklumatHeading = SanitizerService.escapeHtml(profile.maklumat.heading);
    const maklumatQuote = SanitizerService.escapeHtml(profile.maklumat.quote);
    const maklumatCtaLabel = SanitizerService.escapeHtml(profile.maklumat.cta_label);
    const maklumatCtaUrl = SanitizerService.sanitizeUrl(profile.maklumat.cta_url, "kontak.html");

    containerEl.innerHTML = `
      <article class="info-panel" aria-labelledby="kedudukan-heading">
        <h2 id="kedudukan-heading">${kedudukanHeading}</h2>
        ${kedudukanParagraphsHtml}
      </article>

      <div class="two-col-grid">
        <article class="info-panel" aria-labelledby="visi-heading">
          <span class="tag" style="margin-bottom: 8px;">${visiBadge}</span>
          <h2 id="visi-heading">${visiHeading}</h2>
          <p style="margin-bottom: 0;">${visiDesc}</p>
        </article>

        <article class="info-panel" aria-labelledby="misi-heading">
          <span class="tag" style="margin-bottom: 8px;">${misiBadge}</span>
          <h2 id="misi-heading">${misiHeading}</h2>
          <ul class="styled-list">${misiItemsHtml}</ul>
        </article>
      </div>

      <section aria-labelledby="struktur-heading">
        <div class="section-header">
          <div>
            <h2 id="struktur-heading">${strukturHeading}</h2>
            <p class="card-summary">${strukturSubtitle}</p>
          </div>
        </div>
        <div class="grid-cards">${unitsHtml}</div>
      </section>

      <aside class="maklumat-box" aria-labelledby="maklumat-heading">
        <h2 id="maklumat-heading">${maklumatHeading}</h2>
        <p style="margin-bottom: 16px;">${maklumatQuote}</p>
        <a href="${maklumatCtaUrl}" class="btn btn-primary">${maklumatCtaLabel}</a>
      </aside>
    `;
  }
};
