# PRD — Migrasi & Pengembangan Sistem Ticketing (Vue 3 + Tailwind + Google Apps Script)

**Produk:** Sistem Ticketing & Request — LAZ Al Azhar
**Versi Dokumen:** 1.0
**Tanggal:** 19 Juni 2026
**Status:** Draft untuk Review

---

## 1. Latar Belakang

Aplikasi ticketing saat ini berjalan sebagai **native HTML + Bootstrap + vanilla JS** yang dirender langsung oleh Google Apps Script (`Index.html`, `Display.html`), dengan `Code.gs` sebagai backend dan Google Sheets sebagai database. Arsitektur ini sudah berfungsi (form wizard, admin portal, lobby display, notifikasi email/WA), tapi:

- UI sulit dikembangkan & dirawat karena semua HTML/CSS/JS tergabung dalam template GAS.
- Tidak ada component reusability, state management, atau build tooling modern.
- Komunikasi WhatsApp ke pemohon hanya lewat **1 nomor API gateway tunggal**, tidak peduli kategori/unit tiketnya.
- Belum ada riwayat percakapan/respon admin yang terstruktur — hanya field `catatan` tunggal yang ditimpa tiap update status.

### Tujuan Migrasi & Pengembangan
1. **Migrasi frontend** ke **Vue 3 + Tailwind CSS**, di-build sebagai static SPA yang di-serve oleh GAS (`doGet`), berkomunikasi ke backend via `google.script.run` atau via `doPost`/`doGet` JSON API (lihat §6.2 untuk keputusan arsitektur).
2. **Backend tetap Google Apps Script + Google Sheets**, direfactor jadi REST-like JSON API yang rapi.
3. **Fitur baru #1 — Detail Lengkap / Thread Respon Admin↔User**: histori percakapan/respon per tiket, bukan sekadar 1 field catatan yang ditimpa.
4. **Fitur baru #2 — Multi-Admin WhatsApp per Kategori**: setiap Unit Layanan (kategori) bisa dikonfigurasi nomor WA admin penanggung jawabnya sendiri; saat status berubah, notifikasi ke pemohon tetap dari 1 nomor API, tapi sistem juga bisa mem-forward/notify admin kategori terkait ke WA mereka masing-masing.

---

## 2. Tujuan & Sasaran (Goals)

| # | Goal | Metrik Sukses |
|---|------|----------------|
| G1 | Migrasi UI ke Vue 3 + Tailwind tanpa regresi fitur | Semua fitur existing di README berfungsi identik atau lebih baik |
| G2 | Tambah fitur thread/riwayat respon admin per tiket | Admin & user bisa melihat histori percakapan multi-entry, bukan 1 catatan |
| G3 | Tambah konfigurasi multi-nomor WA admin per kategori | Setiap kategori/unit punya minimal 1 PIC dengan nomor WA terdaftar, menerima notifikasi tiket masuk di kategorinya |
| G4 | Pertahankan zero-cost/serverless ops (GAS + Sheets) | Tidak ada biaya hosting tambahan di luar WA Gateway |
| G5 | Tidak menurunkan performa & keamanan existing | Login hash SHA-256, session token, LockService tetap dipertahankan/ditingkatkan |
| G6 | Tambah fitur rating kepuasan pemohon per tiket | Setiap tiket berstatus final (`Solved`/`Reject`) dapat dinilai pemohon, hasil rating terekap di dashboard admin |

### Non-Goals
- Tidak migrasi database ke luar Google Sheets (tetap Sheets sebagai DB).
- Tidak membangun native mobile app.
- Tidak mengganti provider WA Gateway (tetap pakai REST API seperti Fonnte/Wablas, hanya pola pengirimannya yang diperluas multi-nomor).

---

## 3. User Personas & Roles

