<?php
declare(strict_types=1);

/**
 * Sintesis Master Prompt Google Apps Script (PHP 8.4)
 * GAS PROMPT BUILDER AI
 */

require_once __DIR__ . '/schema_generator.php';
require_once __DIR__ . '/gas_generator.php';

function synthesizeMasterPrompt(array $params): string {
    $appName = trim($params['appName'] ?? 'Aplikasi Google Apps Script');
    $category = $params['category'] ?? 'Sistem Informasi';
    $description = trim($params['description'] ?? '');
    $backend = $params['backend'] ?? 'Google Apps Script dan Google Sheets';
    $detailLevel = $params['detailLevel'] ?? 'Lengkap/Profesional';
    $features = $params['selectedFeatures'] ?? [];
    $theme = $params['colorTheme'] ?? [];
    $schemas = $params['databaseSchema'] ?? generateDatabaseSchema([
        'appName' => $appName,
        'description' => $description,
        'category' => $category,
        'selectedFeatures' => $features
    ]);

    $sidebarColor = $theme['sidebarColor'] ?? '#0f172a';
    $mainPageColor = $theme['mainPageColor'] ?? '#f8fafc';
    $cardColor = $theme['cardColor'] ?? '#ffffff';
    $accentColor = $theme['accentColor'] ?? '#2563eb';
    $presetName = $theme['presetName'] ?? 'Modern Slate (Kontras Berpadu)';

    $featureListText = empty($features) 
        ? '- CRUD Data lengkap, Ekspor Data, Desain Responsif, Audit Trail' 
        : implode("\n", array_map(fn($f) => "- {$f}", $features));

    // Skema sheet markdown
    $schemaTablesMarkdown = '';
    foreach ($schemas as $s) {
        $sheetName = $s['name'] ?? 'SHEET';
        $sheetDesc = $s['description'] ?? '';
        $pk = $s['primaryKey'] ?? '-';
        $rel = $s['relations'] ?? '-';

        $tableRows = '';
        if (!empty($s['headers'])) {
            foreach ($s['headers'] as $h) {
                $hName = $h['name'] ?? '';
                $hType = $h['type'] ?? 'STRING';
                $hReq = !empty($h['required']) ? 'Wajib' : 'Opsional';
                $hRule = $h['validationRule'] ?? '-';
                $hSample = $h['sampleValue'] ?? '-';
                $tableRows .= "| `{$hName}` | `{$hType}` | {$hReq} | {$hRule} | {$hSample} |\n";
            }
        }

        $schemaTablesMarkdown .= <<<MD

#### Sheet: `{$sheetName}`
*Deskripsi:* {$sheetDesc}  
*Primary Key:* `{$pk}` | *Relasi:* {$rel}

| Nama Kolom Header | Tipe Data | Keharusan | Aturan Validasi | Contoh Nilai |
| :--- | :--- | :--- | :--- | :--- |
{$tableRows}

MD;
    }

    $gasCode = generateGasDatabaseSetupCode($appName, $schemas);

    return <<<PROMPT
## 1. PERAN AI

Anda adalah Senior Full-Stack Developer, UI/UX Designer, Database Architect, dan Software Engineer profesional. Tugas Anda adalah membangun aplikasi **{$appName}** yang modern, lengkap, responsif, mudah digunakan, dan siap dikembangkan menjadi aplikasi operasional {$category} sungguhan.

Jangan hanya membuat desain atau prototype. Buat aplikasi dengan fitur yang benar-benar berfungsi, navigasi terhubung, proses operasional berjalan, data tersimpan, serta laporan dan dokumen dapat dicetak atau diunduh.

Bantu saya buatkan aplikasi dengan arsitektur komprehensif sebagai berikut:

---

## BAGIAN I: IDENTITAS, ARSITEKTUR GANDA & ATURAN SKEMA WARNA
1. **Identitas Aplikasi**: Membangun aplikasi web resmi **{$appName}** pada domain/lingkungan Google Apps Script (Web App) berstandar industri dengan kategori **{$category}**.
2. **Arsitektur Ganda (Dual-Portal System)**:
   - **Portal Publik (Frontend Pengunjung)**: Halaman portal interaktif, responsif, dengan header kontak, menu navigasi dropdown, slider berita/informasi, formulir interaktif, dan tombol akses login.
   - **Panel Kontrol Admin Terpadu (Backend Management)**: Dashboard manajemen terproteksi otentikasi role-based, sidebar navigasi penuh fitur dengan indikator angka badge real-time, grafik statistik, dan tabel CRUD data.
3. **Aturan Skema Warna Berkontras Serasi (Palette: {$presetName})**:
   - **Warna Sidebar Menu**: `{$sidebarColor}` (Warna gelap tegas yang memberikan hierarki visual jelas, fokus, dan profesional).
   - **Warna Halaman Utama (Main Viewport)**: `{$mainPageColor}` (Warna cerah lembut yang nyaman di mata untuk membaca data dalam durasi lama).
   - **Warna Card Konten**: `{$cardColor}` (Putih bersih dengan bayangan lembut `shadow-sm` dan border halus `border-slate-200` agar konten terlihat melayang elegan).
   - **Warna Aksen & Tombol Utama**: `{$accentColor}` (Warna kontras yang menarik perhatian untuk tombol Call-To-Action, status badge aktif, dan highlight data).
4. **Prinsip Bebas Placeholder**: Seluruh elemen antarmuka, opsi dropdown, modal, tabel, dan formula WAJIB memiliki data simulasi riil, lengkap, dan siap dicoba tanpa placeholder kosong.

---

## BAGIAN II: SPESIFIKASI FITUR UTAMA & KEBUTUHAN PENGGUNA
{$featureListText}

5. **Deskripsi Kebutuhan Operasional**:
   {$description}

6. **Tingkat Kedalaman & Detail**: Berstandar **{$detailLevel}**, mengimplementasikan penanganan error komprehensif (try-catch, toast notification, feedback validasi formulir real-time, loading spinner saat transaksi berlangsung).
7. **Arsitektur Backend**: Menggunakan arsitektur **{$backend}**.

---

## BAGIAN III: RANCANGAN DATABASE LENGKAP & STRUKTUR TABEL
8. Database utama dikelola secara sistematis dengan tabel-tabel berikut:
{$schemaTablesMarkdown}

---

## BAGIAN IV: KODE MANDIRI SETUP DATABASE OTOMATIS (Google Apps Script)
9. Kode Google Apps Script untuk inisialisasi sheet dan header secara otomatis saat pertama kali dideploy:

```javascript
{$gasCode}
```

---

## BAGIAN V: PANDUAN DEPLOYMENT & KRITERIA PENERIMAAN
10. **Panduan Deployment Google Apps Script**:
    - Buka Google Spreadsheet baru.
    - Buka menu *Ekstensi > Apps Script*.
    - Buat file `Kode.gs` untuk routing backend (`doGet`, fungsi CRUD, upload, dan migrasi).
    - Jalankan fungsi `setupDatabase()` sekali untuk membuat seluruh sheet dan header.
    - Klik *Deploy > New Deployment*, pilih jenis *Web app*, set *Execute as: Me*, dan *Who has access: Anyone*.
    - Salin Web App URL dan gunakan sebagai endpoint operasional.
PROMPT;
}
