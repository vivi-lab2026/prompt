<?php
declare(strict_types=1);

$user = currentUser();
$isAdminUser = isAdmin();
$activeNav = $activeNav ?? 'dashboard';

// Hitung total riwayat prompt
$historyCount = 0;
try {
    $db = db();
    $historyCount = (int)$db->query("SELECT COUNT(*) FROM app_prompts")->fetchColumn();
} catch (\Throwable $e) {}

$appName = setting('appName', 'GAS PROMPT BUILDER AI');
$logoUrl = setting('appLogoUrl');
?>

<!-- SIDEBAR DESKTOP -->
<aside class="hidden lg:flex w-64 xl:w-72 bg-slate-900 border-r border-slate-800 flex-col shrink-0 text-slate-300 z-30 select-none shadow-xl">
  <!-- Brand / Header -->
  <div class="h-16 px-4 flex items-center justify-between border-b border-slate-800 bg-slate-950/40">
    <a href="index.php" class="flex items-center gap-3 min-w-0 group">
      <?php if (!empty($logoUrl)): ?>
        <img src="<?= e($logoUrl) ?>" alt="Logo" class="w-9 h-9 rounded-xl object-contain bg-white/10 p-1 border border-slate-700/60 shadow-sm shrink-0">
      <?php else: ?>
        <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0 group-hover:scale-105 transition-transform">
          <i data-lucide="file-code-2" class="w-5 h-5"></i>
        </div>
      <?php endif; ?>
      <div class="min-w-0 flex flex-col">
        <span class="text-sm font-bold text-white tracking-tight truncate leading-tight group-hover:text-blue-400 transition-colors">
          <?= e($appName) ?>
        </span>
        <div class="flex items-center gap-1.5 mt-0.5">
          <span class="text-[10px] text-slate-400 font-medium">PHP 8.4 + MySQL 8.0</span>
          <span class="px-1.5 py-0.2 text-[9px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded">v1.0</span>
        </div>
      </div>
    </a>
  </div>

  <!-- Primary Action: Buat Prompt Baru -->
  <div class="p-3">
    <a href="create.php" class="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-md shadow-blue-600/30 transition-all active:scale-[0.98]">
      <i data-lucide="plus-circle" class="w-4 h-4"></i>
      <span>Buat Prompt Baru</span>
    </a>
  </div>

  <!-- Navigation Links -->
  <div class="flex-1 overflow-y-auto px-3 space-y-5 py-2">
    <!-- Menu Utama -->
    <div>
      <div class="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400/80">Menu Utama</div>
      <div class="space-y-1">
        <a href="index.php" class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all <?= $activeNav === 'dashboard' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/80' ?>">
          <div class="flex items-center gap-3">
            <i data-lucide="layout-dashboard" class="w-4 h-4 <?= $activeNav === 'dashboard' ? 'text-white' : 'text-slate-400' ?>"></i>
            <span>Dashboard</span>
          </div>
        </a>
        <a href="create.php" class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all <?= $activeNav === 'create' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/80' ?>">
          <div class="flex items-center gap-3">
            <i data-lucide="plus-circle" class="w-4 h-4 <?= $activeNav === 'create' ? 'text-white' : 'text-slate-400' ?>"></i>
            <span>Buat Prompt</span>
          </div>
        </a>
        <a href="templates.php" class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all <?= $activeNav === 'templates' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/80' ?>">
          <div class="flex items-center gap-3">
            <i data-lucide="book-template" class="w-4 h-4 <?= $activeNav === 'templates' ? 'text-white' : 'text-slate-400' ?>"></i>
            <span>Template Prompt</span>
          </div>
        </a>
      </div>
    </div>

    <!-- Arsip & Riwayat -->
    <div>
      <div class="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400/80">Arsip & Riwayat</div>
      <div class="space-y-1">
        <a href="history.php" class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all <?= $activeNav === 'history' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/80' ?>">
          <div class="flex items-center gap-3">
            <i data-lucide="history" class="w-4 h-4 <?= $activeNav === 'history' ? 'text-white' : 'text-slate-400' ?>"></i>
            <span><?= $isAdminUser ? 'Riwayat Prompt' : 'Prompt Semua User' ?></span>
          </div>
          <?php if ($historyCount > 0): ?>
            <span class="text-[10px] font-bold px-1.5 py-0.5 rounded-full <?= $activeNav === 'history' ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400' ?>">
              <?= $historyCount ?>
            </span>
          <?php endif; ?>
        </a>
      </div>
    </div>

    <!-- Administrator Panel (Only for ADMIN) -->
    <?php if ($isAdminUser): ?>
    <div>
      <div class="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-amber-400/80 flex items-center gap-1.5">
        <i data-lucide="shield-check" class="w-3 h-3 text-amber-400"></i>
        <span>Administrator</span>
      </div>
      <div class="space-y-1">
        <a href="customers.php" class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all <?= $activeNav === 'customers' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/80' ?>">
          <div class="flex items-center gap-3">
            <i data-lucide="users" class="w-4 h-4 <?= $activeNav === 'customers' ? 'text-white' : 'text-slate-400' ?>"></i>
            <span>User Customer</span>
          </div>
          <span class="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-950/60 text-amber-300 border border-amber-800/50">Admin</span>
        </a>
        <a href="spreadsheet.php" class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all <?= $activeNav === 'spreadsheet' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/80' ?>">
          <div class="flex items-center gap-3">
            <i data-lucide="table-properties" class="w-4 h-4 <?= $activeNav === 'spreadsheet' ? 'text-white' : 'text-slate-400' ?>"></i>
            <span>Gen Spreadsheet</span>
          </div>
        </a>
        <a href="settings.php" class="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all <?= $activeNav === 'settings' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold shadow-md shadow-blue-600/30' : 'text-slate-300 hover:text-white hover:bg-slate-800/80' ?>">
          <div class="flex items-center gap-3">
            <i data-lucide="settings" class="w-4 h-4 <?= $activeNav === 'settings' ? 'text-white' : 'text-slate-400' ?>"></i>
            <span>Pengaturan Admin</span>
          </div>
        </a>
      </div>
    </div>
    <?php endif; ?>
  </div>

  <!-- User Profile & Logout at Bottom -->
  <div class="p-3 border-t border-slate-800/80 bg-slate-950/60">
    <div class="flex items-center gap-3 p-2 rounded-xl bg-slate-800/50 border border-slate-700/50 mb-2">
      <?php if (!empty($user['avatar'])): ?>
        <img src="<?= e($user['avatar']) ?>" alt="Avatar" class="w-8 h-8 rounded-lg object-cover border border-slate-600 shrink-0">
      <?php else: ?>
        <div class="w-8 h-8 rounded-lg <?= $isAdminUser ? 'bg-amber-600' : 'bg-blue-600' ?> text-white font-bold text-xs flex items-center justify-center shrink-0">
          <?= strtoupper(substr($user['name'] ?? 'U', 0, 1)) ?>
        </div>
      <?php endif; ?>
      <div class="min-w-0 flex-1">
        <p class="text-xs font-semibold text-white truncate"><?= e($user['name'] ?? 'Pengguna') ?></p>
        <span class="inline-flex items-center gap-1 text-[10px] font-medium <?= $isAdminUser ? 'text-amber-400' : 'text-emerald-400' ?>">
          <i data-lucide="<?= $isAdminUser ? 'shield-check' : 'user-check' ?>" class="w-3 h-3"></i>
          <?= $isAdminUser ? 'Administrator' : 'User Umum' ?>
        </span>
      </div>
      <a href="logout.php" title="Keluar Akun" class="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors">
        <i data-lucide="log-out" class="w-4 h-4"></i>
      </a>
    </div>

    <!-- Catatan Kaki: by DiengMedia -->
    <div class="px-2 pt-1 text-[11px] text-center text-slate-400 font-medium">
      catatan kaki by <span class="text-slate-300 font-semibold">DiengMedia</span>
    </div>
  </div>