| Role | Deskripsi | Akses |
|------|-----------|-------|
| **Pemohon (Publik)** | Karyawan/staff yang mengajukan tiket | Form wizard, lacak status, lihat thread respon |
| **Admin Kategori** | Admin yang bertanggung jawab atas 1 atau lebih kategori/unit tertentu | Kelola tiket di kategori miliknya, balas thread, terima notifikasi WA tiket masuk di kategorinya |
| **Super Admin** | Admin dengan akses penuh ke semua kategori & konfigurasi sistem | Semua hak Admin Kategori + manajemen admin, kategori, konfigurasi global, export data |
| **Lobby Display (Publik/Anonim)** | Layar TV lobby, read-only | Statistik real-time, tanpa login |

> **Catatan penting:** Role `Admin` saat ini generik (semua admin = full access). PRD ini menambahkan **scoping per kategori** sehingga admin bisa dibatasi hanya mengelola kategori tertentu (lihat §5.5).

---

## 4. Lingkup Fitur (Scope)

### 4.1 Fitur Existing yang Dipertahankan (Migrasi 1:1, UI baru)
- Form wizard 5 langkah pengajuan tiket (publik)
- Form dinamis branching per sub-kategori (EAV `Form_Settings`)
- Upload lampiran (maks 3 file, 4MB, JPG/PNG/PDF/DOC/DOCX) ke Google Drive
- Lacak status tiket via ID Tiket
- QR Code tiket
- Dashboard admin (Chart.js: donat, bar YTD, tren MTD)
- Daftar & filter tiket (status, kategori, tanggal, search)
- Modal detail tiket
- Update status & catatan tiket
- Manajemen Unit Layanan & Sub-Kategori
- Manajemen Form Dinamis (field builder, conditional logic)
- Manajemen Admin (CRUD akun, role)
- Konfigurasi aplikasi (nama, headline, email, WA)
- Export Excel/PDF
- Lobby Display Monitor (auto-refresh 15 detik)
- Booking ruangan & kendaraan + deteksi konflik jadwal
- Login admin (SHA-256 hash + session token + auto-logout 20 menit)

### 4.2 Fitur Baru #1 — Detail Lengkap / Proses Respon Admin↔User (Thread)

**Masalah saat ini:** Field `catatan` di `Master_Tickets` bersifat single-value — setiap update menimpa catatan sebelumnya. Riwayat percakapan hilang.

**Solusi:** Sheet baru `Ticket_Responses` (riwayat percakapan/log proses) + UI thread mirip chat/timeline di modal detail tiket.

**Kemampuan:**
- Admin dapat menambahkan **respon baru** ke tiket tanpa menghapus respon sebelumnya (append-only log).
- Setiap respon mencatat: siapa yang merespon (admin/sistem), isi pesan, perubahan status (jika ada), timestamp, lampiran balasan (opsional, misal admin upload dokumen jawaban).
- User (pemohon) saat melacak status tiket dapat melihat **seluruh timeline/histori respon**, bukan hanya catatan terakhir.
- Setiap entri thread baru yang dibuat admin otomatis memicu notifikasi (email/WA) ke pemohon — bukan hanya saat status berubah.
- Admin dapat menandai sebuah respon sebagai **internal note** (catatan internal antar-admin, tidak terlihat oleh pemohon) vs **respon publik** (terlihat oleh pemohon).
- Timeline ditampilkan kronologis (terbaru di atas atau bawah, ada toggle), dengan badge status di setiap entri yang mengubah status.

### 4.3 Fitur Baru #2 — Konfigurasi Multi-Nomor WhatsApp Admin per Kategori

**Masalah saat ini:** Hanya ada 1 nomor WA Gateway API (`wa_gateway_url`, `wa_api_key`) global, dan hanya nomor API yang mengirim pesan ke user. Tidak ada cara mengetahui/mengarahkan admin spesifik per kategori untuk menindaklanjuti tiket mereka.

