import { LayoutUI } from "./ui/layout_ui.js";

const OFFICE_ADDRESS =
  "Jl. Radio I No.8, RT.3/RW.4, Kramat Pela, Kec. Kby. Baru, Kota Jakarta Selatan, Daerah Khusus Ibukota Jakarta 12130";

function initCopyAddressButton() {
  const copyBtn = document.getElementById("copy-address-btn");
  if (!copyBtn) {
    return;
  }

  copyBtn.addEventListener("click", async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(OFFICE_ADDRESS);
        LayoutUI.showToast("Alamat kantor berhasil disalin ke papan klip.");
      } else {
        LayoutUI.showToast(`Alamat kantor: ${OFFICE_ADDRESS}`);
      }
    } catch {
      LayoutUI.showToast("Tidak dapat menyalin otomatis. Silakan salin teks alamat secara manual.");
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  LayoutUI.initNetworkStatusMonitor();
  LayoutUI.initMobileNavigation();
  initCopyAddressButton();
});
