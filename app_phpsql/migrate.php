<?php
declare(strict_types=1);

/**
 * ==============================================================================
 * SCRIPT MIGRASI DATABASE MYSQL 8.0 & CLONE ENGINE (PHP 8.4)
 * GAS PROMPT BUILDER AI
 * Dibuat oleh: DiengMedia Migration System (PIN: 654321)
 * ==============================================================================
 */

$isCli = (php_sapi_name() === 'cli');

$dbHost = $_POST['host'] ?? (getenv('DB_HOST') ?: '127.0.0.1');
$dbPort = $_POST['port'] ?? (getenv('DB_PORT') ?: '3306');
$dbUser = $_POST['user'] ?? (getenv('DB_USER') ?: 'root');
$dbPass = $_POST['pass'] ?? (getenv('DB_PASS') !== false ? getenv('DB_PASS') : '');
$dbName = $_POST['name'] ?? (getenv('DB_NAME') ?: 'gas_prompt_builder');
$pin = $_POST['pin'] ?? ($_GET['pin'] ?? '');

$pinRequired = '654321';
$status = 'idle';
$messages = [];
$tableStats = [];

// Cek versi PHP
$phpVersion = PHP_VERSION;
$isPhp84OrNewer = version_compare($phpVersion, '8.2.0', '>=');

// Jalankan migrasi jika POST atau CLI
if ($isCli || ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['run_migration'])) || isset($_GET['auto_create'])) {
    if (!$isCli && !isset($_GET['auto_create']) && $pin !== $pinRequired) {
        $messages[] = ['type' => 'error', 'text' => 'PIN Verifikasi salah! Gunakan PIN (654321).'];
        $status = 'error';
    } else {
        try {
            // 1. Hubungkan ke MySQL server (tanpa database terlebih dahulu)
            $messages[] = ['type' => 'info', 'text' => "Menghubungkan ke MySQL Server {$dbHost}:{$dbPort} sebagai user '{$dbUser}'..."];
            $pdo = new PDO("mysql:host={$dbHost};port={$dbPort};charset=utf8mb4", $dbUser, $dbPass, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
            ]);
            $messages[] = ['type' => 'success', 'text' => 'Koneksi ke MySQL Server berhasil!'];

            // 2. Buat database jika belum ada
            $messages[] = ['type' => 'info', 'text' => "Membuat database `{$dbName}` jika belum ada..."];
            $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$dbName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            $pdo->exec("USE `{$dbName}`");
            $messages[] = ['type' => 'success', 'text' => "Database `{$dbName}` aktif."];

            // 3. Baca dan eksekusi database.sql
            $sqlFile = __DIR__ . '/database.sql';
            if (!file_exists($sqlFile)) {
                throw new RuntimeException("File database.sql tidak ditemukan di {$sqlFile}");
            }

            $messages[] = ['type' => 'info', 'text' => 'Mengeksekusi skema tabel dari database.sql...'];
            $sqlContent = file_get_contents($sqlFile);

            // Eksekusi SQL
            $pdo->exec($sqlContent);
            $messages[] = ['type' => 'success', 'text' => 'Seluruh tabel dan data awal (seeds) berhasil diimpor!'];

            // 4. Hitung statistik tabel
            $tables = ['users', 'app_settings', 'prompt_templates', 'app_prompts', 'audit_logs'];
            foreach ($tables as $t) {
                try {
                    $cnt = (int)$pdo->query("SELECT COUNT(*) FROM `{$t}`")->fetchColumn();
                    $tableStats[$t] = $cnt;
                    $messages[] = ['type' => 'success', 'text' => "Tabel `{$t}`: {$cnt} data tercatat."];
                } catch (\Throwable $e) {
                    $tableStats[$t] = 0;
                }
            }

            $status = 'success';
        } catch (\Throwable $e) {
            $status = 'error';
            $messages[] = ['type' => 'error', 'text' => 'Gagal menjalankan migrasi: ' . $e->getMessage()];
        }
    }
}

