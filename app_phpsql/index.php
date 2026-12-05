<?php
declare(strict_types=1);

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/helpers/utils.php';

requireAuth();

$activeNav = 'dashboard';
$pageTitle = 'Dashboard Ringkasan';
$topbarTitle = 'Dashboard Ringkasan';
$topbarSubtitle = 'Pusat statistik aktivitas, pintasan cepat, dan informasi prompt';

$user = currentUser();
$isAdminUser = isAdmin();

// Ambil data statistik dari MySQL
$db = db();
$totalPrompts = (int)$db->query("SELECT COUNT(*) FROM app_prompts")->fetchColumn();
$totalTemplates = (int)$db->query("SELECT COUNT(*) FROM prompt_templates")->fetchColumn();
$totalUsers = (int)$db->query("SELECT COUNT(*) FROM users")->fetchColumn();
$totalCategories = (int)$db->query("SELECT COUNT(DISTINCT category) FROM app_prompts")->fetchColumn();

// Ambil 6 prompt terbaru
$stmt = $db->query("SELECT * FROM app_prompts ORDER BY created_at DESC LIMIT 6");
$recentPrompts = $stmt->fetchAll();

include __DIR__ . '/includes/header.php';
?>

<div class="flex flex-1 min-h-[calc(100vh-4rem)]">
  <?php include __DIR__ . '/includes/sidebar.php'; ?>

  <!-- Main Viewport -->
  <main class="flex-1 min-w-0 flex flex-col bg-slate-100/70">
    <?php include __DIR__ . '/includes/topbar.php'; ?>

    <div class="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">
      
      <!-- Welcome Banner -->
      <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 text-white p-6 sm:p-8 shadow-xl">
        <div class="relative z-10 max-w-2xl space-y-3">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-semibold">
            <i data-lucide="sparkles" class="w-3.5 h-3.5 text-blue-400"></i>
            <span>Mesin Generator Google Apps Script &bull; PHP 8.4 + MySQL 8.0</span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Selamat Datang, <?= e($user['name']) ?>!
          </h2>
          <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">
            <?= $isAdminUser 
              ? 'Anda memiliki hak akses <strong>Administrator Penuh</strong>: dapat membuat prompt, mengelola template, mengatur logo &amp; background login, mengelola pengguna, dan generate skema spreadsheet.' 
              : 'Anda login sebagai <strong>User Umum</strong>: dapat membuat prompt GAS baru, menggunakan template siap pakai, serta meninjau seluruh prompt yang telah dibuat oleh semua pengguna.' ?>
          </p>
          <div class="flex flex-wrap gap-3 pt-2">
            <a href="create.php" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all cursor-pointer">
              <i data-lucide="plus-circle" class="w-4 h-4"></i>
              <span>Buat Prompt Baru</span>
            </a>
            <a href="templates.php" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all cursor-pointer">
              <i data-lucide="book-template" class="w-4 h-4"></i>
              <span>Katalog Template</span>
            </a>
            <a href="migrate.php" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 font-semibold text-xs border border-emerald-500/40 transition-all cursor-pointer">
              <i data-lucide="database" class="w-4 h-4"></i>
              <span>Status Database MySQL 8.0</span>
            </a>
          </div>
        </div>
      </div>

      <!-- Stat Cards Grid -->
      <div class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Card 1 -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Prompt</p>
            <h3 class="text-2xl font-extrabold text-slate-900 mt-1"><?= $totalPrompts ?></h3>
            <span class="text-[11px] text-emerald-600 font-medium inline-flex items-center gap-1 mt-0.5">
              <i data-lucide="check-circle" class="w-3 h-3"></i> Tersimpan di MySQL
            </span>
          </div>
          <div class="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <i data-lucide="file-code-2" class="w-6 h-6"></i>
          </div>
        </div>

        <!-- Card 2 -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Template Prompt</p>
            <h3 class="text-2xl font-extrabold text-slate-900 mt-1"><?= $totalTemplates ?></h3>
            <span class="text-[11px] text-indigo-600 font-medium inline-flex items-center gap-1 mt-0.5">
              <i data-lucide="layers" class="w-3 h-3"></i> Siap Langsung Pakai
            </span>
          </div>
          <div class="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <i data-lucide="book-template" class="w-6 h-6"></i>
          </div>
        </div>

        <!-- Card 3 -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Kategori Aktif</p>
            <h3 class="text-2xl font-extrabold text-slate-900 mt-1"><?= max(1, $totalCategories) ?></h3>
            <span class="text-[11px] text-slate-500 font-medium inline-flex items-center gap-1 mt-0.5">
              Sekolah, Kas, Absensi, dll
            </span>
          </div>
          <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <i data-lucide="tag" class="w-6 h-6"></i>
          </div>
        </div>

        <!-- Card 4 -->
        <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Hak Akses Anda</p>
            <h3 class="text-base font-extrabold text-slate-900 mt-1 truncate">
              <?= $isAdminUser ? 'Administrator' : 'User Umum' ?>
            </h3>
            <span class="text-[11px] <?= $isAdminUser ? 'text-amber-600' : 'text-emerald-600' ?> font-medium inline-flex items-center gap-1 mt-0.5">
              <i data-lucide="<?= $isAdminUser ? 'shield-check' : 'user-check' ?>" class="w-3 h-3"></i>
              <?= $isAdminUser ? 'Akses Penuh Semua Menu' : 'Dashboard, Buat, Riwayat' ?>
            </span>
          </div>
          <div class="w-12 h-12 rounded-2xl <?= $isAdminUser ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600' ?> flex items-center justify-center shrink-0">
            <i data-lucide="<?= $isAdminUser ? 'shield-check' : 'user' ?>" class="w-6 h-6"></i>
          </div>
        </div>
      </div>

      <!-- Recent Prompts Section -->
      <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div class="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 class="text-base font-bold text-slate-900">Prompt Terbaru dari Semua User</h3>
            <p class="text-xs text-slate-500">Daftar blueprint aplikasi GAS yang telah dibuat dan disimpan ke database</p>
          </div>
          <a href="history.php" class="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1">
            <span>Lihat Semua</span>
            <i data-lucide="chevron-right" class="w-4 h-4"></i>
          </a>
        </div>

        <?php if (empty($recentPrompts)): ?>
          <div class="p-12 text-center space-y-3">
            <div class="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
              <i data-lucide="file-question" class="w-6 h-6"></i>
            </div>
            <p class="text-sm font-semibold text-slate-700">Belum ada prompt tersimpan</p>
            <p class="text-xs text-slate-500 max-w-sm mx-auto">Mulai dengan membuat prompt spesifikasi GAS pertama Anda atau gunakan template yang disediakan.</p>
            <a href="create.php" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs mt-2">
              <i data-lucide="plus-circle" class="w-4 h-4"></i> Buat Sekarang
            </a>
          </div>
        <?php else: ?>
          <div class="divide-y divide-slate-100">
            <?php foreach ($recentPrompts as $prompt): ?>
              <div class="p-5 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div class="min-w-0 space-y-1">
                  <div class="flex items-center gap-2">
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      <?= e($prompt['category']) ?>
                    </span>
                    <span class="text-xs text-slate-400">&bull;</span>
                    <span class="text-xs text-slate-500"><?= formatDate($prompt['created_at']) ?></span>
                  </div>
                  <h4 class="text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors">
                    <a href="result.php?id=<?= $prompt['id'] ?>"><?= e($prompt['title']) ?></a>
                  </h4>
                  <p class="text-xs text-slate-500 line-clamp-1">
                    <?= e($prompt['description']) ?>
                  </p>
                  <div class="flex items-center gap-3 pt-1 text-[11px] text-slate-400">
                    <span>Oleh: <strong class="text-slate-600"><?= e($prompt['author_name']) ?></strong></span>
                    <span>&bull;</span>
                    <span>Role: <span class="<?= $prompt['author_role'] === 'ADMIN' ? 'text-amber-600 font-semibold' : 'text-slate-600' ?>"><?= e($prompt['author_role']) ?></span></span>
                  </div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <a href="result.php?id=<?= $prompt['id'] ?>" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 font-semibold text-xs border border-slate-200 transition-colors flex items-center gap-1.5">
                    <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                    <span>Buka</span>
                  </a>
                </div>
              </div>
            <?php endforeach; ?>
          </div>
        <?php endif; ?>
      </div>

    </div>

    <?php include __DIR__ . '/includes/footer.php'; ?>
  </main>
</div>
