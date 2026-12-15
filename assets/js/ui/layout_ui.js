export const LayoutUI = {
  initNetworkStatusMonitor() {
    const offlineBanner = document.getElementById("offline-banner");
    if (!offlineBanner) {
      return;
    }

    const updateStatus = () => {
      offlineBanner.hidden = navigator.onLine;
    };

    window.addEventListener("online", updateStatus);
    window.addEventListener("offline", updateStatus);
    updateStatus();
  },

  initMobileNavigation() {
    const toggleBtn = document.getElementById("nav-toggle");
    const primaryNav = document.getElementById("primary-nav");
    if (!toggleBtn || !primaryNav) {
      return;
    }

    toggleBtn.addEventListener("click", () => {
      const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
      toggleBtn.setAttribute("aria-expanded", String(!isExpanded));
      primaryNav.classList.toggle("is-open", !isExpanded);
    });
  },

  showToast(message) {
    const toastElement = document.getElementById("toast-notification");
    if (!toastElement) {
      return;
    }
    toastElement.textContent = message;
    toastElement.hidden = false;
    window.clearTimeout(toastElement._hideTimer);
    toastElement._hideTimer = window.setTimeout(() => {
      toastElement.hidden = true;
    }, 3500);
  },

  async copyShareLink(title, relativeOrFullPath) {
    const fullUrl = new URL(relativeOrFullPath, window.location.href).toString();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullUrl);
        this.showToast(`Tautan "${title}" berhasil disalin.`);
      } else {
        this.showToast(`Tautan artikel: ${fullUrl}`);
      }
    } catch {
      this.showToast("Tidak dapat menyalin otomatis. Silakan salin URL dari bilah alamat.");
    }
  }
};
