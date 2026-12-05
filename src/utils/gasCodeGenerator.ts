import { SheetSchema } from '../types';

export function generateGasDatabaseSetupCode(appName: string, schemas: SheetSchema[]): string {
  const schemaDefinitionsJson = JSON.stringify(
    schemas.map(s => ({
      name: s.name,
      description: s.description,
      headers: s.headers.map(h => h.name)
    })),
    null,
    2
  );

  return `/**
 * ==============================================================================
 * KODE OTOMATIS SETUP DATABASE GOOGLE APPS SCRIPT
 * Aplikasi: ${appName || 'Aplikasi GAS'}
 * Dihasilkan oleh: GAS PROMPT BUILDER AI
 * Timezone: Asia/Jakarta
 * ==============================================================================
 * PETUNJUK MENJALANKAN PERTAMA KALI:
 * 1. Buka Google Spreadsheet baru atau yang sudah ada.
 * 2. Klik menu 'Ekstensi' > 'Apps Script'.
 * 3. Hapus kode lama pada 'Kode.gs', lalu tempelkan seluruh kode di bawah ini.
 * 4. Jika script terpisah dari Spreadsheet (Standalone Script), isi SPREADSHEET_ID.
 *    Jika script menempel langsung pada Spreadsheet (Container-bound Script),
 *    biarkan SPREADSHEET_ID kosong ('') agar otomatis membaca spreadsheet aktif.
 * 5. Pilih fungsi 'setupDatabase' pada menu drop-down fungsi di toolbar editor.
 * 6. Klik tombol 'Jalankan' (Run) dan berikan izin otorisasi Google jika diminta.
 * 7. Periksa log eksekusi untuk memastikan seluruh sheet berhasil dibuat.
 * ==============================================================================
 */

// KONFIGURASI GLOBAL
// Kosongkan jika script menempel pada spreadsheet (Container-bound)
const CONFIG = {
  SPREADSHEET_ID: '', // Contoh: '1A2b3C4d5E6f7G8h9I0j...'
  TIMEZONE: 'Asia/Jakarta',
  APP_NAME: '${appName || 'Aplikasi GAS'}',
  HEADER_COLOR_BG: '#1a73e8', // Biru Google Profesional
  HEADER_COLOR_TEXT: '#ffffff'
};

/**
 * Struktur Master Skema Database yang Ditetapkan
 */
const DATABASE_SCHEMAS = ${schemaDefinitionsJson};

/**
 * Fungsi Utama: Setup Seluruh Sheet dan Header Otomatis
 * AMAN: Tidak akan menimpa data yang sudah ada, hanya menambahkan sheet atau header yang belum tersedia.
 */
function setupDatabase() {
  const startTime = new Date();
  Logger.log('>>> MEMULAI PROSES SETUP DATABASE: ' + CONFIG.APP_NAME);
  
  let ss;
  try {
    if (CONFIG.SPREADSHEET_ID && CONFIG.SPREADSHEET_ID.trim() !== '') {
      ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID.trim());
    } else {
      ss = SpreadsheetApp.getActiveSpreadsheet();
    }
  } catch (err) {
    const errorMsg = 'GAGAL membuka spreadsheet. Pastikan SPREADSHEET_ID valid atau script menempel pada spreadsheet aktif: ' + err.message;
    Logger.log('[ERROR] ' + errorMsg);
    return { success: false, error: errorMsg };
  }

  if (!ss) {
    const errorMsg = 'Spreadsheet tidak ditemukan!';
    Logger.log('[ERROR] ' + errorMsg);
    return { success: false, error: errorMsg };
  }

  const hasilSetup = [];

  DATABASE_SCHEMAS.forEach(function(schema) {
    let sheet = ss.getSheetByName(schema.name);
    let sheetBaru = false;

    // 1. Jika sheet belum ada, buat sheet baru
    if (!sheet) {
      sheet = ss.insertSheet(schema.name);
      sheetBaru = true;
      Logger.log('[BARU] Berhasil membuat sheet: ' + schema.name);
    } else {
      Logger.log('[ADA] Sheet ' + schema.name + ' sudah tersedia. Melakukan verifikasi header...');
    }

    // 2. Ambil baris pertama untuk memeriksa header yang sudah ada
    const lastColumn = sheet.getLastColumn();
    let existingHeaders = [];

    if (lastColumn > 0) {
      existingHeaders = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
    }

    // 3. Jika sheet baru atau baris pertama masih kosong
    if (sheetBaru || existingHeaders.length === 0 || existingHeaders.every(function(h) { return h === ''; })) {
      sheet.clearContents();
      sheet.getRange(1, 1, 1, schema.headers.length).setValues([schema.headers]);
      formatHeaderRow(sheet, schema.headers.length);
      hasilSetup.push({ sheet: schema.name, status: 'Dibuat Lengkap (' + schema.headers.length + ' Kolom)' });
    } else {
      // 4. Mekanisme Migrasi Aman: Tambahkan header yang belum ada di akhir kolom
      let missingHeaders = [];
      schema.headers.forEach(function(headerName) {
        if (existingHeaders.indexOf(headerName) === -1) {
          missingHeaders.push(headerName);
        }
      });

      if (missingHeaders.length > 0) {
        const startCol = existingHeaders.length + 1;
        sheet.getRange(1, startCol, 1, missingHeaders.length).setValues([missingHeaders]);
        formatHeaderRange(sheet.getRange(1, startCol, 1, missingHeaders.length));
        hasilSetup.push({ sheet: schema.name, status: 'Dimutakhirkan (Ditambahkan: ' + missingHeaders.join(', ') + ')' });
        Logger.log('[MIGRASI] Menambahkan kolom baru pada ' + schema.name + ': ' + missingHeaders.join(', '));
      } else {
        hasilSetup.push({ sheet: schema.name, status: 'Struktur Sesuai & Lengkap' });
      }
    }

    // 5. Bekukan baris pertama (Freeze Top Row)
    sheet.setFrozenRows(1);
  });

  // Hapus 'Sheet1' default jika kosong dan ada sheet lain
  hapusSheetDefaultJikaKosong(ss);

  // Inisialisasi Akun Admin Default & Konfigurasi Awal
  inisialisasiDataAwal(ss);

  const endTime = new Date();
  const durasiMs = endTime.getTime() - startTime.getTime();
  Logger.log('>>> SETUP DATABASE SELESAI (' + durasiMs + ' ms)');

  return {
    success: true,
    message: 'Setup database berhasil diselesaikan dalam ' + durasiMs + ' ms',
    timestamp: new Date().toISOString(),
    detail: hasilSetup
  };
}

/**
 * Format Visual Header Sheet (Background Biru, Huruf Putih Bold, Auto Resize)
 */
function formatHeaderRow(sheet, totalKolom) {
  if (totalKolom <= 0) return;
  const headerRange = sheet.getRange(1, 1, 1, totalKolom);
  formatHeaderRange(headerRange);
  for (let c = 1; c <= totalKolom; c++) {
    sheet.autoResizeColumn(c);
  }
}

function formatHeaderRange(range) {
  range.setBackground(CONFIG.HEADER_COLOR_BG)
       .setFontColor(CONFIG.HEADER_COLOR_TEXT)
       .setFontWeight('bold')
       .setFontFamily('Roboto')
       .setFontSize(10)
       .setHorizontalAlignment('center')
       .setVerticalAlignment('middle')
       .setWrap(false);
}

/**
 * Membersihkan Sheet1 bawaan Spreadsheet baru jika sudah tidak diperlukan
 */
function hapusSheetDefaultJikaKosong(ss) {
  const allSheets = ss.getSheets();
  if (allSheets.length > 1) {
    const sheet1 = ss.getSheetByName('Sheet1') || ss.getSheetByName('Sheet 1');
    if (sheet1 && sheet1.getLastRow() === 0 && sheet1.getLastColumn() === 0) {
      try {
        ss.deleteSheet(sheet1);
        Logger.log('[INFO] Sheet1 default yang kosong telah dihapus.');
      } catch (e) {
        // Abaikan jika tidak diizinkan
      }
    }
  }
}

/**
 * Inisialisasi Data Awal (Akun Pengguna Admin & Nilai Pengaturan Default)
 */
function inisialisasiDataAwal(ss) {
  // 1. Cek sheet USERS
  const userSheet = ss.getSheetByName('USERS');
  if (userSheet && userSheet.getLastRow() <= 1) {
    // Tambahkan 1 akun administrator default jika kosong
    // Kata sandi default: admin123 (wajib diganti setelah login pertama)
    userSheet.appendRow([
      'USR-001',
      'admin',
      'admin123', // Dalam produksi, gunakan hash SHA-256
      'Administrator Utama',
      'Admin',
      'admin@sekolah.sch.id',
      '081234567890',
      'Aktif',
      '',
      Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss')
    ]);
    Logger.log('[DATA AWAL] Akun Admin default (admin / admin123) berhasil dibuat.');
  }

  // 2. Cek sheet PENGATURAN_APLIKASI
  const settingSheet = ss.getSheetByName('PENGATURAN_APLIKASI');
  if (settingSheet && settingSheet.getLastRow() <= 1) {
    const defaultSettings = [
      ['NAMA_APLIKASI', CONFIG.APP_NAME, 'Identitas', 'Nama resmi aplikasi web', Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss')],
      ['NAMA_INSTANSI', 'Instansi / Lembaga Anda', 'Identitas', 'Nama organisasi pada kop laporan', Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss')],
      ['ZONA_WAKTU', CONFIG.TIMEZONE, 'Sistem', 'Zona waktu pencatatan transaksi', Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss')],
      ['IZINKAN_REGISTRASI_BARU', 'TIDAK', 'Keamanan', 'Apakah pendaftaran mandiri diaktifkan', Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss')]
    ];
    defaultSettings.forEach(function(row) {
      settingSheet.appendRow(row);
    });
    Logger.log('[DATA AWAL] Nilai konfigurasi default berhasil disuntikkan.');
  }
}

/**
 * Fungsi Pengecekan Kesehatan Koneksi & Database (Health Check)
 */
function testDatabaseConnection() {
  try {
    const ss = CONFIG.SPREADSHEET_ID ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
    const sheetNames = ss.getSheets().map(function(s) { return s.getName(); });
    Logger.log('Koneksi Sukses! Sheet yang ditemukan: ' + sheetNames.join(', '));
    return {
      status: 'ONLINE',
      spreadsheetName: ss.getName(),
      totalSheets: sheetNames.length,
      sheets: sheetNames
    };
  } catch (e) {
    Logger.log('Koneksi Gagal: ' + e.message);
    return {
      status: 'OFFLINE',
      error: e.message
    };
  }
}
`;
}
