import { PromptTemplate } from '../types';

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'tpl-web-portal-sekolah-unggulan',
    title: 'Website Resmi Sekolah & Control Panel Terpadu (Portal SMAN)',
    category: 'Sekolah/Madrasah',
    description: 'Arsitektur ganda terintegrasi: Portal publik dengan topbar kontak, navbar dropdown, pop-up pengumuman otomatis, headline prestasi, PPDB online, serta Panel Admin lengkap dengan 15 menu, welcome banner pimpinan, dan counter badge real-time.',
    defaultFeatures: [
      'Login dan logout',
      'Hak akses berdasarkan role',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Upload file ke Google Drive',
      'Export Excel',
      'Cetak laporan',
      'Download PDF',
      'Pengaturan aplikasi',
      'Spreadsheet otomatis',
      'Audit log'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets + Google Drive',
    suggestedSheets: [
      'USERS',
      'PROFIL_LEMBAGA',
      'ARTIKEL_BERITA',
      'AGENDA_KEGIATAN',
      'PENGUMUMAN_RESMI',
      'PENDAFTAR_PPDB',
      'GURU_TENDIK',
      'PRESTASI_JUARA',
      'PUSAT_UNDUHAN',
      'PESAN_MASUK',
      'PENGATURAN_APLIKASI',
      'AUDIT_LOG'
    ],
    sampleDescription: 'Saya ingin membangun aplikasi web resmi sekolah terintegrasi dengan arsitektur ganda (Dual-Portal): Portal Publik Pengunjung dengan topbar kontak dan akreditasi, navbar dropdown (Profil, Akademik, Galeri, Pengumuman, Informasi, tombol PPDB 2026, pencarian, dan tombol login Admin Panel), pop-up modal pengumuman darurat otomatis saat pertama dibuka, slider headline prestasi; serta Panel Admin Terpadu dengan sidebar 15 menu navigasi ber-badge angka real-time, welcome banner pimpinan (Kepala Sekolah), 4 kartu metrik KPI (Artikel, PPDB, Guru, Agenda), banner alert moderasi artikel, tombol aksi cepat, dan tabel CRUD lengkap.'
  },
  {
    id: 'tpl-administrasi-sekolah',
    title: 'Aplikasi Administrasi Sekolah Terpadu',
    category: 'Sekolah/Madrasah',
    description: 'Sistem manajemen data induk sekolah, profil guru, siswa, kelas, jadwal pelajaran, pengumuman digital, dan rekapitulasi data akademik.',
    defaultFeatures: [
      'Login dan logout',
      'Hak akses berdasarkan role',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Export Excel',
      'Cetak laporan',
      'Spreadsheet otomatis',
      'Audit log'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets',
    suggestedSheets: ['USERS', 'GURU', 'SISWA', 'KELAS', 'MATA_PELAJARAN', 'JADWAL', 'PENGUMUMAN', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Saya ingin membuat aplikasi administrasi sekolah lengkap yang mengelola data guru, siswa per kelas, mata pelajaran, jadwal, serta pengumuman dengan hak akses Kepala Sekolah, Guru, dan Staf Tata Usaha. Dilengkapi dashboard statistik dan ekspor rekap data ke Excel.'
  },
  {
    id: 'tpl-absensi-siswa',
    title: 'Aplikasi Absensi Siswa Digital (QR / Geolocation)',
    category: 'Absensi',
    description: 'Pencatatan presensi kehadiran harian siswa, pemindaian QR Code kartu pelajar, izin/sakit dengan unggah surat, dan rekap persentase kehadiran.',
    defaultFeatures: [
      'Login dan logout',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Export Excel',
      'Cetak laporan',
      'Upload file ke Google Drive',
      'Notifikasi WhatsApp melalui API gateway',
      'Spreadsheet otomatis'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets + Google Drive',
    suggestedSheets: ['USERS', 'SISWA', 'KELAS', 'SESI_ABSENSI', 'ABSENSI_SISWA', 'REKAP_KEHADIRAN', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Saya ingin membuat aplikasi absensi harian siswa sekolah dengan fitur scan QR Code kartu siswa, input manual oleh guru piket, pengajuan izin sakit disertai unggah foto surat keterangan dokter ke Google Drive, rekapitulasi persentase kehadiran bulanan, dan cetak laporan absensi.'
  },
  {
    id: 'tpl-absensi-guru',
    title: 'Aplikasi Absensi & Jurnal Mengajar Guru',
    category: 'Absensi',
    description: 'Presensi kehadiran guru dan staf, pencatatan waktu masuk dan pulang, jurnal materi ajar harian di kelas, dan laporan kedisiplinan.',
    defaultFeatures: [
      'Login dan logout',
      'Hak akses berdasarkan role',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Export Excel',
      'Download PDF',
      'Spreadsheet otomatis'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets',
    suggestedSheets: ['USERS', 'GURU', 'SESI_ABSENSI_GURU', 'JURNAL_MENGAJAR', 'REKAP_JAM_MENGAJAR', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Aplikasi presensi kehadiran guru dan staf madrasah berbasis web dengan pencatatan waktu tiba, waktu pulang, jurnal mengajar per jam pelajaran di kelas, foto selfie presensi, serta laporan kehadiran bulanan yang siap dicetak untuk evaluasi pimpinan.'
  },
  {
    id: 'tpl-rapor-digital',
    title: 'Aplikasi E-Rapor & Penilaian Siswa',
    category: 'Pendidikan',
    description: 'Penginputan nilai formatif, sumatif, capaian pembelajaran (Kurikulum Merdeka), catatan wali kelas, dan cetak lembar rapor siswa format PDF.',
    defaultFeatures: [
      'Login dan logout',
      'Hak akses berdasarkan role',
      'CRUD data lengkap',
      'Import Excel',
      'Export Excel',
      'Cetak laporan',
      'Download PDF',
      'Spreadsheet otomatis'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets + Google Drive',
    suggestedSheets: ['USERS', 'SISWA', 'KELAS', 'MATA_PELAJARAN', 'NILAI_FORMATIF', 'NILAI_SUMATIF', 'EKSTRAKURIKULER', 'CATATAN_WALI', 'PENGATURAN_APLIKASI'],
    sampleDescription: 'Saya ingin membuat sistem rapor digital untuk madrasah/sekolah yang memungkinkan guru mata pelajaran menginput nilai harian dan sumatif, wali kelas memberi catatan deskripsi sikap, ranking otomatis per kelas, dan cetak lembar rapor format PDF siap cetak.'
  },
  {
    id: 'tpl-tabungan-siswa',
    title: 'Aplikasi Tabungan Siswa Madrasah / Sekolah',
    category: 'Keuangan',
    description: 'Pengelolaan simpanan tabungan siswa, bukti kwitansi cetak, perhitungan saldo instan, laporan rekap kas kelas, dan riwayat mutasi transparan.',
    defaultFeatures: [
      'Login dan logout',
      'Hak akses berdasarkan role',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Export Excel',
      'Cetak laporan',
      'Download PDF',
      'Spreadsheet otomatis',
      'Audit log'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets',
    suggestedSheets: ['USERS', 'SISWA', 'KELAS', 'TRANSAKSI_TABUNGAN', 'SALDO_TABUNGAN', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Saya ingin membuat aplikasi tabungan siswa dengan fitur setoran, penarikan, saldo otomatis, laporan bulanan per kelas, cetak bukti transaksi kwitansi mini, dan hak akses login untuk admin dan bendahara sekolah.'
  },
  {
    id: 'tpl-surat-menyurat',
    title: 'Aplikasi Arsip Surat Masuk & Surat Keluar (E-Arsip)',
    category: 'Persuratan',
    description: 'Manajemen buku agenda persuratan dinas, penomoran otomatis surat keluar, unggah berkas pindaian ke Drive, dan pelacakan disposisi pimpinan.',
    defaultFeatures: [
      'Login dan logout',
      'Hak akses berdasarkan role',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Upload file ke Google Drive',
      'Cetak laporan',
      'Spreadsheet otomatis',
      'Audit log'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets + Google Drive',
    suggestedSheets: ['USERS', 'SURAT_MASUK', 'SURAT_KELUAR', 'KLASIFIKASI_SURAT', 'DISPOSISI', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Saya ingin membangun aplikasi e-arsip persuratan untuk instansi atau sekolah, meliputi pencatatan surat masuk, surat keluar dengan auto penomoran surat, upload scan dokumen PDF ke Google Drive, cetak lembar disposisi, dan pelacakan tindak lanjut surat.'
  },
  {
    id: 'tpl-inventaris-sekolah',
    title: 'Aplikasi Manajemen Inventaris & Sarpras',
    category: 'Inventaris',
    description: 'Pencatatan aset barang, kode inventaris otomatis, kondisi sarana (baik/rusak), lokasi ruangan, riwayat peminjaman barang, dan cetak label barcode.',
    defaultFeatures: [
      'Login dan logout',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Export Excel',
      'Cetak laporan',
      'Upload file ke Google Drive',
      'Spreadsheet otomatis'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets + Google Drive',
    suggestedSheets: ['USERS', 'BARANG_INVENTARIS', 'MUTASI_BARANG', 'LOKASI_RUANGAN', 'KATEGORI_ASET', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Saya butuh aplikasi inventaris barang sekolah dan sarana prasarana yang mencatat data nama barang, kode registrasi, kondisi fisik, ruangan, sumber dana, foto barang ke Google Drive, riwayat peminjaman aset, serta cetak laporan buku inventaris tahunan.'
  },
  {
    id: 'tpl-perpustakaan',
    title: 'Aplikasi Perpustakaan Sekolah Digital',
    category: 'Perpustakaan',
    description: 'Katalog buku DDC/ISBN, manajemen anggota pustaka, sirkulasi peminjaman dan pengembalian, hitung denda keterlambatan, dan kartu anggota.',
    defaultFeatures: [
      'Login dan logout',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Export Excel',
      'Cetak laporan',
      'Spreadsheet otomatis'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets',
    suggestedSheets: ['USERS', 'BUKU_PERPUSTAKAAN', 'ANGGOTA_PERPUSTAKAAN', 'TRANSAKSI_PEMINJAMAN', 'KATEGORI_BUKU', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Aplikasi sistem informasi perpustakaan berbasis web dengan fitur katalog buku, pencarian judul/pengarang, peminjaman buku oleh siswa, batas waktu jatuh tempo, hitung otomatis denda keterlambatan pengembalian, dan statistik buku terpopuler.'
  },
  {
    id: 'tpl-kas-keuangan',
    title: 'Aplikasi Kas & Pembukuan Keuangan Organisasi',
    category: 'Keuangan',
    description: 'Buku kas umum arus masuk dan keluar, pencatatan nota, saldo kas real-time, laporan laba/rugi sederhana, dan rekap penerimaan iuran.',
    defaultFeatures: [
      'Login dan logout',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Export Excel',
      'Cetak laporan',
      'Upload file ke Google Drive',
      'Spreadsheet otomatis',
      'Audit log'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets + Google Drive',
    suggestedSheets: ['USERS', 'TRANSAKSI_KAS', 'KATEGORI_KAS', 'ANGGARAN_BULANAN', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Saya ingin membuat aplikasi kas umum bendahara untuk organisasi atau komite sekolah yang mencatat pemasukan dan pengeluaran secara terperinci, upload foto nota/kuitansi, saldo berjalan otomatis, filter per bulan, dan cetak laporan pertanggungjawaban kas.'
  },
  {
    id: 'tpl-koperasi',
    title: 'Aplikasi Koperasi Simpan Pinjam / Toko',
    category: 'Koperasi',
    description: 'Registrasi simpanan pokok, simpanan wajib, pengajuan pinjaman, kalkulasi bunga angsuran, sisa hasil usaha (SHU), dan mutasi simpanan.',
    defaultFeatures: [
      'Login dan logout',
      'Hak akses berdasarkan role',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Export Excel',
      'Cetak laporan',
      'Download PDF',
      'Spreadsheet otomatis',
      'Audit log'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets',
    suggestedSheets: ['USERS', 'ANGGOTA_KOPERASI', 'SIMPANAN_ANGGOTA', 'PINJAMAN_ANGGOTA', 'ANGSURAN_PINJAMAN', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Aplikasi koperasi sekolah atau karyawan yang mengelola simpanan wajib dan pokok anggota, pengajuan pinjaman, jadwal angsuran bulanan, denda keterlambatan, mutasi simpan pinjam, serta perhitungan estimasi SHU tahunan.'
  },
  {
    id: 'tpl-ppdb',
    title: 'Aplikasi Penerimaan Peserta Didik Baru (PPDB Online)',
    category: 'Pendidikan',
    description: 'Formulir pendaftaran calon siswa mandiri, verifikasi berkas administrasi, nomor tes ujian, pengumuman kelulusan, dan unduh bukti daftar.',
    defaultFeatures: [
      'Login dan logout',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Upload file ke Google Drive',
      'Export Excel',
      'Download PDF',
      'Spreadsheet otomatis'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets + Google Drive',
    suggestedSheets: ['USERS', 'CALON_SISWA', 'JALUR_PENDAFTARAN', 'BERKAS_SYARAT', 'HASIL_SELEKSI', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Aplikasi PPDB online madrasah/sekolah yang memiliki formulir pendaftaran terbuka untuk wali murid, upload scan KK dan Akta Kelahiran ke Google Drive, dashboard panitia untuk verifikasi data, status seleksi (Diterima/Cadangan/Ditolak), dan cetak kartu bukti pendaftaran.'
  },
  {
    id: 'tpl-spp-sekolah',
    title: 'Aplikasi Pembayaran SPP & Tagihan Sekolah',
    category: 'Keuangan',
    description: 'Manajemen pos tagihan siswa (SPP bulanan, uang gedung, seragam, ujian), cetak kuitansi berstempel, status lunas/tunggakan, dan pesan tagihan.',
    defaultFeatures: [
      'Login dan logout',
      'Hak akses berdasarkan role',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Export Excel',
      'Cetak laporan',
      'Download PDF',
      'Notifikasi WhatsApp melalui API gateway',
      'Spreadsheet otomatis'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets',
    suggestedSheets: ['USERS', 'SISWA', 'KELAS', 'JENIS_TAGIHAN', 'PEMBAYARAN_SPP', 'TUNGGAKAN_SISWA', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Aplikasi pencatatan pembayaran SPP dan iuran pendidikan siswa dengan kartu SPP digital per siswa, rekap tunggakan bulanan, cetak bukti pembayaran kwitansi berformat rapi, laporan penerimaan bendahara harian/bulanan, dan pengiriman notifikasi tagihan ke WhatsApp orang tua.'
  },
  {
    id: 'tpl-kasir-toko',
    title: 'Aplikasi Kasir Toko & Penjualan (Point of Sale)',
    category: 'Penjualan dan Kasir',
    description: 'Transaksi kasir cepat, pemindaian barcode barang, pengelolaan stok sisa otomatis, keranjang belanja, cetak struk nota mini thermal, dan laba kotor.',
    defaultFeatures: [
      'Login dan logout',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Export Excel',
      'Cetak laporan',
      'Spreadsheet otomatis',
      'Audit log'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets',
    suggestedSheets: ['USERS', 'PRODUK_BARANG', 'TRANSAKSI_PENJUALAN', 'DETAIL_PENJUALAN', 'KATEGORI_PRODUK', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Saya ingin aplikasi kasir penjualan sederhana berbasis web untuk kantin atau toko sekolah dengan scan barcode, kalkulasi total dan kembalian, cetak struk transaksi mini 58mm/80mm, pengurangan stok otomatis, dan ringkasan omzet harian.'
  },
  {
    id: 'tpl-layanan-rt-rw',
    title: 'Aplikasi Pelayanan Warga & Administrasi RT/RW',
    category: 'Desa/RT',
    description: 'Data kependudukan kartu keluarga (KK) warga, permohonan surat pengantar online, pencatatan iuran keamanan/sampah, dan agenda kegiatan warga.',
    defaultFeatures: [
      'Login dan logout',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Export Excel',
      'Cetak laporan',
      'Spreadsheet otomatis',
      'Audit log'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets',
    suggestedSheets: ['USERS', 'DATA_WARGA', 'KARTU_KELUARGA', 'IURAN_WARGA', 'SURAT_PENGANTAR', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Aplikasi sistem informasi warga RT/RW berbasis Google Sheets yang mencatat data kependudukan warga tetap dan domisili, riwayat iuran bulanan RT, pembuatan surat pengantar RT untuk urusan kelurahan, dan publikasi agenda gotong royong warga.'
  },
  {
    id: 'tpl-data-pegawai',
    title: 'Aplikasi Manajemen Data Pegawai & Kepegawaian (HRIS)',
    category: 'Administrasi',
    description: 'Data induk karyawan/guru, riwayat kepangkatan, pendidikan, pengajuan cuti tahunan, rekap lembur, dan pencetakan profil pegawai.',
    defaultFeatures: [
      'Login dan logout',
      'Hak akses berdasarkan role',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Upload file ke Google Drive',
      'Export Excel',
      'Cetak laporan',
      'Spreadsheet otomatis',
      'Audit log'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets + Google Drive',
    suggestedSheets: ['USERS', 'PEGAWAI', 'JABATAN', 'PENGAJUAN_CUTI', 'RIWAYAT_DIKLAT', 'DOKUMEN_SK', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Aplikasi kepegawaian untuk yayasan atau instansi yang mencatat biodata pegawai, NIP/NIK, status kepegawaian, pengajuan dan persetujuan cuti online, riwayat kenaikan pangkat, penyimpanan file SK di Google Drive, dan cetak biodata resmi.'
  },
  {
    id: 'tpl-umum-modular',
    title: 'Template Sistem Informasi Umum Modular',
    category: 'Lainnya',
    description: 'Kerangka kerja aplikasi Google Apps Script serbaguna dengan manajemen entitas dinamis, tabel CRUD lengkap, filter pencarian, dan cetak laporan.',
    defaultFeatures: [
      'Login dan logout',
      'Dashboard statistik',
      'CRUD data lengkap',
      'Export Excel',
      'Cetak laporan',
      'Spreadsheet otomatis',
      'Audit log'
    ],
    suggestedBackend: 'Google Apps Script dan Google Sheets',
    suggestedSheets: ['USERS', 'DATA_MASTER', 'TRANSAKSI_AKTIVITAS', 'PENGATURAN_APLIKASI', 'AUDIT_LOG'],
    sampleDescription: 'Saya ingin membuat aplikasi web Google Apps Script modular untuk mengelola data operasional dengan fitur login, dashboard ringkasan, input data baru, pencarian dan edit data, hapus data dengan konfirmasi, cetak laporan, serta ekspor spreadsheet otomatis.'
  }
];
