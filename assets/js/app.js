import { HomeService } from "./services/home_service.js";
import { HomeUI } from "./ui/home_ui.js";

function initNetworkStatusMonitor() {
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
}

function initMobileNavigation() {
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
}

async function handleShareArticle(title, relativePath) {
  const toastElement = document.getElementById("toast-notification");
  const fullUrl = new URL(relativePath, window.location.href).toString();

  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(fullUrl);
      HomeUI.showToast(toastElement, `Tautan "${title}" berhasil disalin.`);
    } else {
      HomeUI.showToast(toastElement, `Tautan artikel: ${fullUrl}`);
    }
  } catch {
    HomeUI.showToast(toastElement, "Tidak dapat menyalin otomatis. Silakan salin URL dari bilah alamat.");
  }
}

async function loadAnnouncementSection() {
  const container = document.getElementById("announcement-container");
  try {
    const announcement = await HomeService.loadActiveAnnouncement();
    HomeUI.renderAnnouncement(container, announcement);
  } catch {
    if (container) {
      container.innerHTML = "";
    }
  }
}

async function loadNewsSection() {
  const container = document.getElementById("news-container");
  HomeUI.renderNewsSkeleton(container, 3);

  try {
    const articles = await HomeService.loadLatestArticles(3);
    HomeUI.renderNewsList(container, articles, handleShareArticle);
  } catch {
    HomeUI.renderNewsError(container, loadNewsSection);
  }
}

async function loadInstagramSection() {
  const container = document.getElementById("instagram-container");
  HomeUI.renderInstagramSkeleton(container, 4);

  try {
    const feedData = await HomeService.loadInstagramPosts(4);
    HomeUI.renderInstagramFeed(container, feedData);
  } catch {
    HomeUI.renderInstagramFallback(container);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initNetworkStatusMonitor();
  initMobileNavigation();
  loadAnnouncementSection();
  loadNewsSection();
  loadInstagramSection();
});