**Solusi:** Sheet baru `Category_Admins` (relasi N:N antara Admin/User ↔ Kategori ↔ Nomor WA), dengan tetap **1 nomor API gateway** yang dipakai sistem untuk mengirim pesan keluar (ke user maupun ke admin) — karena WA Gateway tidak bisa multi-sender dari sisi user secara native tanpa multi-device. Yang menjadi multi adalah **nomor tujuan (recipient) admin per kategori**, bukan nomor pengirimnya.

**Kemampuan:**
- Super Admin dapat menambahkan satu atau lebih **nomor WA PIC** untuk setiap kategori/unit layanan, dengan kemungkinan satu kategori punya >1 nomor (misal: PIC utama + backup).
- Saat tiket baru masuk di kategori tertentu, notifikasi WA (via 1 nomor API gateway yang sama) dikirim ke **seluruh nomor PIC** kategori tersebut, berisi ringkasan tiket + link langsung ke detail tiket di admin portal.
- Saat ada update/respon baru pada tiket, notifikasi juga dikirim ke PIC kategori terkait (opsional, bisa di-toggle on/off per kategori).
- Admin (akun login) dapat **dikaitkan** ke kategori tertentu (lihat §5.5 scoping), sehingga "Admin Kategori" hanya melihat & mengelola tiket di kategori yang menjadi tanggung jawabnya di dashboard mereka — sementara nomor WA notifikasi bisa berbeda dari akun login (misal PIC lapangan yang tidak punya akses dashboard tapi perlu notifikasi WA).
- Validasi nomor WA: format `08xx`/`628xx`, dinormalisasi otomatis seperti pola existing.
- UI pengaturan: tabel kategori dengan kolom "PIC WhatsApp" yang bisa tambah/hapus banyak nomor per baris (chip/tag input).

### 4.4 Fitur Baru #3 — Rating Kepuasan Pemohon per Tiket

**Tujuan:** Memberi pemohon cara menilai kualitas penanganan tiket oleh admin, dan memberi organisasi data CSAT (Customer Satisfaction Score) per admin/kategori/unit.

**Trigger & Lokasi:**
- Rating diberikan **1x per tiket**, hanya muncul/aktif ketika status tiket sudah final: `Solved` atau `Reject`.
- Tempat pemberian rating: di halaman **Lacak Status Tiket** (publik) — setelah pemohon memasukkan ID Tiket dan statusnya sudah final, widget rating tampil otomatis (jika belum pernah diisi).
- Link langsung ke halaman lacak status + prompt rating juga disertakan di notifikasi email/WA penutupan tiket (saat status diubah jadi `Solved`/`Reject`), agar pemohon tidak perlu mencari-cari.

**Kemampuan:**
- Pemohon memberi **rating bintang 1–5** + kolom **komentar/feedback opsional** (teks bebas, maks ±500 karakter).
- Setelah submit, rating **terkunci** (tidak bisa diubah lagi oleh pemohon) untuk menjaga integritas data — ditampilkan sebagai "Terima kasih atas penilaian Anda" beserta rating yang sudah diberikan jika halaman dibuka ulang.
- Rating tersimpan terhubung ke tiket, kategori/unit, dan admin yang menangani (`diupdate_oleh` / `approved_by`) sehingga bisa direkap per admin maupun per kategori.
- **Dashboard admin** mendapat widget baru: rata-rata rating keseluruhan, rata-rata rating per kategori, rata-rata rating per admin (untuk Super Admin), serta daftar komentar/feedback terbaru dari pemohon.
- Tiket yang tidak pernah dinilai pemohon tetap dianggap valid (rating bersifat opsional, tidak memblokir alur tiket manapun).
- Admin Kategori (lihat §5.5) hanya melihat rekap rating untuk kategori yang menjadi tanggung jawabnya; Super Admin melihat rekap global.

---

## 5. Spesifikasi Fungsional Detail

### 5.1 Arsitektur Frontend (Vue + Tailwind)

