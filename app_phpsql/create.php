<?php
declare(strict_types=1);

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/helpers/utils.php';
require_once __DIR__ . '/helpers/schema_generator.php';
require_once __DIR__ . '/helpers/prompt_generator.php';
require_once __DIR__ . '/helpers/gas_generator.php';

requireAuth();

$activeNav = 'create';
$pageTitle = 'Buat Prompt Baru';
$topbarTitle = 'Buat Prompt Baru';
$topbarSubtitle = 'Formulir spesifikasi komprehensif aplikasi Google Apps Script';

$user = currentUser();

// Kategori Aplikasi
$categories = [
    'Sekolah/Madrasah',
    'Administrasi',
    'Keuangan',
    'Absensi',
    'Persuratan',
    'Inventaris',
    'Perpustakaan',
    'Koperasi',
    'Usaha',
    'Desa/RT',
    'Pendidikan',
    'Penjualan dan Kasir',
    'Sistem Informasi',
    'Lainnya'
];

// Opsi Backend
$backendOptions = [
    'Google Apps Script dan Google Sheets',
    'Google Apps Script dan Google Sheets + Google Drive',
    'Google Apps Script + integrasi API eksternal',
    'Otomatis sesuai kebutuhan'
];

// Tingkat Detail
$detailOptions = [
    'Sederhana',
    'Menengah',
    'Lengkap/Profesional'
];

// Fitur Tersedia
$availableFeatures = [
    'Login dan logout',
    'Hak akses berdasarkan role',
    'Dashboard statistik',
    'CRUD data lengkap',
    'Upload file ke Google Drive',
    'Export Excel',
    'Import Excel',
    'Cetak laporan',
    'Download PDF',
    'Pengaturan aplikasi',
    'Spreadsheet otomatis',
    'Audit log',
    'Notifikasi WhatsApp melalui API gateway',
    'Pencarian dan filter multi-kolom',
    'Kalkulasi formula otomatis',
    'Desain responsif mobile-first'
];

// Preset Warna
$colorPresets = [
    'Modern Slate' => ['sidebar' => '#0f172a', 'main' => '#f8fafc', 'card' => '#ffffff', 'accent' => '#2563eb'],
    'Corporate Navy' => ['sidebar' => '#0a192f', 'main' => '#f1f5f9', 'card' => '#ffffff', 'accent' => '#0284c7'],
    'Emerald Tech' => ['sidebar' => '#022c22', 'main' => '#f0fdf4', 'card' => '#ffffff', 'accent' => '#059669'],
    'Deep Charcoal' => ['sidebar' => '#18181b', 'main' => '#fafafa', 'card' => '#ffffff', 'accent' => '#4f46e5'],
    'Violet Royale' => ['sidebar' => '#1e1b4b', 'main' => '#f5f3ff', 'card' => '#ffffff', 'accent' => '#7c3aed'],
    'Sunset Crimson' => ['sidebar' => '#2d060e', 'main' => '#fff1f2', 'card' => '#ffffff', 'accent' => '#e11d48'],
    'Warm Amber' => ['sidebar' => '#1c1917', 'main' => '#fefce8', 'card' => '#ffffff', 'accent' => '#d97706']
];

// Nilai default atau dari URL / Template
$appName = $_POST['appName'] ?? ($_GET['title'] ?? '');
$category = $_POST['category'] ?? ($_GET['category'] ?? 'Sekolah/Madrasah');
$description = $_POST['description'] ?? ($_GET['description'] ?? '');
$backend = $_POST['backend'] ?? ($_GET['backend'] ?? 'Google Apps Script dan Google Sheets');
$detailLevel = $_POST['detailLevel'] ?? setting('defaultDetailLevel', 'Lengkap/Profesional');
$selectedFeatures = $_POST['features'] ?? ['Login dan logout', 'Dashboard statistik', 'CRUD data lengkap', 'Export Excel', 'Spreadsheet otomatis', 'Audit log'];
$selectedPreset = $_POST['presetName'] ?? 'Modern Slate';
$sidebarColor = $_POST['sidebarColor'] ?? '#0f172a';
$mainPageColor = $_POST['mainPageColor'] ?? '#f8fafc';
$cardColor = $_POST['cardColor'] ?? '#ffffff';
$accentColor = $_POST['accentColor'] ?? '#2563eb';

