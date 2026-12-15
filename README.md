# Portal Informasi Resmi Suku Dinas Kesehatan Kota Administrasi Jakarta Selatan

Website profil instansi, publikasi berita kegiatan, pojok edukasi kesehatan, direktori fasilitas pelayanan kesehatan (Puskesmas & RSUD), serta galeri Instagram resmi **Suku Dinas Kesehatan Kota Administrasi Jakarta Selatan** berbasis arsitektur **Static-Dynamic (Jamstack)**.

## Alamat Kantor Resmi
Jl. Radio I No.8, RT.3/RW.4, Kramat Pela, Kec. Kby. Baru, Kota Jakarta Selatan, Daerah Khusus Ibukota Jakarta 12130

## Panduan Publikasi Awal di GitHub Pages
1. Unggah seluruh isi folder ini ke repositori GitHub Anda.
2. Buka menu **Settings -> Pages** pada repositori GitHub.
3. Pada bagian **Build and deployment**, pilih **Source: Deploy from a branch**, lalu pilih branch `main` dan folder `/ (root)`.
4. Simpan pengaturan dan tunggu beberapa menit hingga situs aktif pada URL `https://<username-atau-organisasi>.github.io/<nama-repositori>/`.

## Konfigurasi Pengelola Konten (Sveltia CMS)
1. Buka berkas `admin/config.yml` dan sesuaikan nilai `repo:` dengan nama repositori GitHub Anda serta `base_url:` dengan URL OAuth Proxy Anda.
2. Staf Humas dapat mengakses panel admin melalui jalur `/admin/` untuk mengelola berita kegiatan, edukasi kesehatan, banner kewaspadaan, dan direktori Puskesmas/RSUD.

## Konfigurasi Sinkronisasi Instagram Otomatis
1. Buka menu **Settings -> Secrets and variables -> Actions** pada repositori GitHub.
2. Tambahkan dua *Repository Secrets* berikut:
   - `INSTAGRAM_ACCESS_TOKEN`
   - `INSTAGRAM_BUSINESS_ACCOUNT_ID`
3. Workflow `.github/workflows/sync-instagram.yml` akan berjalan otomatis setiap 6 jam untuk memperbarui `data/instagram_feed.json`.

## Kesiapan Migrasi ke Domain Resmi `jakarta.go.id`
Seluruh tautan internal dan pemanggilan data menggunakan jalur relatif (*relative path*), sehingga proyek ini dapat langsung dipindahkan ke server atau subdomain resmi `jakarta.go.id` tanpa mengubah kode aplikasi.