if ($isCli) {
    echo "=== MIGRATION SCRIPT FOR PHP 8.4 & MYSQL 8.0 ===\n";
    foreach ($messages as $m) {
        echo "[{$m['type']}] {$m['text']}\n";
    }
    exit($status === 'success' ? 0 : 1);
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Migrasi Database MySQL 8.0 - GAS Prompt Builder AI</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
  <script src="https://unpkg.com/lucide@latest"></script>
  <style> body { font-family: 'Inter', sans-serif; } </style>
</head>
<body class="min-h-screen bg-slate-900 text-slate-100 p-4 sm:p-8 flex items-center justify-center">

  <div class="max-w-2xl w-full bg-slate-950/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
    
    <!-- Header -->
    <div class="flex items-center gap-3 border-b border-slate-800 pb-4">
      <div class="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 flex items-center justify-center text-white shadow-lg">
        <i data-lucide="database" class="w-6 h-6"></i>
      </div>
      <div>
        <h1 class="text-lg sm:text-xl font-black text-white tracking-tight">Migrasi Database MySQL 8.0 &amp; PHP 8.4</h1>
        <p class="text-xs text-slate-400">Clone 100% Fitur GAS Prompt Builder AI ke Arsitektur Relasional</p>
      </div>
    </div>

    <!-- Status Server Badge -->
    <div class="p-3.5 bg-slate-900 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
      <div class="flex items-center gap-2">
        <span class="w-2.5 h-2.5 rounded-full <?= $isPhp84OrNewer ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400' ?>"></span>
        <span>PHP Runtime: <strong class="text-white font-mono"><?= $phpVersion ?></strong></span>
      </div>
      <div class="flex items-center gap-1.5 text-slate-400">
        <i data-lucide="shield-check" class="w-4 h-4 text-emerald-400"></i>
        <span>PIN Otorisasi: <strong class="text-amber-400 font-mono">654321</strong></span>
      </div>
    </div>

    <!-- Logs / Messages if run -->
    <?php if (!empty($messages)): ?>
      <div class="space-y-2 p-4 rounded-2xl bg-slate-900/90 border border-slate-800 max-h-60 overflow-y-auto font-mono text-xs">
        <?php foreach ($messages as $msg): ?>
          <div class="flex items-start gap-2 <?= $msg['type'] === 'success' ? 'text-emerald-400' : ($msg['type'] === 'error' ? 'text-rose-400' : 'text-blue-400') ?>">
            <span class="font-bold">[<?= strtoupper($msg['type']) ?>]</span>
            <span><?= e($msg['text']) ?></span>
          </div>
        <?php endforeach; ?>
      </div>
    <?php endif; ?>

    <?php if ($status === 'success'): ?>
      <div class="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 space-y-3">
        <div class="flex items-center gap-2 font-bold text-sm">
          <i data-lucide="check-circle-2" class="w-5 h-5 text-emerald-400"></i>
          <span>Migrasi Selesai! Database MySQL 8.0 Siap Digunakan.</span>
        </div>
        <p class="text-xs text-slate-300">
          Seluruh tabel (users, app_settings, prompt_templates, app_prompts, audit_logs) telah dibuat dan diisi dengan data awal lengkap.
        </p>
        <div class="flex flex-wrap gap-2 pt-2">
          <a href="login.php" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all">
            Buka Halaman Login Aplikasi &rarr;
          </a>
          <a href="index.php" class="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700">
            Masuk ke Dashboard
          </a>
        </div>
      </div>
    <?php else: ?>
      <!-- Migration Form -->
      <form method="POST" action="migrate.php" class="space-y-4">
        <input type="hidden" name="run_migration" value="1" />

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-300 mb-1">Host MySQL</label>
            <input type="text" name="host" value="<?= e($dbHost) ?>" class="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-white focus:border-blue-500" required />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-300 mb-1">Port MySQL</label>
            <input type="text" name="port" value="<?= e($dbPort) ?>" class="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-white focus:border-blue-500" required />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-300 mb-1">Nama Database</label>
            <input type="text" name="name" value="<?= e($dbName) ?>" class="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-white focus:border-blue-500" required />
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-300 mb-1">User MySQL</label>
            <input type="text" name="user" value="<?= e($dbUser) ?>" class="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-white focus:border-blue-500" required />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-xs font-bold text-slate-300 mb-1">Password MySQL</label>
            <input type="password" name="pass" value="<?= e($dbPass) ?>" placeholder="(Kosongkan jika default XAMPP)" class="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-white focus:border-blue-500" />
          </div>
          <div class="sm:col-span-2">
            <label class="block text-xs font-bold text-amber-300 mb-1 flex items-center justify-between">
              <span>PIN Verifikasi Otorisasi Migrasi</span>
              <span class="text-[10px] text-slate-400">PIN Wajib: 654321</span>
            </label>
            <input type="password" name="pin" value="<?= e($pin) ?>" placeholder="Masukkan PIN (654321)" class="w-full px-3.5 py-2.5 bg-slate-900 border border-amber-500/50 rounded-xl text-sm font-mono text-amber-300 tracking-widest focus:border-amber-400" required />
          </div>
        </div>

        <div class="pt-2">
          <button type="submit" class="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all">
            <i data-lucide="play" class="w-4 h-4"></i>
            <span>Jalankan Migrasi &amp; Setup Database MySQL 8.0</span>
          </button>
        </div>
      </form>
    <?php endif; ?>

    <!-- Catatan Kaki: by DiengMedia -->
    <div class="pt-4 border-t border-slate-800 text-center text-xs text-slate-500">
      catatan kaki by <strong class="text-slate-400">DiengMedia</strong> &bull; Migration PIN: 654321
    </div>
  </div>

  <script>
    if (window.lucide) lucide.createIcons();
  </script>
</body>
</html>