// Proses Sintesis Prompt
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (empty($description)) {
        setFlash('error', 'Deskripsi kebutuhan aplikasi wajib diisi.');
    } else {
        try {
            $db = db();
            $titleClean = trim($appName) ?: 'Aplikasi Google Apps Script';

            // 1. Generate skema database
            $schemas = generateDatabaseSchema([
                'appName' => $titleClean,
                'description' => $description,
                'category' => $category,
                'selectedFeatures' => $selectedFeatures
            ]);

            // 2. Generate setup code GAS
            $gasCode = generateGasDatabaseSetupCode($titleClean, $schemas);

            // 3. Sintesis master prompt lengkap
            $colorTheme = [
                'presetName' => $selectedPreset,
                'sidebarColor' => $sidebarColor,
                'mainPageColor' => $mainPageColor,
                'cardColor' => $cardColor,
                'accentColor' => $accentColor
            ];

            $masterPrompt = synthesizeMasterPrompt([
                'appName' => $titleClean,
                'category' => $category,
                'description' => $description,
                'backend' => $backend,
                'detailLevel' => $detailLevel,
                'selectedFeatures' => $selectedFeatures,
                'colorTheme' => $colorTheme,
                'databaseSchema' => $schemas
            ]);

            // 4. Simpan ke database MySQL 8.0
            $promptCode = 'prompt-' . time() . '-' . bin2hex(random_bytes(3));
            $stmt = $db->prepare("INSERT INTO app_prompts (
                prompt_code, title, category, description, backend, detail_level, 
                selected_features, color_theme, generated_prompt, database_schema, 
                gas_setup_code, version, author_id, author_name, author_role, is_public, change_logs, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '1.0', ?, ?, ?, 1, ?, NOW())");

            $stmt->execute([
                $promptCode,
                $titleClean,
                $category,
                $description,
                $backend,
                $detailLevel,
                json_encode($selectedFeatures, JSON_UNESCAPED_UNICODE),
                json_encode($colorTheme, JSON_UNESCAPED_UNICODE),
                $masterPrompt,
                json_encode($schemas, JSON_UNESCAPED_UNICODE),
                $gasCode,
                $user['id'],
                $user['name'],
                $user['role'],
                json_encode(['Prompt awal berhasil disintesis dan disimpan ke database MySQL 8.0'])
            ]);

            $newId = $db->lastInsertId();
            logAudit('CREATE_PROMPT', "Membuat prompt baru: {$titleClean} (ID: {$newId})");

            setFlash('success', 'Master Prompt berhasil disintesis dan disimpan ke MySQL!');
            header("Location: result.php?id={$newId}");
            exit;
        } catch (\Throwable $e) {
            setFlash('error', 'Gagal membuat prompt: ' . $e->getMessage());
        }
    }
}

include __DIR__ . '/includes/header.php';
?>

