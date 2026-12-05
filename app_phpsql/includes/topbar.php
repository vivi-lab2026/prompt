<?php
declare(strict_types=1);

$topbarTitle = $topbarTitle ?? 'Dashboard';
$topbarSubtitle = $topbarSubtitle ?? 'Selamat Datang di Generator Prompt GAS AI';
$user = currentUser();
$isAdminUser = isAdmin();
?>
<!-- TOPBAR HEADER -->
<header class="bg-white border-b border-slate-200/80 sticky top-0 z-20 px-4 sm:px-6 py-3 shadow-xs">
  <div class="flex items-center justify-between gap-4 max-w-7xl mx-auto">
    <!-- Left: Mobile Toggle & Page Title -->
    <div class="flex items-center gap-3 min-w-0">
      <button onclick="toggleMobileMenu()" type="button" class="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg">
        <i data-lucide="menu" class="w-5 h-5"></i>
      </button>
      <div class="min-w-0">
        <h1 class="text-base sm:text-lg font-bold text-slate-900 truncate tracking-tight"><?= e($topbarTitle) ?></h1>
        <p class="text-xs text-slate-500 truncate hidden sm:block"><?= e($topbarSubtitle) ?></p>
      </div>
    </div>

    <!-- Right: User Tag & Quick Badges -->
    <div class="flex items-center gap-2 sm:gap-3 shrink-0">
      <div class="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs">
        <span class="w-2 h-2 rounded-full <?= $isAdminUser ? 'bg-amber-500' : 'bg-emerald-500' ?> animate-pulse"></span>
        <span class="font-medium text-slate-700"><?= e($user['name'] ?? 'Pengguna') ?></span>
        <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full <?= $isAdminUser ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800' ?>">
          <?= $isAdminUser ? 'Admin' : 'User Umum' ?>
        </span>
      </div>
    </div>
  </div>
</header>

<!-- Flash Alerts if any -->
<?php if ($successMsg = getFlash('success')): ?>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
    <div class="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center justify-between">
      <div class="flex items-center gap-2">
        <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-600 shrink-0"></i>
        <span><?= e($successMsg) ?></span>
      </div>
      <button onclick="this.parentElement.remove()" class="text-emerald-600 hover:text-emerald-900"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
  </div>
<?php endif; ?>

<?php if ($errorMsg = getFlash('error')): ?>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 pt-4">
    <div class="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center justify-between">
      <div class="flex items-center gap-2">
        <i data-lucide="alert-circle" class="w-4 h-4 text-rose-600 shrink-0"></i>
        <span><?= e($errorMsg) ?></span>
      </div>
      <button onclick="this.parentElement.remove()" class="text-rose-600 hover:text-rose-900"><i data-lucide="x" class="w-4 h-4"></i></button>
    </div>
  </div>
<?php endif; ?>
