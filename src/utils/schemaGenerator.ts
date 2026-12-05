import { SheetSchema, ColumnHeader, ColumnDataType } from '../types';

interface SchemaGenerationParams {
  appName: string;
  description: string;
  category?: string;
  selectedFeatures?: string[];
  namingStyle?: 'UPPERCASE' | 'snake_case' | 'CamelCase';
}

function formatSheetName(name: string, style: 'UPPERCASE' | 'snake_case' | 'CamelCase' = 'UPPERCASE'): string {
  if (style === 'snake_case') return name.toLowerCase();
  if (style === 'CamelCase') {
    return name
      .toLowerCase()
      .split('_')
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');
  }
  return name.toUpperCase();
}

export function generateDatabaseSchema(params: SchemaGenerationParams): SheetSchema[] {
  const desc = (params.description || '').toLowerCase();
  const category = (params.category || '').toLowerCase();
  const features = params.selectedFeatures || [];
  const style = params.namingStyle || 'UPPERCASE';

  const schemas: SheetSchema[] = [];

  // Check if authentication or role is requested
  const needsAuth = features.includes('Login dan logout') || 
                    features.includes('Hak akses berdasarkan role') ||
                    desc.includes('login') || 
                    desc.includes('admin') || 
                    desc.includes('petugas') || 
                    desc.includes('user') ||
                    desc.includes('pengguna') ||
                    desc.includes('role') ||
                    desc.includes('guru') ||
                    desc.includes('bendahara');

  // Check domain patterns
  const isTabungan = desc.includes('tabungan') || desc.includes('setoran') || desc.includes('penarikan') || category.includes('keuangan');
  const isAbsensi = desc.includes('absen') || desc.includes('kehadiran') || desc.includes('presensi') || category.includes('absensi');
  const isSurat = desc.includes('surat') || desc.includes('arsip') || desc.includes('disposisi') || category.includes('persuratan');
  const isInventaris = desc.includes('inventaris') || desc.includes('aset') || desc.includes('barang') || desc.includes('sarana') || category.includes('inventaris');
  const isPerpus = desc.includes('perpus') || desc.includes('buku') || desc.includes('peminjaman') || category.includes('perpustakaan');
  const isKas = desc.includes('kas') || desc.includes('iuran') || desc.includes('keuangan') || desc.includes('rt') || desc.includes('rw') || desc.includes('desa');
  const isKoperasi = desc.includes('koperasi') || desc.includes('simpan pinjam') || desc.includes('angsuran') || desc.includes('anggota');
  const isPenjualan = desc.includes('jual') || desc.includes('kasir') || desc.includes('pos') || desc.includes('produk') || desc.includes('toko');
  const isSiswa = desc.includes('siswa') || desc.includes('santri') || desc.includes('murid') || desc.includes('sekolah') || desc.includes('kelas') || isTabungan || isAbsensi;
  const isPPDB = desc.includes('ppdb') || desc.includes('pendaftaran') || desc.includes('calon');
  const isSPP = desc.includes('spp') || desc.includes('pembayaran sekolah') || desc.includes('tagihan');
  const isPegawai = desc.includes('pegawai') || desc.includes('guru') || desc.includes('karyawan') || desc.includes('staf') || desc.includes('hrd');
  const isRapor = desc.includes('rapor') || desc.includes('nilai') || desc.includes('mapel') || desc.includes('evaluasi');
  const isWebSekolah = desc.includes('website') || desc.includes('portal') || desc.includes('berita') || desc.includes('artikel') || desc.includes('sman') || desc.includes('agenda') || category.includes('sekolah') || category.includes('administrasi') || category.includes('pendidikan');

  // 1. USERS Sheet (Always if auth or by default for management)
  if (needsAuth || true) {
    schemas.push({
      name: formatSheetName('USERS', style),
      description: 'Menyimpan kredensial akun pengguna, data profil, dan tingkatan hak akses (role).',
      primaryKey: 'id_user',
      relations: 'Direferensikan oleh kolom created_by atau user_id di seluruh tabel transaksi dan audit log.',
      notes: 'Kata sandi wajib dienkripsi/hash. Kolom status_aktif menentukan apakah akun diizinkan login.',
      headers: [
        { name: 'id_user', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik pengguna (USR-XXXX)', sampleValue: 'USR-001', validationRule: 'Format: USR-[0-9]{3,}' },
        { name: 'username', type: 'STRING', required: true, description: 'Nama pengguna untuk otentikasi login', sampleValue: 'admin', validationRule: 'Unik, tanpa spasi, minimal 4 karakter' },
        { name: 'password_hash', type: 'STRING', required: true, description: 'Hash kata sandi terenkripsi (SHA-256 / bcrypt)', sampleValue: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', validationRule: 'String hash aman' },
        { name: 'nama_lengkap', type: 'STRING', required: true, description: 'Nama lengkap personel / petugas', sampleValue: 'Ahmad Dahlan, S.Pd', validationRule: 'Teks maksimal 100 karakter' },
        { name: 'role', type: 'ENUM', required: true, description: 'Tingkatan hak akses otorisasi', sampleValue: 'Admin', validationRule: 'Pilihan: Admin, Operator, Pimpinan, Bendahara, Guru, User' },
        { name: 'email', type: 'STRING', required: false, description: 'Alamat email aktif untuk pemulihan dan notifikasi', sampleValue: 'admin@madrasah.sch.id', validationRule: 'Format email valid' },
        { name: 'no_wa', type: 'STRING', required: false, description: 'Nomor WhatsApp untuk verifikasi & OTP jika ada', sampleValue: '081234567890', validationRule: 'Format: 08[0-9]{8,12}' },
        { name: 'status_aktif', type: 'ENUM', required: true, description: 'Status akun', sampleValue: 'Aktif', validationRule: 'Pilihan: Aktif, Nonaktif, Ditangguhkan' },
        { name: 'last_login', type: 'DATETIME', required: false, description: 'Waktu sesi login terakhir kali', sampleValue: '2026-03-20 08:30:00', validationRule: 'Format: YYYY-MM-DD HH:mm:ss' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Waktu pembuatan akun', sampleValue: '2026-01-01 00:00:00', validationRule: 'Format: YYYY-MM-DD HH:mm:ss' }
      ]
    });
  }

  // 2. KELAS sheet if school / education related
  if (isSiswa || isRapor || desc.includes('kelas')) {
    schemas.push({
      name: formatSheetName('KELAS', style),
      description: 'Master data tingkatan kelas, rombongan belajar, dan wali kelas.',
      primaryKey: 'id_kelas',
      relations: 'Direferensikan oleh sheet SISWA dan JADWAL / SESI.',
      notes: 'Digunakan sebagai filter dropdown cepat pada seluruh laporan siswa.',
      headers: [
        { name: 'id_kelas', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik kelas', sampleValue: 'KLS-7A', validationRule: 'Unik' },
        { name: 'nama_kelas', type: 'STRING', required: true, description: 'Nama rombongan belajar', sampleValue: 'Kelas 7-A', validationRule: 'Wajib diisi' },
        { name: 'tingkat', type: 'STRING', required: true, description: 'Tingkat pendidikan', sampleValue: 'VII', validationRule: 'Contoh: VII, VIII, IX, X, XI, XII' },
        { name: 'wali_kelas', type: 'STRING', required: false, description: 'Nama lengkap guru wali kelas', sampleValue: 'Nurul Hidayah, S.Pd', validationRule: 'Teks' },
        { name: 'tahun_ajaran', type: 'STRING', required: true, description: 'Tahun pelajaran berjalan', sampleValue: '2025/2026', validationRule: 'Format: YYYY/YYYY' },
        { name: 'kapasitas_siswa', type: 'NUMBER', required: false, description: 'Daya tampung maksimal siswa', sampleValue: '32', validationRule: 'Bilangan bulat positif' }
      ]
    });
  }

  // 3. SISWA sheet if school / tabungan / absensi / spp / ppdb
  if (isSiswa || isTabungan || isAbsensi || isPPDB || isSPP) {
    schemas.push({
      name: formatSheetName('SISWA', style),
      description: 'Master data induk siswa, identitas kependudukan, kontak wali, dan kelas.',
      primaryKey: 'id_siswa',
      relations: 'id_kelas berelasi ke sheet KELAS. Direferensikan oleh sheet transaksi, absensi, atau nilai.',
      notes: 'Nomor NISN dan NIS menjadi indeks pencarian utama aplikasi.',
      headers: [
        { name: 'id_siswa', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik siswa (SIS-XXXX)', sampleValue: 'SIS-001', validationRule: 'Format: SIS-[0-9]{3,}' },
        { name: 'nis', type: 'STRING', required: true, description: 'Nomor Induk Siswa lokal', sampleValue: '2025001', validationRule: 'Unik per sekolah' },
        { name: 'nisn', type: 'STRING', required: false, description: 'Nomor Induk Siswa Nasional', sampleValue: '0081234567', validationRule: '10 digit numerik' },
        { name: 'nama_lengkap', type: 'STRING', required: true, description: 'Nama lengkap siswa sesuai akta lahir', sampleValue: 'Muhammad Rizky Pratama', validationRule: 'Wajib diisi' },
        { name: 'id_kelas', type: 'STRING', required: true, isForeignKey: true, foreignSheet: 'KELAS', description: 'ID Kelas siswa', sampleValue: 'KLS-7A', validationRule: 'Tersedia di sheet KELAS' },
        { name: 'jenis_kelamin', type: 'ENUM', required: true, description: 'Jenis kelamin', sampleValue: 'L', validationRule: 'Pilihan: L (Laki-laki), P (Perempuan)' },
        { name: 'tempat_lahir', type: 'STRING', required: false, description: 'Kota tempat lahir', sampleValue: 'Surabaya', validationRule: 'Teks' },
        { name: 'tanggal_lahir', type: 'DATE', required: false, description: 'Tanggal lahir', sampleValue: '2012-05-14', validationRule: 'Format: YYYY-MM-DD' },
        { name: 'nama_wali', type: 'STRING', required: false, description: 'Nama orang tua / wali siswa', sampleValue: 'Bambang Supriyanto', validationRule: 'Teks' },
        { name: 'no_wa_wali', type: 'STRING', required: false, description: 'Nomor WhatsApp wali untuk notifikasi', sampleValue: '081234567890', validationRule: 'Format: 08[0-9]{8,12}' },
        { name: 'status_siswa', type: 'ENUM', required: true, description: 'Status keaktifan siswa', sampleValue: 'Aktif', validationRule: 'Pilihan: Aktif, Lulus, Pindah, Nonaktif' },
        { name: 'foto_profil_url', type: 'URL', required: false, description: 'URL foto siswa di Google Drive', sampleValue: 'https://drive.google.com/uc?id=xxx', validationRule: 'URL Google Drive valid' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Waktu registrasi data', sampleValue: '2026-01-05 09:00:00', validationRule: 'Format: YYYY-MM-DD HH:mm:ss' }
      ]
    });
  }

  // 4. TABUNGAN Sheets (if Tabungan requested)
  if (isTabungan) {
    schemas.push({
      name: formatSheetName('TRANSAKSI_TABUNGAN', style),
      description: 'Buku kas pencatatan setiap mutasi transaksi tabungan siswa (setoran dan penarikan).',
      primaryKey: 'id_transaksi',
      relations: 'id_siswa merujuk ke sheet SISWA. petugas_id merujuk ke sheet USERS.',
      notes: 'Kolom nominal bertanda positif untuk setoran dan saldo_akhir dihitung otomatis atau validasi backend.',
      headers: [
        { name: 'id_transaksi', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik transaksi mutasi', sampleValue: 'TRX-202603-0001', validationRule: 'Unik, TRX-YYYYMM-XXXX' },
        { name: 'kode_transaksi', type: 'STRING', required: true, description: 'Nomor bukti kwitansi cetak', sampleValue: 'KWT-00125', validationRule: 'Unik per transaksi' },
        { name: 'tanggal_transaksi', type: 'DATE', required: true, description: 'Tanggal penyetoran / penarikan', sampleValue: '2026-03-21', validationRule: 'Format: YYYY-MM-DD' },
        { name: 'waktu_transaksi', type: 'STRING', required: true, description: 'Jam transaksi dilakukan (WIB)', sampleValue: '08:45:12', validationRule: 'Format: HH:mm:ss' },
        { name: 'id_siswa', type: 'STRING', required: true, isForeignKey: true, foreignSheet: 'SISWA', description: 'ID siswa penabung', sampleValue: 'SIS-001', validationRule: 'Wajib ada di sheet SISWA' },
        { name: 'jenis_transaksi', type: 'ENUM', required: true, description: 'Arah aliran dana', sampleValue: 'Setoran', validationRule: 'Pilihan: Setoran, Penarikan' },
        { name: 'nominal', type: 'CURRENCY', required: true, description: 'Besaran uang transaksi (Rupiah)', sampleValue: '50000', validationRule: 'Angka > 0' },
        { name: 'saldo_sebelumnya', type: 'CURRENCY', required: true, description: 'Saldo siswa sebelum transaksi', sampleValue: '200000', validationRule: 'Angka >= 0' },
        { name: 'saldo_akhir', type: 'CURRENCY', required: true, description: 'Saldo siswa sesudah transaksi', sampleValue: '250000', validationRule: 'Angka >= 0, tidak boleh minus' },
        { name: 'petugas_id', type: 'STRING', required: true, isForeignKey: true, foreignSheet: 'USERS', description: 'ID petugas penerima setoran', sampleValue: 'USR-002', validationRule: 'Ada di sheet USERS' },
        { name: 'keterangan', type: 'STRING', required: false, description: 'Catatan tambahan transaksi', sampleValue: 'Setoran tabungan mingguan', validationRule: 'Teks' },
        { name: 'bukti_transfer_url', type: 'URL', required: false, description: 'Tautan bukti struk di Google Drive', sampleValue: '', validationRule: 'URL atau kosong' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Timestamp pencatatan sistem', sampleValue: '2026-03-21 08:45:15', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });

    schemas.push({
      name: formatSheetName('SALDO_TABUNGAN', style),
      description: 'Rekapitulasi agregat saldo tabungan siswa terkini untuk kueri cepat tanpa kalkulasi ulang seluruh baris.',
      primaryKey: 'id_siswa',
      relations: 'id_siswa 1:1 terhadap sheet SISWA.',
      notes: 'Diperbarui otomatis oleh backend Apps Script setiap kali transaksi disetujui.',
      headers: [
        { name: 'id_siswa', type: 'STRING', required: true, isPrimaryKey: true, isForeignKey: true, foreignSheet: 'SISWA', description: 'ID unik siswa', sampleValue: 'SIS-001', validationRule: 'Unik, ada di SISWA' },
        { name: 'total_setoran', type: 'CURRENCY', required: true, description: 'Akumulasi total uang disetor', sampleValue: '500000', validationRule: 'Angka >= 0' },
        { name: 'total_penarikan', type: 'CURRENCY', required: true, description: 'Akumulasi total uang ditarik', sampleValue: '250000', validationRule: 'Angka >= 0' },
        { name: 'saldo_saat_ini', type: 'CURRENCY', required: true, description: 'Saldo bersih saat ini (Setor - Tarik)', sampleValue: '250000', validationRule: 'Angka >= 0' },
        { name: 'terakhir_transaksi', type: 'DATETIME', required: false, description: 'Waktu transaksi paling akhir', sampleValue: '2026-03-21 08:45:15', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });
  }

  // 5. ABSENSI Sheets (if Absensi requested)
  if (isAbsensi) {
    schemas.push({
      name: formatSheetName('SESI_ABSENSI', style),
      description: 'Daftar sesi atau tanggal agenda absensi harian / per mata pelajaran.',
      primaryKey: 'id_sesi',
      relations: 'id_kelas ke sheet KELAS. guru_id ke sheet USERS/GURU.',
      notes: 'Menyimpan status apakah sesi absensi sedang dibuka, ditutup, atau dikunci.',
      headers: [
        { name: 'id_sesi', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik sesi absensi', sampleValue: 'SES-20260321-01', validationRule: 'Unik' },
        { name: 'tanggal', type: 'DATE', required: true, description: 'Tanggal kalender absensi', sampleValue: '2026-03-21', validationRule: 'YYYY-MM-DD' },
        { name: 'id_kelas', type: 'STRING', required: true, isForeignKey: true, foreignSheet: 'KELAS', description: 'Kelas yang diabsen', sampleValue: 'KLS-7A', validationRule: 'Ada di KELAS' },
        { name: 'jenis_sesi', type: 'ENUM', required: true, description: 'Jenis absensi', sampleValue: 'Harian Pagi', validationRule: 'Pilihan: Harian Pagi, Harian Pulang, Mapel, Ekstrakurikuler' },
        { name: 'jam_buka', type: 'STRING', required: true, description: 'Jam sesi dibuka', sampleValue: '06:30', validationRule: 'HH:mm' },
        { name: 'jam_tutup', type: 'STRING', required: true, description: 'Batas akhir absensi tepat waktu', sampleValue: '07:15', validationRule: 'HH:mm' },
        { name: 'petugas_guru', type: 'STRING', required: true, description: 'Guru piket / pencatat', sampleValue: 'Budi Santoso, M.Pd', validationRule: 'Teks' },
        { name: 'status_sesi', type: 'ENUM', required: true, description: 'Status keterbukaan sesi', sampleValue: 'Ditutup', validationRule: 'Pilihan: Dibuka, Ditutup, Selesai' }
      ]
    });

    schemas.push({
      name: formatSheetName('ABSENSI_SISWA', style),
      description: 'Catatan rinci presensi per siswa per tanggal beserta waktu hadir, bukti foto selfie, dan status izin.',
      primaryKey: 'id_absensi',
      relations: 'id_sesi merujuk ke SESI_ABSENSI. id_siswa merujuk ke SISWA.',
      notes: 'Status kehadiran: Hadir, Sakit, Izin, Alpa, Terlambat.',
      headers: [
        { name: 'id_absensi', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik absensi', sampleValue: 'ABS-000123', validationRule: 'Unik' },
        { name: 'id_sesi', type: 'STRING', required: true, isForeignKey: true, foreignSheet: 'SESI_ABSENSI', description: 'ID sesi terkait', sampleValue: 'SES-20260321-01', validationRule: 'Ada di SESI_ABSENSI' },
        { name: 'tanggal', type: 'DATE', required: true, description: 'Tanggal absensi', sampleValue: '2026-03-21', validationRule: 'YYYY-MM-DD' },
        { name: 'id_siswa', type: 'STRING', required: true, isForeignKey: true, foreignSheet: 'SISWA', description: 'ID siswa yang diabsen', sampleValue: 'SIS-001', validationRule: 'Ada di SISWA' },
        { name: 'status_kehadiran', type: 'ENUM', required: true, description: 'Status kehadiran siswa', sampleValue: 'Hadir', validationRule: 'Pilihan: Hadir, Sakit, Izin, Alpa, Terlambat' },
        { name: 'waktu_scan', type: 'STRING', required: false, description: 'Waktu presensi dicatat', sampleValue: '06:55:20', validationRule: 'HH:mm:ss' },
        { name: 'keterangan_izin', type: 'STRING', required: false, description: 'Alasan jika sakit atau izin', sampleValue: 'Demam tinggi, istirahat dokter', validationRule: 'Teks' },
        { name: 'lampiran_surat_url', type: 'URL', required: false, description: 'Tautan surat dokter / izin di Google Drive', sampleValue: '', validationRule: 'URL Google Drive' },
        { name: 'koordinat_gps', type: 'STRING', required: false, description: 'Titik lintang bujur jika menggunakan geolokasi', sampleValue: '-7.2575,112.7521', validationRule: 'Latitude, Longitude' },
        { name: 'petugas_pencatat', type: 'STRING', required: true, description: 'Pencatat absensi (Sistem / Guru)', sampleValue: 'Sistem QR Code', validationRule: 'Teks' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Timestamp pencatatan', sampleValue: '2026-03-21 06:55:25', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });
  }

  // 6. PERSURATAN / ARSIP (if Surat requested)
  if (isSurat) {
    schemas.push({
      name: formatSheetName('SURAT_MASUK', style),
      description: 'Agenda penerimaan surat masuk instansi, nomor agenda, asal instansi, dan pelacakan disposisi pimpinan.',
      primaryKey: 'id_surat_masuk',
      relations: 'kategori_id ke sheet KLASIFIKASI_SURAT. disposisi_ke ke sheet USERS.',
      notes: 'Kolom file_scan_url wajib mengarah ke Google Drive folder terpusat.',
      headers: [
        { name: 'id_surat_masuk', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik berkas surat masuk', sampleValue: 'SM-2026-001', validationRule: 'Unik' },
        { name: 'nomor_agenda', type: 'STRING', required: true, description: 'Nomor urut agenda buku besar', sampleValue: 'AGD/2026/001', validationRule: 'Unik' },
        { name: 'nomor_surat_asal', type: 'STRING', required: true, description: 'Nomor resmi dari instansi pengirim', sampleValue: '420/123/DISDIK/2026', validationRule: 'Wajib diisi' },
        { name: 'tanggal_surat', type: 'DATE', required: true, description: 'Tanggal tertulis pada surat', sampleValue: '2026-03-15', validationRule: 'YYYY-MM-DD' },
        { name: 'tanggal_diterima', type: 'DATE', required: true, description: 'Tanggal fisik/digital surat masuk', sampleValue: '2026-03-18', validationRule: 'YYYY-MM-DD' },
        { name: 'pengirim_instansi', type: 'STRING', required: true, description: 'Nama instansi / perorangan pengirim', sampleValue: 'Dinas Pendidikan Provinsi', validationRule: 'Teks' },
        { name: 'perihal', type: 'STRING', required: true, description: 'Inti pokok perihal surat', sampleValue: 'Undangan Sosialisasi Kurikulum Digital', validationRule: 'Teks' },
        { name: 'sifat_surat', type: 'ENUM', required: true, description: 'Tingkat kepentingan surat', sampleValue: 'Penting', validationRule: 'Pilihan: Biasa, Penting, Rahasia, Sangat Rahasia, Kilat' },
        { name: 'disposisi_kepada', type: 'STRING', required: false, description: 'Pejabat yang ditunjuk menindaklanjuti', sampleValue: 'Wakil Kepala Bagian Kurikulum', validationRule: 'Teks' },
        { name: 'isi_instruksi_disposisi', type: 'STRING', required: false, description: 'Catatan instruksi pimpinan', sampleValue: 'Harap hadir dan laporkan hasil telaah', validationRule: 'Teks' },
        { name: 'status_disposisi', type: 'ENUM', required: true, description: 'Perjalanan penanganan surat', sampleValue: 'Selesai', validationRule: 'Pilihan: Belum Disposisi, Proses, Selesai' },
        { name: 'file_scan_url', type: 'URL', required: false, description: 'Tautan arsip PDF di Google Drive', sampleValue: 'https://drive.google.com/file/d/xxx', validationRule: 'URL Google Drive' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Timestamp pencatatan surat', sampleValue: '2026-03-18 10:15:00', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });

    schemas.push({
      name: formatSheetName('SURAT_KELUAR', style),
      description: 'Pencatatan dan penerbitan nomor surat keluar dinas, penomoran otomatis, dan draf persetujuan.',
      primaryKey: 'id_surat_keluar',
      relations: 'penandatangan_id ke sheet USERS.',
      notes: 'Mencegah duplikasi nomor surat keluar dengan auto-increment terpadu.',
      headers: [
        { name: 'id_surat_keluar', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik registrasi surat keluar', sampleValue: 'SK-2026-001', validationRule: 'Unik' },
        { name: 'nomor_surat_keluar', type: 'STRING', required: true, description: 'Nomor resmi surat yang dikeluarkan', sampleValue: '005/MTs-01/TU/III/2026', validationRule: 'Unik, nomor resmi lembaga' },
        { name: 'tanggal_surat', type: 'DATE', required: true, description: 'Tanggal pembuatan surat', sampleValue: '2026-03-21', validationRule: 'YYYY-MM-DD' },
        { name: 'tujuan_penerima', type: 'STRING', required: true, description: 'Tujuan penerima surat', sampleValue: 'Seluruh Wali Murid Kelas IX', validationRule: 'Wajib diisi' },
        { name: 'perihal', type: 'STRING', required: true, description: 'Ringkasan isi surat', sampleValue: 'Pemberitahuan Ujian Akhir Madrasah', validationRule: 'Wajib diisi' },
        { name: 'penandatangan', type: 'STRING', required: true, description: 'Pejabat yang menandatangani', sampleValue: 'Dr. Ahmad Fauzi, M.Pd (Kepala Madrasah)', validationRule: 'Teks' },
        { name: 'status_surat', type: 'ENUM', required: true, description: 'Status draf surat', sampleValue: 'Terkirim', validationRule: 'Pilihan: Konsep/Draf, Disetujui, Tertanda, Terkirim, Dibatalkan' },
        { name: 'file_lampiran_url', type: 'URL', required: false, description: 'File arsip final PDF Google Drive', sampleValue: 'https://drive.google.com/file/d/yyy', validationRule: 'URL Google Drive' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Timestamp pencatatan surat', sampleValue: '2026-03-21 11:00:00', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });
  }

  // 7. INVENTARIS / BARANG (if Inventaris requested)
  if (isInventaris) {
    schemas.push({
      name: formatSheetName('BARANG_INVENTARIS', style),
      description: 'Master inventarisasi sarana, prasarana, peralatan, dan aset instansi beserta kondisi fisik.',
      primaryKey: 'id_barang',
      relations: 'lokasi_ruang_id ke sheet RUANGAN. Direferensikan oleh MUTASI_BARANG.',
      notes: 'Kode barang dapat digenerate otomatis menjadi QR Code / Barcode cetak.',
      headers: [
        { name: 'id_barang', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik barang (BRG-XXXX)', sampleValue: 'BRG-001', validationRule: 'Unik' },
        { name: 'kode_barang', type: 'STRING', required: true, description: 'Kode register inventaris resmi', sampleValue: 'INV-2026-KOMP-01', validationRule: 'Unik, kode register' },
        { name: 'nama_barang', type: 'STRING', required: true, description: 'Nama merk & spesifikasi barang', sampleValue: 'Laptop Asus Core i5 16GB', validationRule: 'Wajib diisi' },
        { name: 'kategori', type: 'ENUM', required: true, description: 'Golongan jenis barang', sampleValue: 'Elektronik', validationRule: 'Pilihan: Elektronik, Mebel, Alat Praktik, Kendaraan, Buku, ATK' },
        { name: 'kondisi', type: 'ENUM', required: true, description: 'Kondisi fisik aset', sampleValue: 'Baik', validationRule: 'Pilihan: Baik, Rusak Ringan, Rusak Berat, Hilang' },
        { name: 'jumlah_unit', type: 'NUMBER', required: true, description: 'Jumlah kuantitas aset', sampleValue: '10', validationRule: 'Angka > 0' },
        { name: 'satuan', type: 'STRING', required: true, description: 'Satuan barang', sampleValue: 'Unit', validationRule: 'Unit, Buah, Set, Rim, Pack' },
        { name: 'lokasi_ruangan', type: 'STRING', required: true, description: 'Ruang penyimpanan saat ini', sampleValue: 'Laboratorium Komputer 1', validationRule: 'Wajib diisi' },
        { name: 'sumber_dana', type: 'STRING', required: false, description: 'Asal pembiayaan pengadaan', sampleValue: 'BOS Reguler 2025', validationRule: 'Teks' },
        { name: 'harga_perolehan', type: 'CURRENCY', required: false, description: 'Nilai perolehan pembelian per unit', sampleValue: '9500000', validationRule: 'Angka >= 0' },
        { name: 'tanggal_perolehan', type: 'DATE', required: false, description: 'Tanggal barang diterima', sampleValue: '2025-08-10', validationRule: 'YYYY-MM-DD' },
        { name: 'foto_barang_url', type: 'URL', required: false, description: 'Foto fisik aset di Google Drive', sampleValue: 'https://drive.google.com/file/d/brg1', validationRule: 'URL Google Drive' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Timestamp pencatatan aset', sampleValue: '2026-01-10 14:00:00', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });

    schemas.push({
      name: formatSheetName('MUTASI_BARANG', style),
      description: 'Riwayat pemindahan posisi ruangan barang, peminjaman, perbaikan teknis, atau penghapusan aset.',
      primaryKey: 'id_mutasi',
      relations: 'id_barang merujuk ke BARANG_INVENTARIS. penanggung_jawab_id merujuk ke USERS.',
      notes: 'Setiap pergerakan barang terekam untuk audit inventaris berkala.',
      headers: [
        { name: 'id_mutasi', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID mutasi log', sampleValue: 'MUT-0001', validationRule: 'Unik' },
        { name: 'id_barang', type: 'STRING', required: true, isForeignKey: true, foreignSheet: 'BARANG_INVENTARIS', description: 'ID barang yang bergerak', sampleValue: 'BRG-001', validationRule: 'Ada di BARANG_INVENTARIS' },
        { name: 'tanggal_mutasi', type: 'DATE', required: true, description: 'Tanggal pemindahan / kejadian', sampleValue: '2026-03-10', validationRule: 'YYYY-MM-DD' },
        { name: 'jenis_mutasi', type: 'ENUM', required: true, description: 'Jenis peristiwa inventaris', sampleValue: 'Peminjaman', validationRule: 'Pilihan: Pindah Ruangan, Peminjaman, Pengembalian, Servis/Perbaikan, Dihapuskan' },
        { name: 'dari_lokasi', type: 'STRING', required: false, description: 'Lokasi asal barang', sampleValue: 'Laboratorium Komputer 1', validationRule: 'Teks' },
        { name: 'ke_lokasi', type: 'STRING', required: false, description: 'Lokasi tujuan barang', sampleValue: 'Aula Utama (Kegiatan Seminar)', validationRule: 'Teks' },
        { name: 'penanggung_jawab', type: 'STRING', required: true, description: 'Nama peminjam / petugas', sampleValue: 'Siti Rahmawati, S.Kom', validationRule: 'Wajib diisi' },
        { name: 'keterangan', type: 'STRING', required: false, description: 'Catatan kondisi saat kembali/pindah', sampleValue: 'Dipinjam untuk acara 2 hari', validationRule: 'Teks' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Timestamp mutasi', sampleValue: '2026-03-10 09:30:00', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });
  }

  // 8. KAS RT / KEUANGAN (if Kas / Keuangan / Koperasi / Desa requested)
  if (isKas || isKoperasi || (!isTabungan && category.includes('keuangan'))) {
    schemas.push({
      name: formatSheetName('TRANSAKSI_KAS', style),
      description: 'Buku kas umum pencatatan pemasukan, pengeluaran, iuran rutin warga/anggota, dan saldo berjalan.',
      primaryKey: 'id_transaksi_kas',
      relations: 'kategori_kas_id ke sheet KATEGORI_KAS. pencatat_id ke sheet USERS.',
      notes: 'Kolom saldo_berjalan mempermudah audit akuntansi dan cetak laporan kas bulanan.',
      headers: [
        { name: 'id_transaksi_kas', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik transaksi kas', sampleValue: 'KAS-202603-001', validationRule: 'Unik' },
        { name: 'nomor_bukti', type: 'STRING', required: true, description: 'Nomor kwitansi / bukti kas keluar/masuk', sampleValue: 'BKK-034', validationRule: 'Unik' },
        { name: 'tanggal', type: 'DATE', required: true, description: 'Tanggal transaksi keuangan', sampleValue: '2026-03-20', validationRule: 'YYYY-MM-DD' },
        { name: 'jenis_arus', type: 'ENUM', required: true, description: 'Aliran dana', sampleValue: 'Pemasukan', validationRule: 'Pilihan: Pemasukan, Pengeluaran' },
        { name: 'kategori_transaksi', type: 'STRING', required: true, description: 'Pos anggaran / kategori', sampleValue: 'Iuran Sampah & Keamanan', validationRule: 'Teks' },
        { name: 'nominal', type: 'CURRENCY', required: true, description: 'Besar uang transaksi (Rupiah)', sampleValue: '150000', validationRule: 'Angka > 0' },
        { name: 'keterangan', type: 'STRING', required: true, description: 'Uraian keterangan transaksi', sampleValue: 'Iuran warga Blok C-12 bulan Maret', validationRule: 'Wajib diisi' },
        { name: 'pembayar_penerima', type: 'STRING', required: false, description: 'Pihak ketiga penyetor atau penerima uang', sampleValue: 'Pak Joko (Blok C-12)', validationRule: 'Teks' },
        { name: 'saldo_berjalan', type: 'CURRENCY', required: true, description: 'Saldo kumulatif kas sesudah transaksi', sampleValue: '14250000', validationRule: 'Angka' },
        { name: 'bukti_nota_url', type: 'URL', required: false, description: 'Foto nota kuitansi / struk di Drive', sampleValue: 'https://drive.google.com/nota-01', validationRule: 'URL Google Drive' },
        { name: 'pencatat_user_id', type: 'STRING', required: true, isForeignKey: true, foreignSheet: 'USERS', description: 'ID bendahara pencatat', sampleValue: 'USR-002', validationRule: 'Ada di USERS' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Timestamp pencatatan transaksi', sampleValue: '2026-03-20 16:00:00', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });
  }

  // 9. PERPUSTAKAAN (if Perpus requested)
  if (isPerpus) {
    schemas.push({
      name: formatSheetName('BUKU_PERPUSTAKAAN', style),
      description: 'Katalog master buku pustaka, ISBN, penulis, klasifikasi DDC, dan jumlah stok tersedia.',
      primaryKey: 'id_buku',
      relations: 'Direferensikan oleh sheet TRANSAKSI_PEMINJAMAN.',
      notes: 'Stok tersedia berkurang saat buku dipinjam dan bertambah saat dikembalikan.',
      headers: [
        { name: 'id_buku', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID katalog buku pustaka', sampleValue: 'BK-0001', validationRule: 'Unik' },
        { name: 'isbn', type: 'STRING', required: false, description: 'International Standard Book Number', sampleValue: '978-602-03-1234-5', validationRule: 'ISBN valid' },
        { name: 'judul_buku', type: 'STRING', required: true, description: 'Judul lengkap buku', sampleValue: 'Laskar Pelangi', validationRule: 'Wajib diisi' },
        { name: 'pengarang', type: 'STRING', required: true, description: 'Nama penulis / pengarang buku', sampleValue: 'Andrea Hirata', validationRule: 'Teks' },
        { name: 'penerbit', type: 'STRING', required: false, description: 'Penerbit buku', sampleValue: 'Bentang Pustaka', validationRule: 'Teks' },
        { name: 'tahun_terbit', type: 'NUMBER', required: false, description: 'Tahun publikasi cetak', sampleValue: '2008', validationRule: 'Format 4 digit tahun' },
        { name: 'kategori_ddc', type: 'STRING', required: true, description: 'Klasifikasi Dewey / genre', sampleValue: '800 - Sastra & Novel', validationRule: 'Teks' },
        { name: 'jumlah_eksemplar', type: 'NUMBER', required: true, description: 'Total buku dimiliki perpustakaan', sampleValue: '5', validationRule: 'Angka > 0' },
        { name: 'stok_tersedia', type: 'NUMBER', required: true, description: 'Jumlah eksemplar di rak', sampleValue: '3', validationRule: 'Angka >= 0' },
        { name: 'lokasi_rak', type: 'STRING', required: true, description: 'Posisi nomor lemari rak buku', sampleValue: 'Rak Fiksi 02-B', validationRule: 'Teks' },
        { name: 'cover_buku_url', type: 'URL', required: false, description: 'Tautan gambar sampul di Drive', sampleValue: '', validationRule: 'URL' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Waktu registrasi buku', sampleValue: '2026-02-01 10:00:00', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });

    schemas.push({
      name: formatSheetName('TRANSAKSI_PEMINJAMAN', style),
      description: 'Pencatatan sirkulasi peminjaman, tanggal jatuh tempo, pengembalian, dan denda keterlambatan.',
      primaryKey: 'id_peminjaman',
      relations: 'id_buku merujuk ke BUKU_PERPUSTAKAAN. id_anggota merujuk ke SISWA / ANGGOTA.',
      notes: 'Denda dihitung otomatis berdasarkan selisih tanggal kembali aktual dan rencana.',
      headers: [
        { name: 'id_peminjaman', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID transaksi sirkulasi', sampleValue: 'PJM-202603-001', validationRule: 'Unik' },
        { name: 'id_anggota', type: 'STRING', required: true, description: 'ID peminjam (Siswa/Guru)', sampleValue: 'SIS-001', validationRule: 'Wajib diisi' },
        { name: 'id_buku', type: 'STRING', required: true, isForeignKey: true, foreignSheet: 'BUKU_PERPUSTAKAAN', description: 'ID buku yang dipinjam', sampleValue: 'BK-0001', validationRule: 'Ada di BUKU_PERPUSTAKAAN' },
        { name: 'tanggal_pinjam', type: 'DATE', required: true, description: 'Tanggal peminjaman buku', sampleValue: '2026-03-15', validationRule: 'YYYY-MM-DD' },
        { name: 'tanggal_jatuh_tempo', type: 'DATE', required: true, description: 'Batas akhir pengembalian tanpa denda', sampleValue: '2026-03-22', validationRule: 'YYYY-MM-DD' },
        { name: 'tanggal_kembali_aktual', type: 'DATE', required: false, description: 'Tanggal buku fisik dikembalikan', sampleValue: '2026-03-21', validationRule: 'YYYY-MM-DD' },
        { name: 'status_pinjam', type: 'ENUM', required: true, description: 'Status sirkulasi buku', sampleValue: 'Dikembalikan', validationRule: 'Pilihan: Dipinjam, Dikembalikan, Terlambat, Hilang' },
        { name: 'denda_keterlambatan', type: 'CURRENCY', required: false, description: 'Nominal denda keterlambatan (Rupiah)', sampleValue: '0', validationRule: 'Angka >= 0' },
        { name: 'petugas_pustaka', type: 'STRING', required: true, description: 'Petugas piket perpustakaan', sampleValue: 'Dewi Sartika, S.Hum', validationRule: 'Teks' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Timestamp pencatatan', sampleValue: '2026-03-15 08:30:00', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });
  }

  // 10. PENJUALAN / POS (if Penjualan / Toko / Kasir requested)
  if (isPenjualan) {
    schemas.push({
      name: formatSheetName('PRODUK_BARANG', style),
      description: 'Master data barang dagangan, harga modal, harga jual, dan stok sisa.',
      primaryKey: 'id_produk',
      relations: 'Direferensikan oleh TRANSAKSI_PENJUALAN.',
      notes: 'Stok diperbarui secara real-time saat transaksi kasir disimpan.',
      headers: [
        { name: 'id_produk', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik produk (PRD-XXXX)', sampleValue: 'PRD-001', validationRule: 'Unik' },
        { name: 'barcode_sku', type: 'STRING', required: true, description: 'Kode Barcode / SKU barang', sampleValue: '8991234567890', validationRule: 'Unik' },
        { name: 'nama_produk', type: 'STRING', required: true, description: 'Nama barang dagangan', sampleValue: 'Buku Tulis Sinar Dunia 38 Lembar', validationRule: 'Wajib diisi' },
        { name: 'kategori', type: 'STRING', required: true, description: 'Kategori jenis barang', sampleValue: 'Alat Tulis Kantor', validationRule: 'Teks' },
        { name: 'harga_modal', type: 'CURRENCY', required: true, description: 'Harga pokok pembelian modal', sampleValue: '3500', validationRule: 'Angka >= 0' },
        { name: 'harga_jual', type: 'CURRENCY', required: true, description: 'Harga jual eceran ke konsumen', sampleValue: '5000', validationRule: 'Angka > harga_modal' },
        { name: 'stok', type: 'NUMBER', required: true, description: 'Sisa stok fisik di gudang / toko', sampleValue: '120', validationRule: 'Angka >= 0' },
        { name: 'satuan', type: 'STRING', required: true, description: 'Satuan penjualan', sampleValue: 'Pcs', validationRule: 'Pcs, Pack, Dus, Lusin' },
        { name: 'status_jual', type: 'ENUM', required: true, description: 'Status ketersediaan penjualan', sampleValue: 'Tersedia', validationRule: 'Pilihan: Tersedia, Habis, Discontinue' }
      ]
    });

    schemas.push({
      name: formatSheetName('TRANSAKSI_PENJUALAN', style),
      description: 'Struk penjualan kasir, total belanja, uang bayar, uang kembalian, dan metode pembayaran.',
      primaryKey: 'id_penjualan',
      relations: 'kasir_id ke sheet USERS.',
      notes: 'Data rincian item barang dapat disimpan terstruktur (JSON / baris detail).',
      headers: [
        { name: 'id_penjualan', type: 'STRING', required: true, isPrimaryKey: true, description: 'Nomor nota faktur belanja', sampleValue: 'INV-20260321-001', validationRule: 'Unik' },
        { name: 'tanggal_waktu', type: 'DATETIME', required: true, description: 'Waktu transaksi pembayaran kasir', sampleValue: '2026-03-21 14:20:10', validationRule: 'YYYY-MM-DD HH:mm:ss' },
        { name: 'nama_pelanggan', type: 'STRING', required: false, description: 'Nama pembeli / umum', sampleValue: 'Umum / Siswa', validationRule: 'Teks' },
        { name: 'total_item', type: 'NUMBER', required: true, description: 'Total item barang dibeli', sampleValue: '4', validationRule: 'Angka > 0' },
        { name: 'total_belanja', type: 'CURRENCY', required: true, description: 'Total tagihan belanja (Rupiah)', sampleValue: '45000', validationRule: 'Angka > 0' },
        { name: 'uang_dibayar', type: 'CURRENCY', required: true, description: 'Nominal tunai / uang yang diterima', sampleValue: '50000', validationRule: 'Angka >= total_belanja' },
        { name: 'kembalian', type: 'CURRENCY', required: true, description: 'Uang kembalian yang diserahkan', sampleValue: '5000', validationRule: 'Angka >= 0' },
        { name: 'metode_bayar', type: 'ENUM', required: true, description: 'Cara pembayaran konsumen', sampleValue: 'Tunai', validationRule: 'Pilihan: Tunai, QRIS, Transfer Bank' },
        { name: 'kasir_id', type: 'STRING', required: true, isForeignKey: true, foreignSheet: 'USERS', description: 'ID petugas kasir yang melayani', sampleValue: 'USR-002', validationRule: 'Ada di USERS' },
        { name: 'detail_item_json', type: 'TEXTAREA', required: true, description: 'Rincian list produk, qty, harga dalam format JSON', sampleValue: '[{"id":"PRD-001","nama":"Buku Tulis","qty":2,"subtotal":10000}]', validationRule: 'Format JSON valid' }
      ]
    });
  }

  // 11. PORTAL WEB SEKOLAH / SISTEM INFORMASI RESMI (Matching screenshots: SMAN 1 UNGGULAN & Control Panel)
  if (isWebSekolah || desc.includes('artikel') || desc.includes('berita') || desc.includes('portal') || desc.includes('website') || desc.includes('sman') || desc.includes('pengumuman')) {
    schemas.push({
      name: formatSheetName('PROFIL_LEMBAGA', style),
      description: 'Menyimpan identitas resmi sekolah/instansi (Nama, Akreditasi, NPSN, Telepon, Email, Motto, Sambutan Pimpinan, Medsos).',
      primaryKey: 'id_profil',
      relations: 'Dibaca pada header portal publik, banner sambutan dashboard, dan footer.',
      notes: 'Hanya memiliki 1 baris utama konfigurasi identitas kelembagaan.',
      headers: [
        { name: 'id_profil', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID profil unik', sampleValue: 'PROF-001', validationRule: 'Unik' },
        { name: 'nama_lembaga', type: 'STRING', required: true, description: 'Nama resmi instansi', sampleValue: 'SMAN 1 UNGGULAN', validationRule: 'Wajib' },
        { name: 'npsn', type: 'STRING', required: true, description: 'Nomor Pokok Sekolah Nasional', sampleValue: '20108942', validationRule: '8 digit numerik' },
        { name: 'akreditasi', type: 'STRING', required: true, description: 'Status akreditasi', sampleValue: 'A (Unggul)', validationRule: 'Teks' },
        { name: 'telepon', type: 'STRING', required: true, description: 'Nomor telepon kantor', sampleValue: '(021) 7892345', validationRule: 'Format telepon' },
        { name: 'email_resmi', type: 'STRING', required: true, description: 'Email surat dinas', sampleValue: 'info@sman1unggulan.sch.id', validationRule: 'Email valid' },
        { name: 'nama_kepala_sekolah', type: 'STRING', required: true, description: 'Nama dan gelar kepala lembaga', sampleValue: 'Dr. H. Muhammad Arifin, M.Pd.', validationRule: 'Teks' },
        { name: 'motto_visi', type: 'STRING', required: true, description: 'Motto visi lembaga', sampleValue: 'Berakhlak Mulia, Unggul dalam Prestasi, Berwawasan Global', validationRule: 'Teks' },
        { name: 'instagram_url', type: 'URL', required: false, description: 'Tautan profil Instagram resmi', sampleValue: 'https://instagram.com/sman1unggulan', validationRule: 'URL' },
        { name: 'youtube_url', type: 'URL', required: false, description: 'Tautan channel YouTube resmi', sampleValue: 'https://youtube.com/@sman1unggulan', validationRule: 'URL' },
        { name: 'whatsapp_center', type: 'STRING', required: false, description: 'Nomor WhatsApp layanan informasi', sampleValue: '081234567890', validationRule: 'Nomor WA' }
      ]
    });

    schemas.push({
      name: formatSheetName('ARTIKEL_BERITA', style),
      description: 'Publikasi berita, warta kegiatan, liputan prestasi, artikel edukasi dengan moderasi persetujuan.',
      primaryKey: 'id_artikel',
      relations: 'penulis_id merujuk ke USERS. Ditampilkan di beranda portal publik dan manajemen berita admin.',
      notes: 'Kolom status_publikasi: "Diterbitkan", "Menunggu Persetujuan", "Draf", "Diarsipkan".',
      headers: [
        { name: 'id_artikel', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik artikel warta', sampleValue: 'ART-2026-001', validationRule: 'Unik' },
        { name: 'judul_artikel', type: 'STRING', required: true, description: 'Judul berita informatif', sampleValue: 'Prestasi Gemilang Nasional: Tim Robotika SMAN 1 Juara 1', validationRule: 'Wajib' },
        { name: 'kategori', type: 'ENUM', required: true, description: 'Kategori rubrik berita', sampleValue: 'Prestasi', validationRule: 'Pilihan: Prestasi, Akademik, Kesiswaan, Opini Guru, Sarpras' },
        { name: 'ringkasan_singkat', type: 'TEXTAREA', required: true, description: 'Sinopsis 1-2 kalimat untuk kartu depan', sampleValue: 'Siswa berhasil meraih piala emas dalam ajang Olimpiade Robotika Nasional 2026.', validationRule: 'Teks' },
        { name: 'isi_konten_lengkap', type: 'TEXTAREA', required: true, description: 'Isi naskah berita format HTML/Markdown', sampleValue: '<p>Konten berita lengkap kegiatan lomba...</p>', validationRule: 'Teks' },
        { name: 'foto_sampul_url', type: 'URL', required: true, description: 'Tautan gambar sampul Google Drive', sampleValue: 'https://drive.google.com/thumbnail?id=xxx', validationRule: 'URL gambar' },
        { name: 'penulis_id', type: 'STRING', required: true, isForeignKey: true, foreignSheet: 'USERS', description: 'ID penulis/kontributor', sampleValue: 'USR-002', validationRule: 'Ada di USERS' },
        { name: 'status_publikasi', type: 'ENUM', required: true, description: 'Status alur publikasi', sampleValue: 'Diterbitkan', validationRule: 'Pilihan: Diterbitkan, Menunggu Persetujuan, Draf, Diarsipkan' },
        { name: 'tanggal_tayang', type: 'DATE', required: true, description: 'Tanggal rilis berita', sampleValue: '2026-03-21', validationRule: 'YYYY-MM-DD' },
        { name: 'jumlah_dibaca', type: 'NUMBER', required: true, description: 'Penghitung jumlah pembaca (views)', sampleValue: '142', validationRule: 'Angka >= 0' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Waktu pembuatan draf', sampleValue: '2026-03-21 08:30:00', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });

    schemas.push({
      name: formatSheetName('AGENDA_KEGIATAN', style),
      description: 'Kalender agenda acara sekolah/instansi (Ujian, Rapat Dinas, Peringatan Hari Besar, Ekstrakurikuler).',
      primaryKey: 'id_agenda',
      relations: 'Ditampilkan pada kalender publik dan kartu metrik dashboard admin.',
      notes: 'Status kegiatan: "Akan Datang", "Sedang Berlangsung", "Selesai", "Ditunda".',
      headers: [
        { name: 'id_agenda', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik agenda', sampleValue: 'AGD-2026-01', validationRule: 'Unik' },
        { name: 'nama_kegiatan', type: 'STRING', required: true, description: 'Nama acara/agenda', sampleValue: 'Penilaian Sumatif Akhir Jenjang (PSAJ) Kelas XII', validationRule: 'Wajib' },
        { name: 'kategori_kegiatan', type: 'ENUM', required: true, description: 'Golongan agenda', sampleValue: 'Akademik', validationRule: 'Pilihan: Akademik, Rapat Guru, Kesiswaan, Lomba, Libur Resmi' },
        { name: 'tanggal_mulai', type: 'DATE', required: true, description: 'Tanggal pembukaan acara', sampleValue: '2026-04-03', validationRule: 'YYYY-MM-DD' },
        { name: 'tanggal_selesai', type: 'DATE', required: true, description: 'Tanggal penutupan acara', sampleValue: '2026-04-10', validationRule: 'YYYY-MM-DD' },
        { name: 'jam_pelaksanaan', type: 'STRING', required: true, description: 'Waktu sesi (WIB)', sampleValue: '07:30 - 12:30 WIB', validationRule: 'Format jam' },
        { name: 'lokasi_ruangan', type: 'STRING', required: true, description: 'Tempat penyelenggaraan', sampleValue: 'Ruang Ujian Gedung B', validationRule: 'Teks' },
        { name: 'koordinator_acara', type: 'STRING', required: true, description: 'Guru/petugas penanggung jawab', sampleValue: 'Wakil Kepala Bagian Kurikulum', validationRule: 'Teks' },
        { name: 'status_kegiatan', type: 'ENUM', required: true, description: 'Status keterlaksanaan', sampleValue: 'Akan Datang', validationRule: 'Pilihan: Akan Datang, Sedang Berlangsung, Selesai, Ditunda' }
      ]
    });

    schemas.push({
      name: formatSheetName('PENGUMUMAN_RESMI', style),
      description: 'Pengumuman resmi kedinasan dan modal pop-up pemberitahuan darurat otomatis saat portal dibuka.',
      primaryKey: 'id_pengumuman',
      relations: 'Dibaca oleh fungsi pop-up pengumuman portal publik beranda.',
      notes: 'Kolom tampilkan_popup_otomatis = "YA" memicu modal pemberitahuan penting pada beranda.',
      headers: [
        { name: 'id_pengumuman', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik pengumuman', sampleValue: 'PGM-001', validationRule: 'Unik' },
        { name: 'judul_pengumuman', type: 'STRING', required: true, description: 'Judul edaran resmi', sampleValue: 'Pemberitahuan Pelaksanaan Ujian Penilaian Sumatif Akhir Jenjang (PSAJ) Kelas XII', validationRule: 'Wajib' },
        { name: 'tingkat_prioritas', type: 'ENUM', required: true, description: 'Tingkat kedaruratan', sampleValue: 'Pemberitahuan Penting', validationRule: 'Pilihan: Pemberitahuan Penting, Biasa, Darurat/Urgent' },
        { name: 'isi_ringkas_popup', type: 'TEXTAREA', required: true, description: 'Teks singkat yang muncul di pop-up modal', sampleValue: 'Dihimbau kepada seluruh siswa kelas XII untuk mengecek kartu peserta ujian dan menyelesaikan seluruh administrasi paling lambat 3 April 2026.', validationRule: 'Teks' },
        { name: 'tampilkan_popup_otomatis', type: 'ENUM', required: true, description: 'Apakah langsung muncul pop-up saat pengunjung membuka portal?', sampleValue: 'YA', validationRule: 'Pilihan: YA, TIDAK' },
        { name: 'tombol_aksi_teks', type: 'STRING', required: false, description: 'Label tombol tindakan pada pop-up', sampleValue: 'Lihat Jadwal Ujian', validationRule: 'Teks pendek' },
        { name: 'tombol_aksi_link', type: 'STRING', required: false, description: 'Target tautan klik tombol pop-up', sampleValue: '#agenda', validationRule: 'Anchor atau URL' },
        { name: 'file_lampiran_pdf_url', type: 'URL', required: false, description: 'Tautan surat edaran PDF di Google Drive', sampleValue: '', validationRule: 'URL Drive' },
        { name: 'status_aktif', type: 'ENUM', required: true, description: 'Status masa berlaku pengumuman', sampleValue: 'Aktif', validationRule: 'Pilihan: Aktif, Kedaluwarsa' }
      ]
    });

    schemas.push({
      name: formatSheetName('PENDAFTAR_PPDB', style),
      description: 'Data registrasi calon siswa baru, jalur prestasi/zonasi, upload berkas, dan verifikasi panitia.',
      primaryKey: 'nomor_pendaftaran',
      relations: 'Dikelola oleh Panitia PPDB di Admin Panel dan formulir pendaftaran portal publik.',
      notes: 'Status seleksi: "Menunggu Verifikasi", "Berkas Lengkap", "Diterima", "Cadangan", "Tidak Lolos".',
      headers: [
        { name: 'nomor_pendaftaran', type: 'STRING', required: true, isPrimaryKey: true, description: 'Nomor unik pendaftaran', sampleValue: 'PPDB-2026-0001', validationRule: 'Unik' },
        { name: 'nisn', type: 'STRING', required: true, description: 'Nomor Induk Siswa Nasional', sampleValue: '0087654321', validationRule: '10 digit' },
        { name: 'nama_calon_siswa', type: 'STRING', required: true, description: 'Nama lengkap pendaftar', sampleValue: 'Ananda Putri Kirana', validationRule: 'Wajib' },
        { name: 'asal_sekolah', type: 'STRING', required: true, description: 'Nama SMP/MTs asal', sampleValue: 'SMP Negeri 1 Surabaya', validationRule: 'Teks' },
        { name: 'jalur_pendaftaran', type: 'ENUM', required: true, description: 'Pilihan jalur PPDB', sampleValue: 'Jalur Prestasi Akademik', validationRule: 'Pilihan: Prestasi Akademik, Zonasi, Afirmasi, Mutasi Orang Tua' },
        { name: 'nilai_rata_rapor', type: 'NUMBER', required: true, description: 'Rata-rata nilai rapor semester 1-5', sampleValue: '89.5', validationRule: 'Desimal 0-100' },
        { name: 'no_whatsapp_wali', type: 'STRING', required: true, description: 'Nomor WA kontak orang tua', sampleValue: '081234567890', validationRule: 'Nomor valid' },
        { name: 'berkas_kk_akta_url', type: 'URL', required: false, description: 'Tautan scan KK & Akta di Drive', sampleValue: 'https://drive.google.com/file/d/ppdb1', validationRule: 'URL Drive' },
        { name: 'status_verifikasi', type: 'ENUM', required: true, description: 'Status pemeriksaan berkas oleh panitia', sampleValue: 'Menunggu Verifikasi', validationRule: 'Pilihan: Menunggu Verifikasi, Berkas Lengkap, Diterima, Tidak Lolos' },
        { name: 'catatan_panitia', type: 'STRING', required: false, description: 'Pesan evaluasi panitia', sampleValue: 'Menunggu legalisir piagam prestasi', validationRule: 'Teks' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Waktu pengisian formulir', sampleValue: '2026-03-21 09:15:00', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });

    schemas.push({
      name: formatSheetName('GURU_TENDIK', style),
      description: 'Direktori profil dewan guru pengajar dan tenaga kependidikan untuk portal profil sekolah.',
      primaryKey: 'id_guru',
      relations: 'Ditampilkan pada menu Dewan Guru portal publik.',
      notes: 'Menyimpan riwayat pendidikan, mata pelajaran yang diampu, dan foto profil.',
      headers: [
        { name: 'id_guru', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik guru', sampleValue: 'GRU-001', validationRule: 'Unik' },
        { name: 'nip', type: 'STRING', required: false, description: 'Nomor Induk Pegawai', sampleValue: '197505122002121003', validationRule: '18 digit NIP atau strip (-)' },
        { name: 'nama_lengkap_gelar', type: 'STRING', required: true, description: 'Nama lengkap beserta gelar akademik', sampleValue: 'Dra. Hj. Siti Aminah, M.Pd.', validationRule: 'Wajib' },
        { name: 'jabatan_tugas', type: 'STRING', required: true, description: 'Posisi jabatan di sekolah', sampleValue: 'Guru Madya / Wali Kelas XI-A', validationRule: 'Teks' },
        { name: 'mata_pelajaran', type: 'STRING', required: true, description: 'Bidang studi ajar', sampleValue: 'Matematika Peminatan', validationRule: 'Teks' },
        { name: 'pendidikan_terakhir', type: 'STRING', required: true, description: 'Almamater & strata pendidikan', sampleValue: 'S2 Pendidikan Matematika UNESA', validationRule: 'Teks' },
        { name: 'foto_guru_url', type: 'URL', required: false, description: 'Foto formal guru di Google Drive', sampleValue: 'https://drive.google.com/thumbnail?id=guru1', validationRule: 'URL' },
        { name: 'status_kepegawaian', type: 'ENUM', required: true, description: 'Status ASN/Non-ASN', sampleValue: 'PNS', validationRule: 'Pilihan: PNS, PPPK, Guru Tetap Yayasan, Honorer' }
      ]
    });

    schemas.push({
      name: formatSheetName('PRESTASI_JUARA', style),
      description: 'Daftar rekam jejak juara lomba siswa dan guru di tingkat kota, provinsi, nasional, dan internasional.',
      primaryKey: 'id_prestasi',
      relations: 'Ditampilkan pada galeri prestasi portal publik dan metrik admin.',
      notes: 'Counter total prestasi muncul di dashboard admin.',
      headers: [
        { name: 'id_prestasi', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID prestasi', sampleValue: 'PRS-001', validationRule: 'Unik' },
        { name: 'nama_kejuaraan', type: 'STRING', required: true, description: 'Nama kompetisi', sampleValue: 'Olimpiade Sains Nasional (OSN) Bidang Fisika', validationRule: 'Wajib' },
        { name: 'peringkat_juara', type: 'STRING', required: true, description: 'Peringkat raihan', sampleValue: 'Juara 1 (Medali Emas)', validationRule: 'Teks' },
        { name: 'tingkat', type: 'ENUM', required: true, description: 'Taraf perlombaan', sampleValue: 'Nasional', validationRule: 'Pilihan: Kota/Kabupaten, Provinsi, Nasional, Internasional' },
        { name: 'nama_peraih', type: 'STRING', required: true, description: 'Nama siswa / tim peraih piala', sampleValue: 'Raihan Pratama (Kelas XII MIPA 1)', validationRule: 'Teks' },
        { name: 'tahun_perolehan', type: 'NUMBER', required: true, description: 'Tahun juara', sampleValue: '2025', validationRule: 'Format 4 digit' },
        { name: 'penyelenggara', type: 'STRING', required: true, description: 'Instansi penyelenggara lomba', sampleValue: 'Puspresnas Kemendikbudristek', validationRule: 'Teks' },
        { name: 'foto_piagam_url', type: 'URL', required: false, description: 'Foto dokumentasi piala / piagam di Drive', sampleValue: '', validationRule: 'URL' }
      ]
    });

    schemas.push({
      name: formatSheetName('PUSAT_UNDUHAN', style),
      description: 'Bank berkas dan dokumen publik untuk siswa/wali (Kalender Pendidikan, Formulir, Tata Tertib).',
      primaryKey: 'id_dokumen',
      relations: 'Ditampilkan pada menu Download / Unduhan portal publik.',
      notes: 'Menyimpan hitungan total unduhan.',
      headers: [
        { name: 'id_dokumen', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID berkas', sampleValue: 'DOK-001', validationRule: 'Unik' },
        { name: 'nama_berkas', type: 'STRING', required: true, description: 'Nama dokumen', sampleValue: 'Kalender Pendidikan Tahun Ajaran 2025-2026', validationRule: 'Wajib' },
        { name: 'kategori_berkas', type: 'ENUM', required: true, description: 'Golongan dokumen', sampleValue: 'Kurikulum & Akademik', validationRule: 'Pilihan: Kurikulum & Akademik, Formulir PPDB, Tata Tertib, Panduan Ujian' },
        { name: 'tipe_file', type: 'STRING', required: true, description: 'Ekstensi berkas', sampleValue: 'PDF', validationRule: 'PDF, DOCX, XLSX' },
        { name: 'ukuran_file', type: 'STRING', required: true, description: 'Ukuran file', sampleValue: '1.2 MB', validationRule: 'Teks' },
        { name: 'file_download_url', type: 'URL', required: true, description: 'Tautan unduh langsung Google Drive', sampleValue: 'https://drive.google.com/uc?export=download&id=xxx', validationRule: 'URL Drive' },
        { name: 'total_didownload', type: 'NUMBER', required: true, description: 'Penghitung jumlah unduhan', sampleValue: '356', validationRule: 'Angka >= 0' }
      ]
    });

    schemas.push({
      name: formatSheetName('PESAN_MASUK', style),
      description: 'Kotak masuk pesan, pertanyaan warga/wali, kritik dan saran melalui formulir kontak portal publik.',
      primaryKey: 'id_pesan',
      relations: 'Dikelola pada menu Pesan Masuk di Panel Admin.',
      notes: 'Counter pesan yang belum dibalas memicu badge merah pada sidebar admin.',
      headers: [
        { name: 'id_pesan', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID pesan masuk', sampleValue: 'MSG-001', validationRule: 'Unik' },
        { name: 'nama_pengirim', type: 'STRING', required: true, description: 'Nama warga/pengunjung', sampleValue: 'Hendra Gunawan', validationRule: 'Wajib' },
        { name: 'email_pengirim', type: 'STRING', required: true, description: 'Email pengirim', sampleValue: 'hendra.gunawan@gmail.com', validationRule: 'Email valid' },
        { name: 'nomor_telepon_wa', type: 'STRING', required: false, description: 'Nomor kontak WhatsApp', sampleValue: '081398765432', validationRule: 'Format WA' },
        { name: 'subjek_perihal', type: 'STRING', required: true, description: 'Topik pesan', sampleValue: 'Pertanyaan Alur Verifikasi PPDB Jalur Prestasi', validationRule: 'Teks' },
        { name: 'isi_pesan', type: 'TEXTAREA', required: true, description: 'Uraian pesan lengkap', sampleValue: 'Selamat siang admin, mohon info jadwal tes fisik...', validationRule: 'Teks' },
        { name: 'status_tindak_lanjut', type: 'ENUM', required: true, description: 'Status penanganan', sampleValue: 'Belum Dibalas', validationRule: 'Pilihan: Belum Dibalas, Sudah Dibalas, Diarsipkan' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Waktu pesan dikirim', sampleValue: '2026-03-21 11:20:00', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });
  }

  // 12. Generic fallback entities if specific domains don't match
  if (!isTabungan && !isAbsensi && !isSurat && !isInventaris && !isPerpus && !isKas && !isPenjualan && !isSiswa) {
    const mainEntityName = params.appName 
      ? params.appName.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase() 
      : 'DATA_UTAMA';
      
    schemas.push({
      name: formatSheetName(mainEntityName, style),
      description: `Menyimpan entitas inti data untuk aplikasi ${params.appName || 'pengelolaan'}.`,
      primaryKey: 'id_data',
      relations: 'created_by merujuk ke USERS. Direferensikan oleh sheet TRANSAKSI / AKTIVITAS.',
      notes: 'Menyediakan operasi Create, Read, Update, Delete (CRUD) menyeluruh.',
      headers: [
        { name: 'id_data', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik entitas data', sampleValue: 'DAT-001', validationRule: 'Unik' },
        { name: 'kode_registrasi', type: 'STRING', required: true, description: 'Kode register referensi', sampleValue: 'REG-2026-001', validationRule: 'Unik' },
        { name: 'nama_item', type: 'STRING', required: true, description: 'Nama atau judul entitas', sampleValue: 'Data Registrasi Utama', validationRule: 'Wajib diisi' },
        { name: 'kategori', type: 'STRING', required: true, description: 'Kategori pengelompokan', sampleValue: 'Kategori A', validationRule: 'Teks' },
        { name: 'deskripsi_rinci', type: 'TEXTAREA', required: false, description: 'Uraian rincian catatan', sampleValue: 'Keterangan lengkap data yang dikelola', validationRule: 'Teks' },
        { name: 'status', type: 'ENUM', required: true, description: 'Status pemrosesan', sampleValue: 'Aktif', validationRule: 'Pilihan: Draft, Aktif, Selesai, Diarsipkan' },
        { name: 'tanggal_input', type: 'DATE', required: true, description: 'Tanggal pencatatan data', sampleValue: '2026-03-21', validationRule: 'YYYY-MM-DD' },
        { name: 'file_lampiran_url', type: 'URL', required: false, description: 'Tautan dokumen pendukung di Google Drive', sampleValue: '', validationRule: 'URL' },
        { name: 'created_by', type: 'STRING', required: true, isForeignKey: true, foreignSheet: 'USERS', description: 'ID pengguna pembuat data', sampleValue: 'USR-001', validationRule: 'Ada di USERS' },
        { name: 'created_at', type: 'DATETIME', required: true, description: 'Timestamp dibuat', sampleValue: '2026-03-21 10:00:00', validationRule: 'YYYY-MM-DD HH:mm:ss' }
      ]
    });
  }

  // 12. PENGATURAN_APLIKASI (Configuration Sheet)
  schemas.push({
    name: formatSheetName('PENGATURAN_APLIKASI', style),
    description: 'Menyimpan konfigurasi dinamis aplikasi tanpa perlu mengubah kode sumber Apps Script (nama instansi, logo, teks kop surat, kontak, pesan notifikasi).',
    primaryKey: 'kunci_pengaturan',
    relations: 'Dibaca saat inisialisasi aplikasi frontend dan backend.',
    notes: 'Kunci (key) bersifat unik. Nilai (value) dapat diedit melalui menu Pengaturan di Web App.',
    headers: [
      { name: 'kunci_pengaturan', type: 'STRING', required: true, isPrimaryKey: true, description: 'Identifier kunci konfigurasi unik', sampleValue: 'NAMA_INSTANSI', validationRule: 'Unik, format: HURUF_KAPITAL_SNAKE' },
      { name: 'nilai_pengaturan', type: 'STRING', required: true, description: 'Isi nilai konfigurasi', sampleValue: 'Madrasah Tsanawiyah Al-Hikmah', validationRule: 'Nilai teks/angka/url' },
      { name: 'kategori_pengaturan', type: 'STRING', required: true, description: 'Grup pengaturan', sampleValue: 'Identitas Lembaga', validationRule: 'Identitas, Tampilan, Notifikasi, Sistem' },
      { name: 'keterangan_fungsi', type: 'STRING', required: false, description: 'Penjelasan fungsi setting ini bagi pengguna', sampleValue: 'Nama instansi yang ditampilkan pada kop formulir & laporan', validationRule: 'Teks' },
      { name: 'terakhir_diubah', type: 'DATETIME', required: true, description: 'Timestamp waktu pengubahan konfigurasi', sampleValue: '2026-01-01 00:00:00', validationRule: 'YYYY-MM-DD HH:mm:ss' }
    ]
  });

  // 13. AUDIT_LOG (If audit log requested or for standard security compliance)
  if (features.includes('Audit log') || true) {
    schemas.push({
      name: formatSheetName('AUDIT_LOG', style),
      description: 'Perekam jejak audit keamanan seluruh aktivitas pengguna (login, tambah data, ubah data, hapus data, unduh laporan).',
      primaryKey: 'id_log',
      relations: 'user_id merujuk ke sheet USERS.',
      notes: 'Hanya dapat ditambah (insert-only). Tidak boleh diubah atau dihapus oleh pengguna biasa.',
      headers: [
        { name: 'id_log', type: 'STRING', required: true, isPrimaryKey: true, description: 'ID unik catatan log audit', sampleValue: 'LOG-000001', validationRule: 'Unik' },
        { name: 'timestamp', type: 'DATETIME', required: true, description: 'Waktu kejadian audit (WIB)', sampleValue: '2026-03-21 14:35:22', validationRule: 'YYYY-MM-DD HH:mm:ss' },
        { name: 'user_id', type: 'STRING', required: true, isForeignKey: true, foreignSheet: 'USERS', description: 'ID pengguna pelaku aktivitas', sampleValue: 'USR-001', validationRule: 'Ada di USERS atau ANONYMOUS' },
        { name: 'username', type: 'STRING', required: true, description: 'Username akun yang bertransaksi', sampleValue: 'admin', validationRule: 'Teks' },
        { name: 'aksi', type: 'ENUM', required: true, description: 'Jenis tindakan yang dilakukan', sampleValue: 'TAMBAH_DATA', validationRule: 'Pilihan: LOGIN, LOGOUT, TAMBAH_DATA, UBAH_DATA, HAPUS_DATA, CETAK_LAPORAN, EKSPOR_EXCEL' },
        { name: 'tabel_terdampak', type: 'STRING', required: true, description: 'Nama sheet yang disentuh', sampleValue: 'TRANSAKSI_TABUNGAN', validationRule: 'Nama sheet valid' },
        { name: 'id_rekaman_data', type: 'STRING', required: false, description: 'Primary ID data yang diubah/dihapus', sampleValue: 'TRX-202603-0001', validationRule: 'Teks' },
        { name: 'rincian_keterangan', type: 'TEXTAREA', required: false, description: 'Deskripsi aktivitas atau snapshot perubahan', sampleValue: 'Menambahkan setoran tabungan sebesar Rp50.000 atas nama Siswa SIS-001', validationRule: 'Teks deskriptif' },
        { name: 'status_eksekusi', type: 'ENUM', required: true, description: 'Status keberhasilan perintah', sampleValue: 'SUKSES', validationRule: 'Pilihan: SUKSES, GAGAL, DITOLAK' }
      ]
    });
  }

  return schemas;
}
