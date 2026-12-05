import { SheetSchema, ColorThemeConfig } from '../types';
import { generateGasDatabaseSetupCode } from './gasCodeGenerator';

interface PromptCompilationInput {
  appName: string;
  description: string;
  category: string;
  backend: string;
  detailLevel: string;
  selectedFeatures: string[];
  databaseSchema: SheetSchema[];
  timezone?: string;
  cssFramework?: string;
  colorTheme?: ColorThemeConfig;
}

export interface ResolvedPalette {
  sidebarColor: string;
  sidebarText: string;
  mainPageColor: string;
  cardColor: string;
  accentColor: string;
  isCustom: boolean;
  notes: string;
}

export function resolveHarmoniousColors(description: string, customTheme?: ColorThemeConfig): ResolvedPalette {
  const desc = (description || '').toLowerCase();
  
  // If explicitly provided via customTheme
  if (customTheme && (customTheme.sidebarColor || customTheme.mainPageColor || customTheme.cardColor)) {
    return {
      sidebarColor: customTheme.sidebarColor || 'Midnight Slate Navy (#0f172a)',
      sidebarText: '#f8fafc',
      mainPageColor: customTheme.mainPageColor || 'Soft Slate Canvas (#f8fafc)',
      cardColor: customTheme.cardColor || 'Putih Bersih (#ffffff)',
      accentColor: customTheme.accentColor || 'Royal Blue (#2563eb)',
      isCustom: true,
      notes: customTheme.customNotes || 'Disesuaikan dengan permintaan tema warna kustom pengguna.'
    };
  }

  // 1. Hijau / Green / Emerald / Madrasah
  if (desc.includes('hijau') || desc.includes('emerald') || desc.includes('green') || desc.includes('madrasah')) {
    return {
      sidebarColor: 'Hijau Tua Zamrud / Deep Emerald (#064e3b atau #065f46)',
      sidebarText: 'Teks Putih Bersih / Mint Cerah (#ecfdf5)',
      mainPageColor: 'Abu-abu Lembut Sejuk / Soft Mint Slate (#f0fdf4 atau #f8fafc)',
      cardColor: 'Putih Bersih (#ffffff) dengan hairline border halus (#e2e8f0)',
      accentColor: 'Hijau Zamrud Cerah (#10b981) & Emas Elegan (#f59e0b)',
      isCustom: true,
      notes: 'Harmoni warna bernuansa hijau elegan: Sidebar hijau tua tegas, halaman utama sejuk terang, dan card putih bersih.'
    };
  }

  // 2. Maroon / Merah
  if (desc.includes('maroon') || desc.includes('merah') || desc.includes('crimson')) {
    return {
      sidebarColor: 'Deep Maroon / Merah Gelap Elegan (#881337 atau #4c0519)',
      sidebarText: 'Teks Putih Bersih (#fff1f2)',
      mainPageColor: 'Abu-abu Terang Hangat / Soft Rose Canvas (#fff1f2 atau #f8fafc)',
      cardColor: 'Putih Bersih (#ffffff) dengan hairline border halus (#e2e8f0)',
      accentColor: 'Merah Terang Dinamis (#e11d48) & Emas (#f59e0b)',
      isCustom: true,
      notes: 'Harmoni warna maroon & merah: Sidebar maroon gelap tegas, halaman utama lembut, dan card putih bersih.'
    };
  }

  // 3. Cokelat / Bakery / Kopi
  if (desc.includes('bakery') || desc.includes('roti') || desc.includes('cokelat') || desc.includes('kue') || desc.includes('coffee')) {
    return {
      sidebarColor: 'Cokelat Espresso Tua / Dark Warm Earth (#3e2723 atau #271c19)',
      sidebarText: 'Teks Krem Terang / Ivory (#fff8e1)',
      mainPageColor: 'Krem Lembut Hangat / Soft Warm Cream (#faf8f5 atau #fefefe)',
      cardColor: 'Putih Bersih (#ffffff) dengan hairline border keemasan lembut (#f3e8d2)',
      accentColor: 'Caramel Amber (#d97706) & Warm Cinnamon (#b45309)',
      isCustom: true,
      notes: 'Harmoni warna bakery & kuliner: Sidebar cokelat espresso tua, halaman utama krem lembut, dan card putih bersih elegan.'
    };
  }

  // 4. Hitam / Slate / Monokrom
  if (desc.includes('hitam') || desc.includes('black') || desc.includes('dark mode')) {
    return {
      sidebarColor: 'Hitam Arang Premium / Deep Charcoal Onyx (#09090b atau #18181b)',
      sidebarText: 'Teks Putih Bersih (#fafafa)',
      mainPageColor: 'Abu-abu Terang Modern / Cool Slate (#f1f5f9 atau #f8fafc)',
      cardColor: 'Putih Bersih (#ffffff) dengan hairline border (#e2e8f0)',
      accentColor: 'Biru Royal (#2563eb) & Aksen Ungu (#7c3aed)',
      isCustom: true,
      notes: 'Harmoni monokrom modern: Sidebar hitam pekat elegan, halaman utama abu-abu sejuk, dan card putih bersih.'
    };
  }

  // 5. Default Pro: Dark Navy Midnight Blue Sidebar + Soft Slate Main Page + Pure White Cards
  return {
    sidebarColor: 'Biru Gelap Elegan / Midnight Slate Navy (#0f172a atau #0d47a1)',
    sidebarText: 'Teks Putih Bersih (#f8fafc)',
    mainPageColor: 'Abu-abu Terang Bersih / Soft Slate Canvas (#f8fafc atau #f1f5f9)',
    cardColor: 'Putih Bersih Murni (#ffffff) dengan hairline border tipis (#e2e8f0)',
    accentColor: 'Biru Royal Google (#1a73e8) & Ungu Indigo (#6366f1)',
    isCustom: false,
    notes: 'Harmoni kontras serasi profesional: Sidebar gelap tegas, halaman utama cerah bersih, dan card putih bersudut membulat dengan bayangan halus.'
  };
}