```
┌─────────────────────────────────────────────────────────────┐
│  Vue 3 SPA (Composition API + <script setup>)                │
│  - Vite sebagai build tool                                   │
│  - Tailwind CSS (utility-first, design token sesuai branding)│
│  - Pinia untuk state management (auth, ticket store, config) │
│  - Vue Router (hash mode — wajib untuk kompatibilitas GAS)   │
│  - Komponen: WizardForm, AdminDashboard, TicketDetailModal,  │
│    ThreadTimeline, LobbyDisplay, CategoryAdminConfig, dst.   │
└───────────────────────────┬────────────────────────────────┘
                            │ build → dist/ (1 file index.html + bundled JS/CSS inline
                            │ atau di-host sbg HtmlService template)
                            ▼
┌─────────────────────────────────────────────────────────────┐
│  Google Apps Script (Code.gs)                                │
│  - doGet(e): serve index.html (SPA shell) atau Display.html  │
│  - Fungsi backend dipanggil via google.script.run (RPC)      │
│  - ATAU expose sebagai Web App JSON API (doPost) — lihat 6.2 │
└─────────────────────────────────────────────────────────────┘
```

**Catatan build GAS:** Karena GAS HtmlService tidak mendukung multi-file asset serving secara native, hasil build Vite (JS+CSS) di-**inline** ke dalam satu file `Index.html` (pakai `vite-plugin-singlefile`), atau gunakan teknik `HtmlService.createTemplateFromFile` dengan `<?!= include('assets') ?>`. Ini pola umum yang sudah terbukti untuk Vue-in-GAS.

### 5.2 Arsitektur Backend (Apps Script)

Refactor `Code.gs` menjadi modul-modul logis (tetap 1 file `Code.gs` atau dipecah jika project menggunakan clasp + multiple .gs files):

- `Auth.gs` — login, hash, session token, scoping role
- `Tickets.gs` — CRUD tiket, status update, thread response
- `Categories.gs` — CRUD kategori/sub-kategori + relasi Category_Admins
- `Notifications.gs` — email (MailApp) & WhatsApp (UrlFetchApp ke gateway), termasuk multi-recipient per kategori
- `Forms.gs` — dynamic form fields (Form_Settings)
- `Bookings.gs` — ruangan & kendaraan
- `Export.gs` — Excel/PDF export
- `Config.gs` — App_Config get/set

Direkomendasikan menggunakan **clasp** (Command Line Apps Script Projects) agar source code GAS bisa dikelola di repo Git sebagai bagian dari proses migrasi, terpisah dari kode Vue.

