<?php
declare(strict_types=1);

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/helpers/utils.php';

requireAuth();

$activeNav = 'templates';
$pageTitle = 'Katalog Template Prompt';
$topbarTitle = 'Katalog Template Prompt GAS';
$topbarSubtitle = '14 blueprint teruji siap pakai untuk berbagai kebutuhan instansi dan sekolah';

$user = currentUser();
$db = db();

$search = trim($_GET['q'] ?? '');
$filterCategory = trim($_GET['cat'] ?? 'Semua');

// Query templates
$sql = "SELECT * FROM prompt_templates WHERE 1=1";
$params = [];

if (!empty($search)) {
    $sql .= " AND (title LIKE ? OR description LIKE ? OR sample_description LIKE ?)";
    $params[] = "%{$search}%";
    $params[] = "%{$search}%";
    $params[] = "%{$search}%";
}

if ($filterCategory !== 'Semua' && !empty($filterCategory)) {
    $sql .= " AND category = ?";
    $params[] = $filterCategory;
}

$sql .= " ORDER BY id ASC";
$stmt = $db->prepare($sql);
$stmt->execute($params);
$templates = $stmt->fetchAll();

// Kategori unik untuk filter
$categories = [
    'Semua',
    'Sekolah/Madrasah',
    'Absensi',
    'Pendidikan',
    'Keuangan',
    'Persuratan',
    'Inventaris',
    'Perpustakaan',
    'Koperasi',
    'Penjualan dan Kasir',
    'Desa/RT',
    'Administrasi',
    'Lainnya'
];

include __DIR__ . '/includes/header.php';
?>

<div class="flex flex-1 min-h-[calc(100vh-4rem)]">
  <?php include __DIR__ . '/includes/sidebar.php'; ?>

  <main class="flex-1 min-w-0 flex flex-col bg-slate-100/70">
    <?php include __DIR__ . '/includes/topbar.php'; ?>

    <div class="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full space-y-6">

      <!-- Header & Search Controls -->
      <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-lg font-bold text-slate-900">Pilih Template Sesuai Kebutuhan</h2>
            <p class="text-xs text-slate-500">Mulai cepat dengan blueprint teruji yang sudah dilengkapi struktur Google Sheets dan formula.</p>
          </div>

          <!-- Search Form -->
          <form method="GET" action="templates.php" class="flex items-center gap-2 max-w-sm w-full">
            <?php if ($filterCategory !== 'Semua'): ?>
              <input type="hidden" name="cat" value="<?= e($filterCategory) ?>" />
            <?php endif; ?>
            <div class="relative w-full">
              <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3.5 top-3"></i>
              <input 
                type="text" 
                name="q" 
                value="<?= e($search) ?>" 
                placeholder="Cari nama template / kata kunci..." 
                class="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700">Cari</button>
          </form>
        </div>

        <!-- Filter Categories -->
        <div class="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <?php foreach ($categories as $cat): ?>
            <a 
              href="templates.php?cat=<?= urlencode($cat) ?><?= !empty($search) ? '&q=' . urlencode($search) : '' ?>" 
              class="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all <?= $filterCategory === $cat ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-600' ?>"
            >
              <?= e($cat) ?>
            </a>
          <?php endforeach; ?>
        </div>
      </div>

      <!-- Templates Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <?php if (empty($templates)): ?>
          <div class="col-span-full bg-white p-12 rounded-3xl text-center space-y-3 border border-slate-200">
            <i data-lucide="search-x" class="w-10 h-10 text-slate-400 mx-auto"></i>
            <h3 class="text-sm font-bold text-slate-700">Tidak ada template yang cocok</h3>
            <p class="text-xs text-slate-500">Coba ubah kata kunci pencarian atau reset filter kategori.</p>
            <a href="templates.php" class="inline-block px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700">Reset Filter</a>
          </div>
        <?php else: ?>
          <?php foreach ($templates as $tpl): ?>
            <?php 
              $feats = json_decode($tpl['default_features'] ?? '[]', true) ?: [];
              $sheets = json_decode($tpl['suggested_sheets'] ?? '[]', true) ?: [];
            ?>
            <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-md transition-all p-5 flex flex-col justify-between space-y-4 group">
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    <?= e($tpl['category']) ?>
                  </span>
                  <span class="text-[10px] text-slate-400 font-mono"><?= count($sheets) ?> Sheet</span>
                </div>

                <h3 class="text-sm font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug">
                  <?= e($tpl['title']) ?>
                </h3>

                <p class="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                  <?= e($tpl['description']) ?>
                </p>

                <!-- Suggested Sheets Chips -->
                <div class="pt-2 border-t border-slate-100">
                  <span class="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Sheet Database:</span>
                  <div class="flex flex-wrap gap-1 mt-1">
                    <?php foreach (array_slice($sheets, 0, 4) as $sh): ?>
                      <span class="px-2 py-0.5 rounded bg-slate-100 font-mono text-[9px] text-slate-600 font-medium">
                        <?= e($sh) ?>
                      </span>
                    <?php endforeach; ?>
                    <?php if (count($sheets) > 4): ?>
                      <span class="px-1.5 py-0.5 rounded bg-slate-100 font-mono text-[9px] text-slate-400">
                        +<?= count($sheets) - 4 ?>
                      </span>
                    <?php endif; ?>
                  </div>
                </div>
              </div>

              <!-- Action button -->
              <div class="pt-3 border-t border-slate-100">
                <a 
                  href="create.php?title=<?= urlencode($tpl['title']) ?>&category=<?= urlencode($tpl['category']) ?>&backend=<?= urlencode($tpl['suggested_backend']) ?>&description=<?= urlencode($tpl['sample_description']) ?>" 
                  class="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm shadow-blue-500/20 transition-all cursor-pointer"
                >
                  <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                  <span>Gunakan Template Ini</span>
                </a>
              </div>
            </div>
          <?php endforeach; ?>
        <?php endif; ?>
      </div>

    </div>

    <?php include __DIR__ . '/includes/footer.php'; ?>
  </main>
</div>