export function synthesizeMasterPrompt(input: PromptCompilationInput): string {
  const appName = input.appName?.trim() || 'Portal Web Resmi & Sistem Informasi Terpadu';
  const description = input.description?.trim();
  const category = input.category || 'Sekolah/Madrasah';
  const backend = input.backend || 'Google Apps Script dan Google Sheets + Google Drive';
  const detailLevel = input.detailLevel || 'Lengkap/Profesional';
  const features = input.selectedFeatures || [];
  const schemas = input.databaseSchema;
  const timezone = input.timezone || 'Asia/Jakarta';
  const cssFramework = input.cssFramework || 'Bootstrap 5 CDN';

  // Resolve palette
  const palette = resolveHarmoniousColors(description || '', input.colorTheme);

  // Construct Feature Bullet points
  const featureListStr = features.length > 0 
    ? features.map(f => `- ${f}`).join('\n')
    : `- Dual-Portal System: Portal Publik Pengunjung & Backend Admin Control Panel\n- Pop-up Modal Pengumuman Darurat Otomatis\n- Manajemen Artikel Berita & Agenda Kalender Terpadu\n- Pendaftaran Online / PPDB dengan Unggah Berkas ke Drive\n- Real-time KPI Metric Cards & Audit Log Aktivitas`;

  // Construct Schema Table markdown
  const schemaSummaryTable = schemas.map((s, idx) => {
    return `| ${idx + 1} | **${s.name}** | ${s.description} | \`${s.primaryKey}\` | ${s.relations} |`;
  }).join('\n');

  // Construct Detailed Header sections
  const detailedHeaderSections = schemas.map((s, sIdx) => {
    const colRows = s.headers.map(h => {
      const reqStr = h.required ? '**WAJIB**' : 'Opsional';
      const pkFkStr = h.isPrimaryKey ? '`PK` (Primary Key)' : (h.isForeignKey ? `\`FK\` (${h.foreignSheet || 'Relasi'})` : '-');
      return `| \`${h.name}\` | \`${h.type}\` | ${reqStr} | ${pkFkStr} | \`${h.sampleValue}\` | ${h.description} (${h.validationRule || 'Standar'}) |`;
    }).join('\n');

    return `#### ${sIdx + 1}. Lembar Kerja: \`${s.name}\`
* **Fungsi & Peran**: ${s.description}  
* **Kunci Utama (Primary Key)**: \`${s.primaryKey}\`  
* **Relasi Antar Sheet**: ${s.relations}  
* **Catatan Teknis**: ${s.notes}

| Nama Kolom Header | Tipe Data | Status | Kunci | Contoh Format Data | Deskripsi Fungsi & Aturan Validasi |
| :--- | :--- | :---: | :---: | :--- | :--- |
${colRows}
`;
  }).join('\n\n');

  const gasCode = generateGasDatabaseSetupCode(appName, schemas);

  const getBusinessFieldDesc = (cat: string, d: string): string => {
    const descLower = d.toLowerCase();
    if (descLower.includes('bakery') || descLower.includes('roti') || descLower.includes('kue')) return 'bisnis bakery';
    if (cat.includes('Sekolah') || cat.includes('Pendidikan')) return 'lembaga pendidikan dan sekolah';
    if (cat.includes('Keuangan')) return 'pengelolaan keuangan dan kas';
    if (cat.includes('Absensi')) return 'manajemen presensi dan kehadiran';
    if (cat.includes('Persuratan')) return 'tata kelola persuratan dinas';
    if (cat.includes('Inventaris')) return 'manajemen sarana prasarana dan inventaris';
    if (cat.includes('Perpustakaan')) return 'perpustakaan digital';
    if (cat.includes('Koperasi')) return 'koperasi simpan pinjam dan usaha';
    if (cat.includes('Penjualan') || cat.includes('Kasir')) return 'bisnis retail dan kasir penjualan';
    if (cat.includes('Desa') || cat.includes('RT')) return 'pelayanan warga dan lingkungan';
    return `${cat.toLowerCase()}`;
  };

  const businessField = getBusinessFieldDesc(category, description || '');

  return `## 1. PERAN AI

Anda adalah Senior Full-Stack Developer, UI/UX Designer, Database Architect, dan Software Engineer profesional. Tugas Anda adalah membangun aplikasi **${appName}** yang modern, lengkap, responsif, mudah digunakan, dan siap dikembangkan menjadi aplikasi operasional ${businessField} sungguhan.

Jangan hanya membuat desain atau prototype. Buat aplikasi dengan fitur yang benar-benar berfungsi, navigasi terhubung, proses pemesanan berjalan, data tersimpan, serta laporan dan struk dapat dicetak atau diunduh.

Bantu saya buatkan aplikasi GAS dengan detail sebagai berikut:

---

## BAGIAN I: IDENTITAS, ARSITEKTUR GANDA, & ATURAN UMUM

### 1. Identitas Sistem & Skema Warna Berkontras Serasi
- **Nama Aplikasi**: ${appName}
- **Kategori Bidang**: ${category}
- **Tingkat Kelengkapan Spesifikasi**: ${detailLevel}
- **Tujuan Pembangunan**: Mewujudkan sistem web modern dan andal yang mengintegrasikan portal publik dan panel kontrol manajemen berdasarkan instruksi kebutuhan:
  > "${description}"
- **SKEMA WARNA BERKONTRAS SERASI (WAJIB DITERAPKAN)**:
  Aplikasi harus memiliki perbedaan visual yang tegas antara warna sidebar, halaman utama menu, dan warna card konten agar tampilan berkelas, nyaman di mata, dan tidak membosankan:
  * **Warna Sidebar**: \`${palette.sidebarColor}\` dengan teks kontras terang \`${palette.sidebarText}\`.
  * **Warna Halaman Utama (Main Canvas Menu)**: \`${palette.mainPageColor}\` (BERBEDA kontras dengan sidebar agar area kerja terasa luas, sejuk, dan tidak gelap).
  * **Warna Card Konten**: \`${palette.cardColor}\` (kontras elegan di atas halaman utama, dilengkapi sudut membulat \`rounded-xl\` dan bayangan halus \`shadow-sm\`).
  * **Warna Aksen & Tombol Aksi**: \`${palette.accentColor}\`.
  * **Catatan Harmoni Palet**: ${palette.notes} Seluruh elemen interaktif, badge status, dan hover effect wajib mengikat harmoni palet warna ini.

### 2. Arsitektur Ganda (Dual-Portal System)
Aplikasi WAJIB mengimplementasikan 2 antarmuka dalam 1 Web App Google Apps Script:
- **PORTAL PUBLIK (Front-Facing Public Portal)**: Dapat diakses oleh umum (pengunjung, siswa, orang tua, masyarakat) tanpa memerlukan login.
- **PANEL KONTROL ADMIN (Backend Control Panel)**: Terproteksi sistem autentikasi untuk Pimpinan, Administrator, Dewan Guru, dan Operator.
- **Router Cerdas**: Membaca parameter URL (\`?page=admin\` untuk membuka Panel Admin, dan tanpa parameter untuk memuat Portal Publik).

### 3. Tata Letak Berorientasi Mobile-First & Navigasi Responsif
Antarmuka wajib adaptif sempurna pada berbagai resolusi layar:
- Desktop/Laptop ($\ge$ 1024px): Sidebar penuh, grid multi-kolom, header kontak atas.
- Tablet (768px - 1023px): Sidebar collapsible, navigasi ringkas, kartu KPI 2 kolom.
- Smartphone (< 768px): Header ringkas dengan burger menu drawer, kartu vertikal, tombol sentuh minimal 44px, tabel horizontal scroll aman.

### 4. Standarisasi Waktu (WIB), Format Tanggal Indonesia, & Format Mata Uang Rupiah (Rp)
- Seluruh timestamp pencatatan, waktu transaksi, dan agenda kalender wajib menggunakan zona waktu **\`${timezone}\` (WIB)**.
- Format penanggalan menggunakan standar Indonesia: \`DD MMMM YYYY\` (contoh: 21 April 2026).
- Format nominal uang menggunakan standar Rupiah: \`Rp XX.XXX.XXX\` dengan pemisah ribuan titik.

---

## BAGIAN II: SPESIFIKASI PORTAL PUBLIK LENGKAP (FRONTEND PENGUNJUNG)

### 5. Top Bar Header Kontak, Legalitas NPSN, & Media Sosial Resmi
Di bagian paling atas halaman publik, tampilkan bar horizontal ramping dengan konten:
- Kontak Telepon: (021) 7892345 (ikon telepon).
- Email Resmi: info@lembaga.sch.id (ikon surat).
- Badge Status Akreditasi: Badge warna merah/emas menyala \`Akreditasi: A (Unggul)\`.
- Identitas Legal: \`NPSN: 20108942\` atau Nomor SK Resmi.
- Tautan Media Sosial: Ikon link Instagram, YouTube, dan WhatsApp Center.

### 6. Main Header & Navigasi Dropdown Bertingkat dengan Logo Lembaga
- **Logo Resmi & Nama**: Menampilkan logo institusi, nama \`${appName}\`, dan motto visi-misi resmi di bawah nama.
- **Menu Navigasi Dropdown**:
  1. \`BERANDA\` (Active State)
  2. \`PROFIL\` (Dropdown: Sejarah Lembaga, Visi & Misi, Sambutan Pimpinan, Struktur Organisasi)
  3. \`AKADEMIK\` (Dropdown: Kurikulum, Dewan Guru & Tendik, Kalender Pendidikan, Ekstrakurikuler)
  4. \`GALERI\` (Dropdown: Foto Kegiatan, Video Liputan Dokumentasi)
  5. \`PENGUMUMAN\` (Halaman arsip pengumuman dinas)
  6. \`INFORMASI\` (Dropdown: Prestasi Juara, Pusat Unduhan / Download Berkas, Kontak)
- **Tombol Aksi CTA Menonjol**: Tombol kapsul berwarna cerah bertuliskan \`PPDB 2026\` atau \`Layanan Online\`.

### 7. Fitur Pencarian Cepat Publik (Live Instant Filter)
Menyediakan tombol ikon pencarian (\`Search\`) di header yang membuka input pencarian instan untuk mencari judul artikel, agenda, atau berkas unduhan secara langsung (*live filter* tanpa reload halaman).

### 8. Tombol Akses Khusus "Admin Panel" & Otentikasi
Di pojok kanan header publik, sediakan tombol \`Admin Panel\` (ikon kotak/kunci) yang mengarahkan pengguna ke halaman login otentikasi administrator.

### 9. Pop-up Modal Pengumuman Darurat Otomatis (Emergency Alert Dialog)
Saat pengunjung pertama kali membuka beranda portal publik, sistem secara otomatis memeriksa sheet \`PENGUMUMAN_RESMI\`:
- Jika ada pengumuman aktif berstatus \`tampilkan_popup_otomatis = YA\`, munculkan modal dialog pop-up di tengah layar dengan backdrop blur.
- Komponen Pop-up: Ikon lonceng pemberitahuan, badge \`PEMBERITAHUAN PENTING\`, judul surat edaran, ringkasan pengumuman, tombol \`Tutup\`, dan tombol aksi utama (contoh: \`Lihat Jadwal Ujian →\`).
- Fitur \`Dismiss\`: Saat tombol tutup diklik, pop-up menghilang dan tidak mengganggu penjelajahan halaman.

### 10. Hero Slider Banner & Headline Sambutan Prestasi
- Banner utama berukuran besar dengan gambar latar belakang Google Drive bergradien warna modern.
- Menampilkan judul headline prestisius (contoh: *"Prestasi Gemilang Tingkat Nasional & Internasional"*).
- Tombol aksi ganda: Tombol utama \`Jelajahi Profil\` dan tombol sekunder \`Daftar Sekarang\`.

### 11. Section Berita, Warta, & Rubrik Terkini dengan Filter Kategori
- Menampilkan 3-6 kartu artikel warta terbaru yang diambil dari sheet \`ARTIKEL_BERITA\` berstatus \`Diterbitkan\`.
- Setiap kartu memiliki foto sampul, badge kategori rubrik, tanggal tayang, judul berita, ringkasan 2 kalimat, dan tombol \`Baca Selengkapnya\`.
- Filter kategori berita cepat (Semua, Prestasi, Akademik, Kesiswaan).

### 12. Section Agenda & Kalender Kegiatan Interaktif
- Menampilkan jadwal agenda mendatang yang diambil dari sheet \`AGENDA_KEGIATAN\`.
- Desain kartu tanggal dengan blok hari, bulan, jam pelaksanaan, nama acara, dan lokasi ruangan.

### 13. Section Dewan Guru, Tenaga Kependidikan, & Profil Pegawai
- Carousel/Grid kartu profil dewan guru dan staf pengajar dari sheet \`GURU_TENDIK\`.
- Menampilkan foto formal, nama lengkap beserta gelar akademik, jabatan, dan mata pelajaran yang diampu.

### 14. Section Pendaftaran Online / PPDB dengan Formulir Terintegrasi
- Formulir pendaftaran online langsung yang mencatat data siswa baru, pemilihan jurusan/kelas, kontak orang tua, dan unggah berkas syarat (ijazah/akta).
- Menyimpan pendaftaran ke sheet \`PENDAFTAR_PPDB\` dan memberikan kode registrasi unik instan.

### 15. Section Galeri Dokumentasi & Video Kegiatan
- Album grid dokumentasi kegiatan sekolah/kantor dengan lightbox zoom foto.
- Pemutar video YouTube responsif untuk liputan acara resmi.

### 16. Section Pusat Unduhan Berkas & Dokumen Resmi Publik
- Menampilkan daftar dokumen yang dapat diunduh (Kalender Pendidikan, Formulir Pendaftaran, Brosur) dari sheet \`PUSAT_UNDUHAN\`.

### 17. Section Formulir Kontak, Pengaduan, & Pesan Masuk Warga
- Kolom input nama, email, nomor WhatsApp, subjek pengaduan, dan pesan yang otomatis tersimpan ke sheet \`PESAN_MASUK\`.

### 18. Footer Portal Publik Terpadu dengan Peta Lokasi & Hak Cipta
- Kolom identitas lembaga, jam operasional, widget Google Maps iframe/lokasi, dan copyright resmi \`© 2026 ${appName}\`.

---

## BAGIAN III: SPESIFIKASI PANEL KONTROL ADMIN (BACKEND CONTROL PANEL)

### 19. Sidebar Navigasi Vertikal dengan Real-Time Counter Badge & Kontras Warna Khusus
Sidebar sisi kiri dengan latar belakang \`${palette.sidebarColor}\` dan teks \`${palette.sidebarText}\`:
- Warna sidebar ini BERBEDA tegas dari latar halaman utama (\`${palette.mainPageColor}\`) dan kartu konten (\`${palette.cardColor}\`), memberikan batasan visual yang rapi dan profesional.
- Menampilkan judul \`NAVIGASI PANEL\`.
- Daftar menu navigasi lengkap dengan ikon modern dan **Badge Angka Real-Time**:
  1. \`Ringkasan & Statistik\` (Menu aktif dengan indikator warna cerah)
  2. \`Manajemen Artikel\` (Badge counter artikel menunggu moderasi, misal: [1])
  3. \`Agenda Kegiatan\` (Daftar event terjadwal)
  4. \`Dewan Guru & Tendik\` (Direktori kepegawaian)
  5. \`Pendaftaran PPDB\` (Badge pendaftar baru yang belum diverifikasi, misal: [3])
  6. \`Galeri & Album Foto\` (Koleksi dokumentasi)
  7. \`Video Kegiatan\` (Tautan video YouTube)
  8. \`Prestasi Juara\` (Rekap medali & piagam siswa)
  9. \`Pengumuman Resmi\` (Badge pengumuman aktif, misal: [2])
  10. \`Pusat Download\` (Manajemen file unduhan)
  11. \`Pesan Masuk\` (Badge merah pesan warga belum dibalas, misal: [1])
  12. \`Media Library\` (Integrasi Google Drive terpadu)
  13. \`Manajemen Pengguna\` (Pengaturan akun & hak akses)
  14. \`Pengaturan Website\` (Pengaturan identitas lembaga)
  15. \`Audit Log Aktivitas\` (Pencatatan riwayat jejak sistem)

### 20. Welcome Banner Pimpinan Lembaga & Sambutan Personalisasi
Banner di bagian atas dashboard bergradien serasi:
- Badge kecil: \`SELAMAT DATANG KEMBALI\`.
- Nama pimpinan dengan gelar lengkap (contoh: *"Dr. H. Muhammad Arifin, M.Pd."*).
- Deskripsi sistem terpadu: *"Sistem Informasi & Manajemen Konten Website Resmi siap digunakan. Pantau aktivitas publikasi berita, pengumuman, dan data transaksi dalam satu kendali terpadu."*

### 21. Kartu Metrik KPI Utama Terhubung Langsung ke Google Sheets
Menampilkan 4 kartu ringkasan metrik statistik dengan warna dasar \`${palette.cardColor}\`:
1. **ARTIKEL BERITA**: Angka total artikel besar, label status *"X Diterbitkan"*, dan ikon dokumen.
2. **PENDAFTAR PPDB / TRANSAKSI**: Angka total baru, label *"Menunggu Verifikasi"*, ikon toga/keuangan.
3. **GURU & STAF / PEGAWAI**: Angka total personil terdaftar, label *"Personil Aktif"*, ikon pengguna.
4. **AGENDA KEGIATAN**: Angka total event terjadwal bulan ini, label *"Event Terjadwal"*, ikon kalender.

### 22. Alert Banner Moderasi & Notifikasi Permohonan Menunggu Persetujuan
Banner notifikasi dengan latar belakang kuning terang border oranye:
- Ikon dokumen peringatan.
- Pesan: *"Ada permohonan data/artikel menunggu persetujuan Anda!"*
- Tombol aksi: \`Buka Moderasi\` yang langsung memfilter tabel status 'Menunggu Persetujuan'.

### 23. Quick Action Bar (Tombol Entri Cepat Terpadu)
Sediakan bar tombol aksi instan untuk mempercepat entri data:
- \`+ Tambah Artikel Baru\` (Membuka modal formulir posting artikel).
- \`+ Tambah Agenda\` (Membuka modal formulir kalender kegiatan).
- \`+ Tambah Prestasi\` (Membuka formulir pencatatan juara).
- \`+ Upload Dokumen\` (Membuka modal unggah berkas ke Drive).

### 24. Tabel Manajemen CRUD Data Lengkap (Search, Filter, Sort, Pagination)
Setiap menu manajemen memiliki tabel data berfitur enterprise:
- **Pencarian Instan**: Input pencarian yang memfilter baris seketika tanpa refresh.
- **Filter Multi-Kategori**: Dropdown filter status (contoh: Semua Status, Diterbitkan, Draf, Diarsipkan).
- **Pagination**: Navigasi halaman data (10, 25, 50 data per halaman).
- **Kolom Aksi**: Tombol Edit (ikon pensil), Tombol Hapus (ikon tempat sampah), Tombol Pratinjau (ikon mata).

### 25. Modal Dialog Formulir Tambah dan Edit dengan Validasi Ketat
- Formulir input tersaji dalam modal dialog yang bersih dan teratur.
- Validasi data interaktif pada setiap kolom input sebelum dikirim ke Apps Script.
- Indikator spinner pemrosesan pada tombol \`Simpan\` untuk mencegah klik ganda (*double submission*).

### 26. Modal Konfirmasi Aman Penghapusan Data (Anti Salah Hapus)
Setiap aksi penghapusan data WAJIB menampilkan dialog konfirmasi peringatan (*"Apakah Anda yakin ingin menghapus data ini secara permanen?"*) dengan tombol konfirmasi merah dan tombol batal.

### 27. Media Library Terintegrasi Google Drive Otomatis
Panel untuk mengunggah gambar/foto dan dokumen langsung ke folder Google Drive:
- Otomatis mengubah gambar menjadi link pratinjau publik Google Drive yang valid (\`https://drive.google.com/uc?id=...\`).
- Menyalin tautan gambar ke clipboard dengan 1 klik untuk ditempelkan ke formulir artikel.

### 28. Pusat Unduhan & Pemantauan Counter Pengunduh
Menu kelola berkas untuk menambah file unduhan, memilih kategori berkas, memantau ukuran file, dan melihat total hitungan pengunduh dari pengunjung portal publik.

### 29. Feed Log Aktivitas Sistem Terkini (Real-Time Audit Trail Widget)
Di sisi kanan dashboard, tampilkan daftar feed riwayat aktivitas terbaru:
- Avatar pengguna dan username.
- Waktu kejadian (contoh: \`08.52 WIB\`).
- Keterangan aksi (contoh: *"Login Berhasil - Pengguna Admin masuk ke sistem"* atau *"Menambahkan entri baru"*).
- Tombol tautan \`Lihat Semua\` yang membuka lembar audit log komprehensif.

### 30. Fitur Cetak Struk Bukti Transaksi / Kuitansi / Piagam
- Templat struk/kuitansi digital berformat kertas termal 80mm atau struk formal setengah kuarto.
- Tombol cetak langsung memicu dialog printer browser \`window.print()\` dengan CSS \`@media print\` khusus sehingga sidebar dan navigasi tersembunyi.

### 31. Fitur Cetak Rekap Laporan Periodik (Format Ramah Kertas A4 & PDF)
- Menyediakan rekap data bulanan dengan Kop Surat Resmi Lembaga, tabel rapi bergaris, dan kotak tanda tangan pejabat di kanan bawah.
- Siap cetak ke kertas A4 atau disimpan sebagai file PDF.

### 32. Fitur Ekspor Data Tabel Langsung ke Format Excel (.xlsx) dan CSV
- Kemampuan mengekspor dataset tabel saat ini ke format file spreadsheet Excel secara instan di peramban klien.
- Penamaan file otomatis menyertakan tanggal unduh dinamis.

---

## BAGIAN IV: SISTEM KEAMANAN, AUTENTIKASI, & RBAC

### 33. Autentikasi Pengguna & Manajemen Sesi sessionStorage
- Login menggunakan username dan kata sandi yang diverifikasi pada sheet \`USERS\`.
- Sesi disimpan secara aman di \`sessionStorage\` peramban dengan token sesi acak.
- Sesi kedaluwarsa otomatis setelah periode inaktif tertentu atau saat tombol \`Logout\` ditekan.

### 34. Enkripsi Hash Kata Sandi (SHA-256) Tanpa Plaintext
Kata sandi pengguna DILARANG KERAS disimpan dalam bentuk teks biasa (plaintext). Backend Apps Script wajib menggunakan mekanisme enkripsi hash (SHA-256) saat pembuatan akun maupun verifikasi login.

### 35. Role-Based Access Control (RBAC) 3 Tingkat (Super Admin, Pimpinan, Operator)
1. **Super Admin**: Akses mutlak ke seluruh fitur, manajemen akun pengguna, pengaturan website, audit log, dan eksekusi setup database.
2. **Pimpinan / Kepala Lembaga**: Akses pemantauan dashboard eksekutif, persetujuan/moderasi publikasi artikel, dan evaluasi laporan.
3. **Operator / Dewan Guru**: Akses entri data pembelajaran, penyusunan draf berita, entri pendaftar PPDB, dan input agenda kegiatan.

### 36. Sanitasi Formula Injection Spreadsheet (=, +, -, @)
Backend wajib memvalidasi dan membersihkan input teks yang diawali dengan karakter formula (\`=\`, \`+\`, \`-\`, \`@\`) guna mencegah eksekusi formula yang tidak diinginkan di Google Spreadsheet.

### 37. Proteksi Lembar AUDIT_LOG (Insert-Only Anti Manipulasi)
Lembar \`AUDIT_LOG\` diatur dengan hak akses tulis hanya untuk penambahan baris baru (\`appendRow\`). Pengguna biasa tidak diizinkan mengubah (*update*) atau menghapus (*delete*) baris riwayat yang telah tercatat.

### 38. Penanganan Concurrency LockService pada Operasi Penulisan
Untuk operasi penulisan data transaksi mutasi dan nomor agenda, backend wajib menggunakan script lock:
\`\`\`javascript
var lock = LockService.getScriptLock();
try {
  lock.waitLock(10000); // Tunggu antrean maksimal 10 detik
  // Eksekusi penulisan Google Sheets secara aman
} finally {
  lock.releaseLock();
}
\`\`\`

---

## BAGIAN V: RANCANGAN DATABASE GOOGLE SHEETS & RELASI RELASIONAL

### 39. Ringkasan Seluruh Sheet Database Terpadu & Peran Entitas
Struktur tabel database Google Spreadsheet berikut WAJIB diimplementasikan secara persis:

| No | Nama Sheet | Fungsi & Peran Kelembagaan | Primary Key | Relasi ke Sheet Lain |
| :---: | :--- | :--- | :---: | :--- |
${schemaSummaryTable}

### 40. Rancangan Kolom, Tipe Data, Kunci, & Aturan Validasi Setiap Sheet

${detailedHeaderSections}

### 41. Integritas Relasional Antar Sheet & Pencegahan Data Yatim (Orphan Records)
- Seluruh relasi Foreign Key (\`FK\`) wajib divalidasi keberadaannya di sheet induk sebelum proses penyimpanan rekaman anak.
- Penghapusan data induk wajib dicek agar tidak meninggalkan data anak yatim (*orphan records*).

---

## BAGIAN VI: KODE MANDIRI GOOGLE APPS SCRIPT SETUP DATABASE OTOMATIS

### 42. Fungsi setupDatabase() Siap Eksekusi di Kode.gs
AI Pembuat Kode WAJIB menyertakan kode Google Apps Script berikut di file \`Kode.gs\`. Fungsi ini membuat seluruh sheet di atas, memformat warna header (#1a73e8), membekukan baris pertama (*freeze header*), dan menyuntikkan data akun admin serta identitas awal tanpa menghapus data yang telah tersimpan sebelumnya:

\`\`\`javascript
${gasCode}
\`\`\`

### 43. Mekanisme Migrasi Header yang Aman (Non-Destruktif)
Jika di kemudian hari terdapat penambahan kolom baru, fungsi \`setupDatabase()\` wajib menambahkan kolom yang kurang di sisi paling kanan tanpa mengubah susunan data baris yang sudah ada.

---

## BAGIAN VII: SPESIFIKASI BACKEND KODE.GS & TEKNIK PEMROGRAMAN GAS

### 44. Routing Cerdas doGet(e) Multi-Halaman
\`\`\`javascript
function doGet(e) {
  var page = e.parameter.page || 'home';
  var template;
  if (page === 'admin') {
    template = HtmlService.createTemplateFromFile('admin');
  } else {
    template = HtmlService.createTemplateFromFile('index');
  }
  return template.evaluate()
    .setTitle('${appName}')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
\`\`\`

### 45. Endpoint Server-Side CRUD Terpadu dengan LockService
Menyediakan fungsi server-side Google Apps Script untuk operasi CRUD seluruh entitas:
\`\`\`javascript
function getAllRecords(sheetName) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var records = [];
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = row[j];
    }
    records.push(obj);
  }
  return { success: true, data: records };
}
\`\`\`

### 46. Integrasi Folder Google Drive Otomatis & File Upload
Menyediakan fungsi \`uploadFileToDrive(base64Data, fileName, mimeType, folderName)\`:
- Otomatis memeriksa apakah folder target sudah ada di Google Drive; jika belum, buat folder baru.
- Menyimpan file dan menyetel hak akses publik untuk dibaca (\`setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW)\`).
- Mengembalikan URL langsung file.

### 47. Standarisasi JSON Response & Error Handling Komprehensif
Seluruh fungsi server-side wajib dibungkus dalam blok \`try-catch\` dan mengembalikan response terstandar:
- Berhasil: \`{ success: true, message: "Operasi berhasil", data: [...] }\`
- Gagal: \`{ success: false, message: "Deskripsi pesan error ramah pengguna" }\`

---

## BAGIAN VIII: PANDUAN DEPLOYMENT WEB APP & KRITERIA PENERIMAAN

### 48. Tata Cara Pemasangan Langkah Demi Langkah di Google Apps Script
1. Buat Google Spreadsheet baru di Google Drive Anda.
2. Buka menu **Ekstensi > Apps Script**.
3. Buat file-file yang diperlukan:
   - \`Kode.gs\` (Seluruh fungsi backend Apps Script, routing, dan API).
   - \`index.html\` (Frontend portal publik lengkap beserta CSS dan JS klien).
   - \`admin.html\` (Frontend panel kontrol admin lengkap).
4. Pilih fungsi \`setupDatabase\` pada menu drop-down editor Apps Script, lalu klik tombol **Jalankan (Run)**.
5. Setujui izin otorisasi Google Workspace.
6. Lakukan publikasi: Klik **Deploy (Terapkan) > Deployment Baru**:
   - Pilih jenis: **Aplikasi Web (Web App)**.
   - Deskripsi: *"Versi Produksi v1.0"*.
   - Jalankan sebagai: **Saya (Akun Google Anda)**.
   - Siapa yang memiliki akses: **Siapa saja (Anyone)**.
7. Salin URL Web App yang dihasilkan.

### 49. Kriteria Disiplin Zero-Dead-Buttons (Semua Tombol Berfungsi Penuh)
- DILARANG KERAS membuat tombol tanpa pengendali aksi (*no dead buttons/dead clicks*).
- Setiap tombol pada portal publik dan admin panel wajib memiliki fungsi nyata: membuka modal, memfilter data, mencetak, atau menyimpan rekaman.

### 50. Larangan Keras Kode Potongan / Pseudocode (Wajib 100% Utuh)
AI Pembuat Kode wajib menghasilkan kode yang 100% lengkap, utuh, dan siap pakai langsung tanpa potongan komentar seperti \`// Tambahkan kode lainnya di sini...\` atau \`/* Logic lanjut */\`.

---
`;
}

