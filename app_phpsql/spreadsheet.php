<?php
declare(strict_types=1);

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/helpers/utils.php';
require_once __DIR__ . '/helpers/schema_generator.php';
require_once __DIR__ . '/helpers/gas_generator.php';

requireAdmin();

$activeNav = 'spreadsheet';
$pageTitle = 'Generator Skema Spreadsheet & Database';
$topbarTitle = 'Generator Skema Spreadsheet';
$topbarSubtitle = 'Arsitektur tabel, tipe data, validasi, dan kode setup otomatis Google Apps Script';

$user = currentUser();

$appName = trim($_POST['appName'] ?? 'Portal Web SMAN 1 Unggulan');
$category = $_POST['category'] ?? 'Sekolah/Madrasah';
$description = trim($_POST['description'] ?? 'Sistem administrasi portal sekolah dengan berita, data siswa, guru, agenda, dan absensi.');
$namingStyle = $_POST['namingStyle'] ?? setting('sheetNamingStyle', 'UPPERCASE');

$schemas = generateDatabaseSchema([
    'appName' => $appName,
    'description' => $description,
    'category' => $category,
    'namingStyle' => $namingStyle,
    'selectedFeatures' => ['Login dan logout', 'Hak akses berdasarkan role', 'CRUD data lengkap', 'Export Excel', 'Audit log']
]);

$gasCode = generateGasDatabaseSetupCode($appName, $schemas);

// Buat SQL DDL MySQL 8.0
$sqlDdl = "-- Skema SQL Otomatis untuk MySQL 8.0\n-- Dihasilkan oleh GAS Prompt Builder AI\n\n";
foreach ($schemas as $s) {
    $tableName = strtolower($s['name']);
    $sqlDdl .= "CREATE TABLE IF NOT EXISTS `{$tableName}` (\n";
    $colDefs = [];
    $pk = $s['primaryKey'] ?? 'id';
    $hasPk = false;

    foreach ($s['headers'] as $h) {
        $colName = strtolower($h['name']);
        $type = match ($h['type']) {
            'NUMBER' => 'INT',
            'CURRENCY' => 'DECIMAL(15,2)',
            'DATE' => 'DATE',
            'DATETIME' => 'DATETIME',
            'TEXTAREA' => 'LONGTEXT',
            'ENUM' => 'VARCHAR(50)',
            default => 'VARCHAR(255)'
        };
        $req = !empty($h['required']) ? 'NOT NULL' : 'NULL';
        if (!empty($h['isPrimaryKey'])) {
            $hasPk = true;
            $colDefs[] = "  `{$colName}` {$type} {$req}";
        } else {
            $colDefs[] = "  `{$colName}` {$type} {$req}";
        }
    }
    if ($hasPk) {
        $colDefs[] = "  PRIMARY KEY (`" . strtolower($pk) . "`)";
    }
    $sqlDdl .= implode(",\n", $colDefs) . "\n) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;\n\n";
}

include __DIR__ . '/includes/header.php';
?>