**Konvensi wajib dipertahankan dari codebase existing (lihat `AGENTS.md`):**
- Lookup kolom sheet **selalu** lewat `getColumnMap()` (header → index), jangan hardcode posisi kolom — krusial dijaga saat menambah kolom baru untuk fitur Thread, Rating, dan Category_Admins.
- Nilai status tetap string persis: `Open`, `On Proses`, `Pending`, `Solved`, `Reject` — jangan diubah ejaannya saat refactor.
- Normalisasi nomor telepon tetap lewat fungsi `normalizePhone()` ke format `628...` (dipakai juga untuk validasi nomor WA PIC kategori di Fitur #2).
- Blok migrasi skema di dalam `setupDatabase()` **tidak boleh dihapus** meskipun terlihat seperti dead code — fungsi ini menangani evolusi skema antar versi, termasuk penambahan sheet baru (`Ticket_Responses`, `Category_Admins`, `User_Categories`, `Ticket_Ratings`) harus ditambahkan sebagai blok migrasi baru di sini, bukan menggantikan logic lama.
- Komunikasi frontend↔backend GAS tetap via `google.script.run.functionName()` (bukan `fetch`/`XMLHttpRequest`) — ini menegaskan **Opsi A** di §6.1 sebagai pendekatan yang paling konsisten dengan arsitektur existing.

### 5.3 Struktur Database (Perubahan/Penambahan Sheet)

#### Sheet Baru: `Ticket_Responses` (untuk Fitur #1 — Thread)

| Kolom | Tipe | Keterangan |
|---|---|---|
| `response_id` | String | ID unik respon (UUID/timestamp-based) |
| `ticket_id` | String | Relasi ke `Master_Tickets` |
| `responder_type` | String | `admin` / `system` / `requester` (jika nanti ada balasan dari user) |
| `responder_name` | String | Nama admin yang merespon (atau "Sistem") |
| `responder_username` | String | Username admin (untuk audit) |
| `message` | String | Isi pesan/tanggapan |
| `status_change_from` | String | Status sebelum (kosong jika tidak ada perubahan status) |
| `status_change_to` | String | Status sesudah (kosong jika tidak ada perubahan status) |
| `visibility` | String | `public` (terlihat pemohon) / `internal` (catatan internal admin) |
| `attachment_url` | String | URL lampiran balasan admin (opsional) |
| `notified` | Boolean | Apakah notifikasi sudah terkirim untuk entri ini |
| `created_at` | DateTime | Waktu respon dibuat |

> `Master_Tickets.catatan` tetap dipertahankan sebagai **cache catatan terakhir** (untuk kompatibilitas tampilan ringkas di list/dashboard), tapi sumber kebenaran (source of truth) riwayat lengkap ada di `Ticket_Responses`.

#### Sheet Baru: `Category_Admins` (untuk Fitur #2 — Multi WA per Kategori)

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` | String | ID unik baris |
| `category_id` | String | Relasi ke `Categories` |
| `pic_name` | String | Nama PIC/admin penanggung jawab |
| `whatsapp_number` | String | Nomor WA PIC (format `628xxx`) |
| `linked_username` | String | (Opsional) relasi ke `Users.username` jika PIC ini juga punya akun login |
| `notify_on_new_ticket` | Boolean | Kirim WA saat tiket baru masuk di kategori ini |
| `notify_on_response` | Boolean | Kirim WA saat ada respon/update baru |
| `active` | Boolean | Aktif/nonaktif tanpa hapus data |
| `created_at` | DateTime | — |

#### Sheet Baru: `Ticket_Ratings` (untuk Fitur #3 — Rating Kepuasan)

| Kolom | Tipe | Keterangan |
|---|---|---|
| `ticket_id` | String | Relasi ke `Master_Tickets` (1 tiket = maks 1 baris rating) |
| `rating` | Number | Skor 1–5 |
| `feedback_comment` | String | Komentar opsional dari pemohon |
| `kategori` | String | Denormalisasi dari tiket, untuk rekap cepat per kategori |
| `diupdate_oleh` | String | Admin yang menangani tiket saat ditutup, untuk rekap rating per admin |
| `rated_at` | DateTime | Waktu pemohon mengisi rating |

> Validasi backend: `submitRating()` menolak request jika (a) `ticket_id` tidak ditemukan, (b) status tiket belum final (`Solved`/`Reject`), atau (c) sudah ada baris rating untuk `ticket_id` tersebut (cegah submit ganda).

#### Perubahan Sheet `Users`

Tambah kolom:

| Kolom | Keterangan |
|---|---|
| `role` | Diperluas: `SuperAdmin` / `AdminKategori` |
| `assigned_categories` | Daftar `category_id` yang menjadi scope admin ini (comma-separated atau relasi via sheet pivot baru `User_Categories` jika butuh normalisasi lebih rapi) |

> Rekomendasi: gunakan sheet pivot `User_Categories` (kolom: `username`, `category_id`) agar lebih scalable daripada comma-separated string, konsisten dengan pola EAV yang sudah dipakai di `Ticket_Details`.

### 5.4 Alur Notifikasi WhatsApp Baru

```
Tiket baru masuk (kategori = "IT Support")
        │
        ▼
Notifications.gs → sendWhatsAppNotification()
        │
        ├─→ Kirim ke pemohon (existing, via 1 nomor API gateway)
        │
        └─→ Lookup Category_Admins WHERE category_id = "IT Support" AND notify_on_new_ticket = true
                │
                ▼
            Loop setiap PIC → kirim WA (via nomor API gateway yang sama, recipient = nomor PIC)
            Pesan berisi: ID Tiket, nama pemohon, deskripsi singkat, link ke detail tiket admin portal
```

Hal yang sama berlaku saat admin menambahkan entri baru di `Ticket_Responses` dengan `visibility = public` → notifikasi ke pemohon (existing) **dan** opsional ke PIC kategori lain jika `notify_on_response = true` (berguna untuk eskalasi/handover).

Khusus saat status diubah menjadi `Solved` atau `Reject`, notifikasi email/WA penutupan tiket ke pemohon menyertakan **link langsung ke halaman lacak status** dengan ajakan mengisi rating (lihat §4.4).

### 5.5 Role & Scoping Akses Admin per Kategori

- **Super Admin**: melihat semua tiket semua kategori, akses penuh ke menu Konfigurasi, Manajemen Admin, Unit, Kategori, Form Dinamis, Export.
- **Admin Kategori**: setelah login, dashboard & daftar tiket otomatis ter-filter hanya menampilkan kategori yang ter-assign ke akunnya (via `User_Categories`). Tidak bisa melihat/mengubah tiket kategori lain. Tidak bisa akses menu Manajemen Admin atau Konfigurasi global.
- Validasi scoping dilakukan **di backend** (bukan hanya UI) — setiap RPC/API call ke `Tickets.gs` memvalidasi `category_id` tiket terhadap `assigned_categories` milik session token yang aktif, untuk mencegah akses tidak sah via manipulasi request langsung.

### 5.6 UI/UX Baru yang Perlu Didesain (Tailwind)

| Komponen | Deskripsi |
|---|---|
| `ThreadTimeline.vue` | Tampilan vertical timeline/chat bubble untuk riwayat respon, dengan badge status & toggle internal/public |
| `ResponseComposer.vue` | Form input respon baru: textarea, dropdown status (opsional ubah status), toggle visibility, upload lampiran balasan |
| `CategoryAdminConfig.vue` | Tabel kategori dengan tag-input multi-nomor WA per baris + toggle notify settings |
| `AdminCategoryBadge.vue` | Badge di navbar admin menunjukkan kategori yang sedang aktif/ter-assign ke admin login |
| Halaman lacak status (publik) | Diperbarui menampilkan timeline respon publik (bukan 1 baris catatan saja) |
| `RatingWidget.vue` | Komponen bintang 1–5 interaktif + textarea komentar, tampil di halaman lacak status saat tiket berstatus final dan belum dinilai; berubah jadi tampilan read-only "Terima kasih" setelah submit |
| `RatingSummaryCard.vue` | Widget dashboard admin: rata-rata rating (global/per kategori/per admin) + daftar feedback terbaru |

---

## 6. Pertanyaan Terbuka / Keputusan yang Perlu Dikonfirmasi

### 6.1 Strategi Build & Hosting Vue di GAS
- **Opsi A (Direkomendasikan):** Build Vue dengan Vite + `vite-plugin-singlefile`, hasil 1 file HTML lengkap (CSS+JS inline) di-deploy sebagai `Index.html` di GAS. Tetap pakai `google.script.run` untuk komunikasi RPC (paling minim perubahan dari arsitektur sekarang).
- **Opsi B:** GAS hanya jadi backend JSON API murni (`doPost`/`doGet` dengan `ContentService`), Vue di-deploy terpisah (Cloudflare Pages/Netlify/Vercel) dan fetch ke GAS Web App URL via CORS. Lebih fleksibel untuk development (hot reload, dsb) tapi menambah kompleksitas CORS & 2 tempat deployment.

> Mohon konfirmasi: pakai **Opsi A** (tetap 1 deployment GAS, sesuai semangat "serverless simple") atau **Opsi B**?

###
