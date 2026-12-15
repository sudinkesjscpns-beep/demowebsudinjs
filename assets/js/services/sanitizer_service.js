const ALLOWED_TAGS = new Set([
  "P",
  "BR",
  "H2",
  "H3",
  "UL",
  "OL",
  "LI",
  "STRONG",
  "B",
  "EM",
  "I",
  "BLOCKQUOTE",
  "A"
]);

/**
 * Layanan Keamanan: sanitasi string, URL, dan HTML kaya sebelum disisipkan ke DOM
 * untuk mencegah kerentanan Cross-Site Scripting (XSS).
 */
export const SanitizerService = {
  escapeHtml(value) {
    if (value === null || value === undefined) {
      return "";
    }
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  sanitizeUrl(rawUrl, fallbackUrl = "#") {
    if (!rawUrl || typeof rawUrl !== "string") {
      return fallbackUrl;
    }
    const trimmed = rawUrl.trim();
    const isRelativeSafe =
      /^[a-zA-Z0-9_\-./?=&]+$/.test(trimmed) && !trimmed.startsWith("//");
    const isHttpSafe = /^https?:\/\//i.test(trimmed);

    if (isRelativeSafe || isHttpSafe) {
      return trimmed;
    }
    return fallbackUrl;
  },

  sanitizeRichHtml(dirtyHtml) {
    if (!dirtyHtml || typeof dirtyHtml !== "string") {
      return "";
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(dirtyHtml, "text/html");

    const cleanNode = (node) => {
      const children = Array.from(node.childNodes);
      children.forEach((child) => {
        if (child.nodeType === Node.ELEMENT_NODE) {
          if (!ALLOWED_TAGS.has(child.tagName)) {
            const textFallback = doc.createTextNode(child.textContent || "");
            node.replaceChild(textFallback, child);
            return;
          }

          Array.from(child.attributes).forEach((attr) => {
            if (child.tagName === "A" && attr.name.toLowerCase() === "href") {
              const safeHref = this.sanitizeUrl(attr.value, "#");
              child.setAttribute("href", safeHref);
              if (safeHref.startsWith("http")) {
                child.setAttribute("target", "_blank");
                child.setAttribute("rel", "noopener noreferrer");
              }
            } else {
              child.removeAttribute(attr.name);
            }
          });

          cleanNode(child);
        }
      });
    };

    cleanNode(doc.body);
    return doc.body.innerHTML;
  },

  formatDateIndonesian(isoDateString) {
    if (!isoDateString) {
      return "";
    }
    const date = new Date(isoDateString);
    if (Number.isNaN(date.getTime())) {
      return "";
    }
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);
  }
};