<div class="flex flex-1 min-h-[calc(100vh-4rem)]">
  <?php include __DIR__ . '/includes/sidebar.php'; ?>

  <main class="flex-1 min-w-0 flex flex-col bg-slate-100/70">
    <?php include __DIR__ . '/includes/topbar.php'; ?>

    <div class="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">

      <!-- Form Generator Param -->
      <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div class="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div>
            <h2 class="text-base font-bold text-slate-900">Konfigurator Skema Database</h2>
            <p class="text-xs text-slate-500">Tentukan parameter untuk meregenerasi seluruh sheet dan header kolom</p>
          </div>
          <span class="px-3 py-1 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-xs font-semibold">
            Menu Administrator
          </span>
        </div>

        <form method="POST" action="spreadsheet.php" class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Nama Aplikasi</label>
            <input type="text" name="appName" value="<?= e($appName) ?>" class="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl" required />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
            <input type="text" name="category" value="<?= e($category) ?>" class="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl" required />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Gaya Huruf Sheet</label>
            <select name="namingStyle" class="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl">
              <option value="UPPERCASE" <?= $namingStyle === 'UPPERCASE' ? 'selected' : '' ?>>UPPERCASE (Contoh: SISWA)</option>
              <option value="snake_case" <?= $namingStyle === 'snake_case' ? 'selected' : '' ?>>snake_case (Contoh: data_siswa)</option>
              <option value="CamelCase" <?= $namingStyle === 'CamelCase' ? 'selected' : '' ?>>CamelCase (Contoh: DataSiswa)</option>
            </select>
          </div>
          <div class="sm:col-span-3">
            <label class="block text-xs font-bold text-slate-700 mb-1">Deskripsi Ringkas</label>
            <input type="text" name="description" value="<?= e($description) ?>" class="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl" />
          </div>
          <div class="sm:col-span-3 flex justify-end">
            <button type="submit" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer">
              Regenerasi Skema Database
            </button>
          </div>
        </form>
      </div>

      <!-- Action Toolbar -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h3 class="text-sm font-bold text-slate-900">
          Hasil Skema: <?= count($schemas) ?> Sheet Teridentifikasi
        </h3>
        <div class="flex items-center gap-2">
          <button onclick="copyGasScript()" class="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <i data-lucide="copy" class="w-4 h-4"></i> Salin Kode Apps Script
          </button>
          <button onclick="toggleSqlModal()" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <i data-lucide="database" class="w-4 h-4"></i> Ekspor SQL MySQL 8.0
          </button>
        </div>
      </div>

      <!-- Sheet Cards -->
      <div class="space-y-4">
        <?php foreach ($schemas as $s): ?>
          <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-3">
            <div class="flex items-center justify-between border-b border-slate-100 pb-3">
              <div class="flex items-center gap-2">
                <span class="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                  <i data-lucide="table" class="w-4 h-4"></i>
                </span>
                <div>
                  <h4 class="text-sm font-bold text-slate-900"><?= e($s['name']) ?></h4>
                  <p class="text-xs text-slate-500"><?= e($s['description']) ?></p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold font-mono">
                  PK: <?= e($s['primaryKey']) ?>
                </span>
                <span class="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold">
                  <?= count($s['headers']) ?> Kolom
                </span>
              </div>
            </div>

            <!-- Table of Columns -->
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead class="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th class="p-2.5">Header Kolom</th>
                    <th class="p-2.5">Tipe Data</th>
                    <th class="p-2.5">Keharusan</th>
                    <th class="p-2.5">Aturan Validasi</th>
                    <th class="p-2.5">Contoh Nilai</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 text-slate-600">
                  <?php foreach ($s['headers'] as $h): ?>
                    <tr class="hover:bg-slate-50/50">
                      <td class="p-2.5 font-mono font-bold text-slate-900"><?= e($h['name']) ?></td>
                      <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-slate-100 font-mono text-[10px]"><?= e($h['type']) ?></span></td>
                      <td class="p-2.5"><?= !empty($h['required']) ? '<span class="text-rose-600 font-semibold">Wajib</span>' : 'Opsional' ?></td>
                      <td class="p-2.5"><?= e($h['validationRule'] ?? '-') ?></td>
                      <td class="p-2.5 font-mono text-slate-500"><?= e($h['sampleValue'] ?? '-') ?></td>
                    </tr>
                  <?php endforeach; ?>
                </tbody>
              </table>
            </div>
          </div>
        <?php endforeach; ?>
      </div>

    </div>

    <!-- Hidden Raw GAS Code for copy -->
    <pre id="rawGasCode" class="hidden"><?= e($gasCode) ?></pre>

    <!-- Modal SQL MySQL 8.0 DDL -->
    <div id="sqlModal" class="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 hidden">
      <div class="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
            <i data-lucide="database" class="w-4 h-4 text-blue-600"></i>
            <span>Ekspor Skema SQL (MySQL 8.0)</span>
          </h3>
          <button onclick="toggleSqlModal()" class="text-slate-400 hover:text-slate-600"><i data-lucide="x" class="w-5 h-5"></i></button>
        </div>
        <div class="p-4 bg-slate-900 rounded-2xl text-cyan-300 font-mono text-xs leading-relaxed max-h-96 overflow-y-auto whitespace-pre-wrap select-all">
          <div id="sqlRawCode"><?= e($sqlDdl) ?></div>
        </div>
        <div class="flex justify-end gap-2">
          <button onclick="toggleSqlModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold">Tutup</button>
          <button onclick="copySqlDdl()" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700">Salin SQL</button>
        </div>
      </div>
    </div>

    <?php include __DIR__ . '/includes/footer.php'; ?>
  </main>
</div>

<script>
  function copyGasScript() {
    const code = document.getElementById('rawGasCode').innerText;
    navigator.clipboard.writeText(code).then(() => {
      alert('Kode Google Apps Script setupDatabase() berhasil disalin!');
    });
  }

  function toggleSqlModal() {
    document.getElementById('sqlModal').classList.toggle('hidden');
  }

  function copySqlDdl() {
    const code = document.getElementById('sqlRawCode').innerText;
    navigator.clipboard.writeText(code).then(() => {
      alert('Skema SQL MySQL 8.0 berhasil disalin ke clipboard!');
    });
  }
</script>