</aside>

<!-- MOBILE DRAWER SIDEBAR -->
<div id="mobileDrawer" class="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm hidden lg:hidden">
  <div class="fixed inset-y-0 left-0 w-72 bg-slate-900 border-r border-slate-800 flex flex-col p-4 shadow-2xl">
    <div class="flex items-center justify-between pb-4 border-b border-slate-800">
      <div class="flex items-center gap-2">
        <div class="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
          <i data-lucide="file-code-2" class="w-4 h-4"></i>
        </div>
        <span class="font-bold text-white text-sm"><?= e($appName) ?></span>
      </div>
      <button onclick="toggleMobileMenu()" class="p-1 text-slate-400 hover:text-white rounded-lg">
        <i data-lucide="x" class="w-5 h-5"></i>
      </button>
    </div>
    <div class="flex-1 py-4 space-y-2 overflow-y-auto">
      <a href="index.php" class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800">
        <i data-lucide="layout-dashboard" class="w-4 h-4"></i>
        <span>Dashboard</span>
      </a>
      <a href="create.php" class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800">
        <i data-lucide="plus-circle" class="w-4 h-4"></i>
        <span>Buat Prompt</span>
      </a>
      <a href="templates.php" class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800">
        <i data-lucide="book-template" class="w-4 h-4"></i>
        <span>Template Prompt</span>
      </a>
      <a href="history.php" class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800">
        <i data-lucide="history" class="w-4 h-4"></i>
        <span>Riwayat Prompt</span>
      </a>
      <?php if ($isAdminUser): ?>
      <a href="spreadsheet.php" class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800">
        <i data-lucide="table-properties" class="w-4 h-4"></i>
        <span>Gen Spreadsheet</span>
      </a>
      <a href="settings.php" class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:bg-slate-800">
        <i data-lucide="settings" class="w-4 h-4"></i>
        <span>Pengaturan Admin</span>
      </a>
      <?php endif; ?>
    </div>
    <div class="pt-4 border-t border-slate-800 flex items-center justify-between">
      <span class="text-xs text-slate-400">by DiengMedia</span>
      <a href="logout.php" class="text-xs text-rose-400 hover:underline flex items-center gap-1">
        <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
        <span>Logout</span>
      </a>
    </div>
  </div>
</div>

<script>
  function toggleMobileMenu() {
    const el = document.getElementById('mobileDrawer');
    if (el) el.classList.toggle('hidden');
  }
</script>
