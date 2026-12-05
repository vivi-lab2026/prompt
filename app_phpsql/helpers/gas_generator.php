<?php
declare(strict_types=1);

/**
 * Generator Kode Google Apps Script setupDatabase() (PHP 8.4)
 * GAS PROMPT BUILDER AI
 */

function generateGasDatabaseSetupCode(string $appName, array $schemas): string {
    $schemaDefinitions = array_map(function ($s) {
        $headers = [];
        if (!empty($s['headers'])) {
            foreach ($s['headers'] as $h) {
                $headers[] = is_array($h) ? ($h['name'] ?? '') : (string)$h;
            }
        }
        return [
            'name' => $s['name'] ?? 'SHEET',
            'description' => $s['description'] ?? '',
            'headers' => $headers
        ];
    }, $schemas);

    $schemaJson = json_encode($schemaDefinitions, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    $cleanAppName = addslashes($appName ?: 'Aplikasi Google Apps Script');

    return <<<JS
/**
 * ==============================================================================
 * KODE OTOMATIS SETUP DATABASE GOOGLE APPS SCRIPT
 * Aplikasi: {$cleanAppName}
 * Dihasilkan oleh: GAS PROMPT BUILDER AI (Edisi PHP 8.4 & MySQL 8.0 Clone)
 * Timezone: Asia/Jakarta
 * ==============================================================================
 * PETUNJUK MENJALANKAN:
 * 1. Buka Google Spreadsheet baru atau yang sudah ada.
 * 2. Klik menu 'Ekstensi' > 'Apps Script'.
 * 3. Hapus kode lama pada 'Kode.gs', lalu tempelkan seluruh kode ini.
 * 4. Simpan proyek script dan pilih fungsi 'setupDatabase' pada toolbar.
 * 5. Klik 'Jalankan' (Run) dan berikan otorisasi izin jika diminta.
 * ==============================================================================
 */

const CONFIG = {
  SPREADSHEET_ID: '', // Kosongkan jika script menempel pada spreadsheet (Container-bound)
  TIMEZONE: 'Asia/Jakarta',
  APP_NAME: '{$cleanAppName}',
  HEADER_COLOR_BG: '#1a73e8', // Google Blue
  HEADER_COLOR_TEXT: '#ffffff'
};

const DATABASE_SCHEMAS = {$schemaJson};

function setupDatabase() {
  const startTime = new Date();
  Logger.log('>>> MEMULAI SETUP DATABASE: ' + CONFIG.APP_NAME);
  
  let ss;
  try {
    if (CONFIG.SPREADSHEET_ID && CONFIG.SPREADSHEET_ID.trim() !== '') {
      ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID.trim());
    } else {
      ss = SpreadsheetApp.getActiveSpreadsheet();
    }
  } catch (err) {
    Logger.log('ERROR: Gagal membuka Spreadsheet. ' + err.message);
    throw new Error('Pastikan Spreadsheet ID valid atau script menempel pada file spreadsheet.');
  }

  const existingSheets = ss.getSheets().map(s => s.getName());
  let createdCount = 0;
  let updatedCount = 0;

  DATABASE_SCHEMAS.forEach(schema => {
    let sheet;
    const exists = existingSheets.indexOf(schema.name) !== -1;

    if (!exists) {
      sheet = ss.insertSheet(schema.name);
      createdCount++;
      Logger.log('+ Sheet baru dibuat: [' + schema.name + ']');
    } else {
      sheet = ss.getSheetByName(schema.name);
      updatedCount++;
      Logger.log('~ Sheet sudah ada, memverifikasi header: [' + schema.name + ']');
    }

    if (schema.headers && schema.headers.length > 0) {
      const lastRow = sheet.getLastRow();
      const lastCol = sheet.getLastColumn();

      if (lastRow === 0 || lastCol === 0) {
        // Tulis header baru
        const headerRange = sheet.getRange(1, 1, 1, schema.headers.length);
        headerRange.setValues([schema.headers]);
        headerRange.setBackground(CONFIG.HEADER_COLOR_BG);
        headerRange.setFontColor(CONFIG.HEADER_COLOR_TEXT);
        headerRange.setFontWeight('bold');
        headerRange.setHorizontalAlignment('center');
        sheet.setFrozenRows(1);
        sheet.autoResizeColumns(1, schema.headers.length);
      }
    }
  });

  const duration = ((new Date() - startTime) / 1000).toFixed(2);
  Logger.log('>>> SELESAI: ' + createdCount + ' sheet dibuat, ' + updatedCount + ' sheet diverifikasi (' + duration + ' detik).');
}
JS;
}