<div class="flex flex-1 min-h-[calc(100vh-4rem)]">
  <?php include __DIR__ . '/includes/sidebar.php'; ?>

  <main class="flex-1 min-w-0 flex flex-col bg-slate-100/70">
    <?php include __DIR__ . '/includes/topbar.php'; ?>

    <div class="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto w-full space-y-6">

      <form method="POST" action="create.php" class="space-y-6">
        
        <!-- CARD 1: Identitas & Deskripsi Kebutuhan -->
        <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-5">
          <div class="border-b border-slate-100 pb-4">
            <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <span class="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 text-xs font-black flex items-center justify-center">1</span>
              <span>Identitas &amp; Gambaran Aplikasi</span>
            </h2>
            <p class="text-xs text-slate-500 mt-0.5">Tentukan nama, bidang/kategori, dan rincian alur operasional aplikasi yang diinginkan.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Nama Aplikasi -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">Nama Aplikasi / Proyek</label>
              <input 
                type="text" 
                name="appName" 
                value="<?= e($appName) ?>" 
                placeholder="Contoh: Aplikasi Tabungan Siswa Madrasah" 
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                required
              />
            </div>

            <!-- Kategori -->
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">Kategori / Domain</label>
              <select 
                name="category" 
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                <?php foreach ($categories as $cat): ?>
                  <option value="<?= e($cat) ?>" <?= $category === $cat ? 'selected' : '' ?>><?= e($cat) ?></option>
                <?php endforeach; ?>
              </select>
            </div>
          </div>

          <!-- Deskripsi Kebutuhan -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">
              Deskripsi Lengkap Kebutuhan Operasional <span class="text-rose-500">*</span>
            </label>
            <textarea 
              name="description" 
              rows="5" 
              placeholder="Ceritakan sedetail mungkin fitur apa saja yang diinginkan, siapa penggunanya, bagaimana alur datanya, apa saja kolom yang dicatat, dan laporan apa yang harus dicetak..." 
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-sans"
              required
            ><?= e($description) ?></textarea>
            <p class="text-[11px] text-slate-400 mt-1">Semakin detail penjelasan Anda, semakin akurat arsitektur Google Sheets dan puluhan poin spesifikasi yang dihasilkan.</p>
          </div>
        </div>

        <!-- CARD 2: Arsitektur Backend & Tingkat Detail -->
        <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-5">
          <div class="border-b border-slate-100 pb-4">
            <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <span class="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 text-xs font-black flex items-center justify-center">2</span>
              <span>Arsitektur &amp; Standar Kedalaman</span>
            </h2>
            <p class="text-xs text-slate-500 mt-0.5">Pilih basis integrasi database dan tingkat kelengkapan poin aturan kode.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">Pilihan Arsitektur Backend</label>
              <select name="backend" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm">
                <?php foreach ($backendOptions as $opt): ?>
                  <option value="<?= e($opt) ?>" <?= $backend === $opt ? 'selected' : '' ?>><?= e($opt) ?></option>
                <?php endforeach; ?>
              </select>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1.5">Tingkat Kedalaman &amp; Detail Prompt</label>
              <select name="detailLevel" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm">
                <?php foreach ($detailOptions as $d): ?>
                  <option value="<?= e($d) ?>" <?= $detailLevel === $d ? 'selected' : '' ?>><?= e($d) ?></option>
                <?php endforeach; ?>
              </select>
            </div>
          </div>
        </div>

        <!-- CARD 3: Fitur-Fitur Utama -->
        <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
          <div class="border-b border-slate-100 pb-4">
            <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <span class="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 text-xs font-black flex items-center justify-center">3</span>
              <span>Fitur Utama yang Diikutsertakan</span>
            </h2>
            <p class="text-xs text-slate-500 mt-0.5">Centang fitur yang wajib dirancang oleh AI pembuat kode.</p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            <?php foreach ($availableFeatures as $f): ?>
              <?php $isChecked = in_array($f, (array)$selectedFeatures); ?>
              <label class="flex items-center gap-2.5 p-3 rounded-xl border <?= $isChecked ? 'bg-blue-50/50 border-blue-200 text-blue-900 font-semibold' : 'border-slate-200 hover:bg-slate-50 text-slate-700' ?> text-xs cursor-pointer transition-all">
                <input 
                  type="checkbox" 
                  name="features[]" 
                  value="<?= e($f) ?>" 
                  <?= $isChecked ? 'checked' : '' ?>
                  class="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                />
                <span><?= e($f) ?></span>
              </label>
            <?php endforeach; ?>
          </div>
        </div>

        <!-- CARD 4: Skema Warna Kontras Serasi (Sidebar vs Main Page vs Card) -->
        <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-5">
          <div class="border-b border-slate-100 pb-4">
            <h2 class="text-base font-bold text-slate-900 flex items-center gap-2">
              <span class="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 text-xs font-black flex items-center justify-center">4</span>
              <span>Skema Warna Kontras Serasi (Palette Khusus)</span>
            </h2>
            <p class="text-xs text-slate-500 mt-0.5">
              Warna Sidebar, Halaman Utama Menu, dan Card Konten berbeda secara tegas namun berpadu indah.
            </p>
          </div>

          <!-- Preset Palette Buttons -->
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">Preset Palet Warna Teruji:</label>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <?php foreach ($colorPresets as $pName => $pColors): ?>
                <button 
                  type="button" 
                  onclick="applyPalette('<?= e($pName) ?>', '<?= $pColors['sidebar'] ?>', '<?= $pColors['main'] ?>', '<?= $pColors['card'] ?>', '<?= $pColors['accent'] ?>')"
                  class="p-2.5 rounded-xl border border-slate-200 hover:border-blue-400 bg-white hover:bg-slate-50 text-left transition-all group flex flex-col gap-1.5 cursor-pointer"
                >
                  <div class="flex items-center gap-1.5">
                    <span class="w-3.5 h-3.5 rounded-full shadow-xs" style="background-color: <?= $pColors['sidebar'] ?>;"></span>
                    <span class="w-3.5 h-3.5 rounded-full shadow-xs border border-slate-200" style="background-color: <?= $pColors['main'] ?>;"></span>
                    <span class="w-3.5 h-3.5 rounded-full shadow-xs" style="background-color: <?= $pColors['accent'] ?>;"></span>
                  </div>
                  <span class="text-xs font-bold text-slate-800 group-hover:text-blue-600 truncate"><?= e($pName) ?></span>
                </button>
              <?php endforeach; ?>
            </div>
            <input type="hidden" id="presetNameInput" name="presetName" value="<?= e($selectedPreset) ?>" />
          </div>

          <!-- Color Inputs -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Sidebar Menu</label>
              <div class="flex items-center gap-2">
                <input type="color" id="sidebarColorPick" value="<?= e($sidebarColor) ?>" onchange="document.getElementById('sidebarColorText').value = this.value" class="w-8 h-8 rounded-lg cursor-pointer border-0" />
                <input type="text" id="sidebarColorText" name="sidebarColor" value="<?= e($sidebarColor) ?>" onchange="document.getElementById('sidebarColorPick').value = this.value" class="w-full text-xs font-mono px-2 py-1.5 rounded-lg border border-slate-300" />
              </div>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Halaman Utama</label>
              <div class="flex items-center gap-2">
                <input type="color" id="mainColorPick" value="<?= e($mainPageColor) ?>" onchange="document.getElementById('mainColorText').value = this.value" class="w-8 h-8 rounded-lg cursor-pointer border-0" />
                <input type="text" id="mainColorText" name="mainPageColor" value="<?= e($mainPageColor) ?>" onchange="document.getElementById('mainColorPick').value = this.value" class="w-full text-xs font-mono px-2 py-1.5 rounded-lg border border-slate-300" />
              </div>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Card Konten</label>
              <div class="flex items-center gap-2">
                <input type="color" id="cardColorPick" value="<?= e($cardColor) ?>" onchange="document.getElementById('cardColorText').value = this.value" class="w-8 h-8 rounded-lg cursor-pointer border-0" />
                <input type="text" id="cardColorText" name="cardColor" value="<?= e($cardColor) ?>" onchange="document.getElementById('cardColorPick').value = this.value" class="w-full text-xs font-mono px-2 py-1.5 rounded-lg border border-slate-300" />
              </div>
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-600 mb-1">Warna Aksen</label>
              <div class="flex items-center gap-2">
                <input type="color" id="accentColorPick" value="<?= e($accentColor) ?>" onchange="document.getElementById('accentColorText').value = this.value" class="w-8 h-8 rounded-lg cursor-pointer border-0" />
                <input type="text" id="accentColorText" name="accentColor" value="<?= e($accentColor) ?>" onchange="document.getElementById('accentColorPick').value = this.value" class="w-full text-xs font-mono px-2 py-1.5 rounded-lg border border-slate-300" />
              </div>
            </div>
          </div>
        </div>

        <!-- Submit Button -->
        <div class="flex items-center justify-end gap-3 pt-2">
          <a href="index.php" class="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors">
            Batal
          </a>
          <button 
            type="submit" 
            class="px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2 cursor-pointer active:scale-98"
          >
            <i data-lucide="sparkles" class="w-4 h-4"></i>
            <span>Sintesis &amp; Simpan Master Prompt (MySQL 8.0)</span>
          </button>
        </div>
      </form>

    </div>

    <?php include __DIR__ . '/includes/footer.php'; ?>
  </main>
</div>

<script>
  function applyPalette(name, sb, main, card, accent) {
    document.getElementById('presetNameInput').value = name;
    document.getElementById('sidebarColorPick').value = sb;
    document.getElementById('sidebarColorText').value = sb;
    document.getElementById('mainColorPick').value = main;
    document.getElementById('mainColorText').value = main;
    document.getElementById('cardColorPick').value = card;
    document.getElementById('cardColorText').value = card;
    document.getElementById('accentColorPick').value = accent;
    document.getElementById('accentColorText').value = accent;
  }
</script>
