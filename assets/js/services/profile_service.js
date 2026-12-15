import { ContentRepository } from "../repositories/content_repository.js";

export const ProfileService = {
  async loadProfile() {
    const payload = await ContentRepository.getProfile();
    if (!payload || typeof payload !== "object") {
      throw new Error("INVALID_PROFILE_PAYLOAD");
    }
    return {
      page_title: payload.page_title || "Profil Suku Dinas Kesehatan Kota Administrasi Jakarta Selatan",
      page_lead: payload.page_lead || "",
      kedudukan: {
        heading: (payload.kedudukan && payload.kedudukan.heading) || "Kedudukan & Peran Strategis",
        paragraphs: Array.isArray(payload.kedudukan && payload.kedudukan.paragraphs)
          ? payload.kedudukan.paragraphs
          : []
      },
      visi: {
        badge: (payload.visi && payload.visi.badge) || "Arah Kebijakan",
        heading: (payload.visi && payload.visi.heading) || "Visi Pelayanan Kesehatan",
        description: (payload.visi && payload.visi.description) || ""
      },
      misi: {
        badge: (payload.misi && payload.misi.badge) || "Komitmen Kerja",
        heading: (payload.misi && payload.misi.heading) || "Misi Utama",
        items: Array.isArray(payload.misi && payload.misi.items)
          ? payload.misi.items
          : []
      },
      struktur: {
        heading: (payload.struktur && payload.struktur.heading) || "Struktur Organisasi & Tugas Pokok Fungsi",
        subtitle: (payload.struktur && payload.struktur.subtitle) || "",
        units: Array.isArray(payload.struktur && payload.struktur.units)
          ? payload.struktur.units
          : []
      },
      maklumat: {
        heading: (payload.maklumat && payload.maklumat.heading) || "Maklumat Pelayanan Publik",
        quote: (payload.maklumat && payload.maklumat.quote) || "",
        cta_label: (payload.maklumat && payload.maklumat.cta_label) || "Sampaikan Masukan atau Pengaduan",
        cta_url: (payload.maklumat && payload.maklumat.cta_url) || "kontak.html"
      }
    };
  }
};
