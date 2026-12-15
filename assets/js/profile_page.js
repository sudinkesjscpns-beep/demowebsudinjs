import { LayoutUI } from "./ui/layout_ui.js";
import { ProfileService } from "./services/profile_service.js";
import { ProfileUI } from "./ui/profile_ui.js";

async function initProfileContent() {
  const headingEl = document.getElementById("page-heading");
  const leadEl = document.getElementById("page-lead");
  const containerEl = document.getElementById("profile-content-container");

  try {
    const profile = await ProfileService.loadProfile();
    ProfileUI.renderProfile(headingEl, leadEl, containerEl, profile);
  } catch {
    // Tetap mempertahankan konten HTML bawaan pada profil.html jika data JSON gagal dimuat
  }
}

document.addEventListener("DOMContentLoaded", () => {
  LayoutUI.initNetworkStatusMonitor();
  LayoutUI.initMobileNavigation();
  initProfileContent();
});
