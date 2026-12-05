<?php
declare(strict_types=1);

require_once __DIR__ . '/config/config.php';
require_once __DIR__ . '/config/auth.php';
require_once __DIR__ . '/helpers/utils.php';
require_once __DIR__ . '/helpers/prompt_generator.php';
require_once __DIR__ . '/helpers/schema_generator.php';
require_once __DIR__ . '/helpers/gas_generator.php';

requireAuth();

$activeNav = 'history';
$user = currentUser();
$isAdminUser = isAdmin();

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$db = db();

$stmt = $db->prepare("SELECT * FROM app_prompts WHERE id = ? LIMIT 1");
$stmt->execute([$id]);
$prompt = $stmt->fetch();

if (!$prompt) {
    // Coba ambil prompt pertama jika ID tidak diberikan
    $first = $db->query("SELECT * FROM app_prompts ORDER BY id DESC LIMIT 1")->fetch();
    if ($first) {
        header("Location: result.php?id=" . $first['id']);
        exit;
    }
    setFlash('error', 'Prompt tidak ditemukan.');
    header('Location: index.php');
    exit;
}

// Proses Revisi Prompt
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'revisi') {
    $revisionText = trim($_POST['revisionText'] ?? '');
    if (!empty($revisionText)) {
        try {
            $currentVer = floatval($prompt['version'] ?: '1.0');
            $newVer = number_format($currentVer + 0.1, 1);

            $changeLogs = json_decode($prompt['change_logs'] ?? '[]', true) ?: [];
            $changeLogs[] = "Revisi v{$newVer} oleh {$user['name']}: {$revisionText}";

            // Sintesis teks revisi
            $revisedHeader = "## CATATAN REVISI v{$newVer}\nInstruksi: {$revisionText}\n\n";
            $updatedGeneratedPrompt = $revisedHeader . $prompt['generated_prompt'];

            $up = $db->prepare("UPDATE app_prompts SET 
                generated_prompt = ?, 
                version = ?, 
                change_logs = ?, 
                updated_at = NOW() 
                WHERE id = ?");
            $up->execute([
                $updatedGeneratedPrompt,
                $newVer,
                json_encode($changeLogs, JSON_UNESCAPED_UNICODE),
                $prompt['id']
            ]);

            logAudit('REVISION_PROMPT', "Revisi prompt ID {$prompt['id']} ke v{$newVer}");
            setFlash('success', "Prompt berhasil direvisi ke Versi {$newVer}!");
            header("Location: result.php?id={$prompt['id']}");
            exit;
        } catch (\Throwable $e) {
            setFlash('error', 'Gagal memproses revisi: ' . $e->getMessage());
        }
    }
}

// Unduh file jika diminta via query ?download=md atau ?download=txt
if (isset($_GET['download'])) {
    $ext = $_GET['download'] === 'txt' ? 'txt' : 'md';
    $safeTitle = preg_replace('/[^a-zA-Z0-9_-]/', '_', $prompt['title']);
    $filename = "PROMPT_GAS_{$safeTitle}_v{$prompt['version']}.{$ext}";

    header('Content-Type: text/plain; charset=utf-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    echo $prompt['generated_prompt'];
    exit;
}

$pageTitle = 'Hasil Prompt: ' . $prompt['title'];
$topbarTitle = 'Master Hasil Prompt AI';
$topbarSubtitle = 'Spesifikasi arsitektur siap pakai untuk Google Apps Script';

$colorTheme = json_decode($prompt['color_theme'] ?? '{}', true) ?: [];
$schemas = json_decode($prompt['database_schema'] ?? '[]', true) ?: [];
$changeLogs = json_decode($prompt['change_logs'] ?? '[]', true) ?: [];

include __DIR__ . '/includes/header.php';
?>

<div class="flex flex-1 min-h-[calc(100vh-4rem)]">
  <?php include __DIR__ . '/includes/sidebar.php'; ?>

  <main class="flex-1 min-w-0 flex flex-col bg-slate-100/70">
    <?php include __DIR__ . '/includes/topbar.php'; ?>

    <div class="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto w-full space-y-6">

      <!-- Header Card -->
      <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="min-w-0 space-y-2">
            <div class="flex flex-wrap items-center gap-2">
              <span class="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                <?= e($prompt['category']) ?>
              </span>
              <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Versi <?= e($prompt['version']) ?>
              </span>
              <span class="text-xs text-slate-400">&bull;</span>
              <span class="text-xs text-slate-500"><?= formatDate($prompt['created_at']) ?></span>
            </div>
            <h2 class="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              <?= e($prompt['title']) ?>
            </h2>
            <p class="text-xs sm:text-sm text-slate-600 line-clamp-2">
              <?= e($prompt['description']) ?>
            </p>
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button 
              type="button" 
              onclick="copyPromptToClipboard()" 
              id="copyBtn"
              class="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-600/30 transition-all flex items-center gap-2 cursor-pointer active:scale-98"
            >
              <i data-lucide="copy" class="w-4 h-4"></i>
              <span id="copyBtnText">Salin Prompt</span>
            </button>
            <a 
              href="result.php?id=<?= $prompt['id'] ?>&download=md" 
              class="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs border border-slate-200 transition-colors flex items-center gap-1.5"
              title="Unduh Markdown"
            >
              <i data-lucide="download" class="w-4 h-4"></i>
              <span>Unduh .MD</span>
            </a>
            <button 
              type="button" 
              onclick="openRevisionModal()" 
              class="px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-xs border border-amber-200 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <i data-lucide="history" class="w-4 h-4"></i>
              <span>Revisi</span>
            </button>
          </div>
        </div>

        <!-- Palet Warna Digunakan -->
        <?php if (!empty($colorTheme)): ?>
          <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs">
            <span class="text-slate-500 font-bold">Skema Warna Kontras:</span>
            <div class="flex items-center gap-1.5">
              <span class="w-3.5 h-3.5 rounded-md shadow-xs border border-slate-300" style="background-color: <?= $colorTheme['sidebarColor'] ?? '#0f172a' ?>;"></span>
              <span class="text-slate-600 font-mono text-[11px]">Sidebar: <?= $colorTheme['sidebarColor'] ?? '#0f172a' ?></span>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="w-3.5 h-3.5 rounded-md shadow-xs border border-slate-300" style="background-color: <?= $colorTheme['mainPageColor'] ?? '#f8fafc' ?>;"></span>
              <span class="text-slate-600 font-mono text-[11px]">Main Page: <?= $colorTheme['mainPageColor'] ?? '#f8fafc' ?></span>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="w-3.5 h-3.5 rounded-md shadow-xs border border-slate-300" style="background-color: <?= $colorTheme['cardColor'] ?? '#ffffff' ?>;"></span>
              <span class="text-slate-600 font-mono text-[11px]">Card: <?= $colorTheme['cardColor'] ?? '#ffffff' ?></span>
            </div>
            <div class="flex items-center gap-1.5">
              <span class="w-3.5 h-3.5 rounded-md shadow-xs border border-slate-300" style="background-color: <?= $colorTheme['accentColor'] ?? '#2563eb' ?>;"></span>
              <span class="text-slate-600 font-mono text-[11px]">Aksen: <?= $colorTheme['accentColor'] ?? '#2563eb' ?></span>
            </div>
          </div>
        <?php endif; ?>
      </div>

      <!-- Tab View Buttons -->
      <div class="flex items-center gap-2 border-b border-slate-200">
        <button onclick="switchTab('prompt')" id="tabPromptBtn" class="px-4 py-2 text-xs font-bold border-b-2 border-blue-600 text-blue-600 transition-colors cursor-pointer">
          Teks Master Prompt
        </button>
        <button onclick="switchTab('gas')" id="tabGasBtn" class="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 border-b-2 border-transparent transition-colors cursor-pointer">
          Kode Apps Script (setupDatabase)
        </button>
        <?php if (!empty($schemas)): ?>
        <button onclick="switchTab('schema')" id="tabSchemaBtn" class="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 border-b-2 border-transparent transition-colors cursor-pointer">
          Skema Tabel (<?= count($schemas) ?> Sheet)
        </button>
        <?php endif; ?>
      </div>

      <!-- Tab 1: Master Prompt Text Area -->
      <div id="tabPromptContent" class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Cetak Biru Arsitektur Siap Eksekusi</span>
          <button onclick="copyPromptToClipboard()" class="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 cursor-pointer">
            <i data-lucide="copy" class="w-3.5 h-3.5"></i> Salin Cepat
          </button>
        </div>
        <div class="p-4 bg-slate-900 rounded-2xl text-slate-100 font-mono text-xs leading-relaxed overflow-x-auto max-h-[650px] overflow-y-auto whitespace-pre-wrap select-all">
          <div id="promptRawText"><?= e($prompt['generated_prompt']) ?></div>
        </div>
      </div>

      <!-- Tab 2: Google Apps Script Setup Code -->
      <div id="tabGasContent" class="hidden bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-4">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Kode Setup Otomatis Spreadsheet</span>
          <button onclick="copyGasCode()" class="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 cursor-pointer">
            <i data-lucide="copy" class="w-3.5 h-3.5"></i> Salin Kode
          </button>
        </div>
        <div class="p-4 bg-slate-900 rounded-2xl text-emerald-400 font-mono text-xs leading-relaxed overflow-x-auto max-h-[600px] overflow-y-auto whitespace-pre-wrap select-all">
          <div id="gasRawCode"><?= e($prompt['gas_setup_code']) ?></div>
        </div>
      </div>

      <!-- Tab 3: Skema Tabel Sheet -->
      <?php if (!empty($schemas)): ?>
      <div id="tabSchemaContent" class="hidden space-y-4">
        <div class="grid grid-cols-1 gap-4">
          <?php foreach ($schemas as $s): ?>
            <div class="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 space-y-3">
              <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                <div class="flex items-center gap-2">
                  <span class="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs">
                    <i data-lucide="table" class="w-4 h-4"></i>
                  </span>
                  <div>
                    <h3 class="text-sm font-bold text-slate-900"><?= e($s['name'] ?? 'SHEET') ?></h3>
                    <p class="text-xs text-slate-500"><?= e($s['description'] ?? '') ?></p>
                  </div>
                </div>
                <span class="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold">
                  PK: <?= e($s['primaryKey'] ?? '-') ?>
                </span>
              </div>

              <!-- Columns Table -->
              <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                  <thead class="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th class="p-2.5">Header Kolom</th>
                      <th class="p-2.5">Tipe Data</th>
                      <th class="p-2.5">Keharusan</th>
                      <th class="p-2.5">Deskripsi</th>
                      <th class="p-2.5">Contoh Nilai</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100 text-slate-600">
                    <?php if (!empty($s['headers'])): ?>
                      <?php foreach ($s['headers'] as $h): ?>
                        <tr class="hover:bg-slate-50/50">
                          <td class="p-2.5 font-mono font-semibold text-slate-900"><?= e($h['name'] ?? '') ?></td>
                          <td class="p-2.5"><span class="px-2 py-0.5 rounded bg-slate-100 font-mono text-[10px]"><?= e($h['type'] ?? 'STRING') ?></span></td>
                          <td class="p-2.5"><?= !empty($h['required']) ? '<span class="text-rose-600 font-semibold">Wajib</span>' : 'Opsional' ?></td>
                          <td class="p-2.5"><?= e($h['description'] ?? '-') ?></td>
                          <td class="p-2.5 font-mono text-slate-500"><?= e($h['sampleValue'] ?? '-') ?></td>
                        </tr>
                      <?php endforeach; ?>
                    <?php endif; ?>
                  </tbody>
                </table>
              </div>
            </div>
          <?php endforeach; ?>
        </div>
      </div>
      <?php endif; ?>

    </div>

    <!-- Modal Revisi -->
    <div id="revisionModal" class="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 hidden">
      <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        <div class="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 class="text-base font-bold text-slate-900 flex items-center gap-2">
            <i data-lucide="edit-3" class="w-4 h-4 text-blue-600"></i>
            <span>Revisi / Perbarui Prompt</span>
          </h3>
          <button onclick="closeRevisionModal()" class="text-slate-400 hover:text-slate-600"><i data-lucide="x" class="w-5 h-5"></i></button>
        </div>
        <form method="POST" action="result.php?id=<?= $prompt['id'] ?>" class="space-y-4">
          <input type="hidden" name="action" value="revisi" />
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">Instruksi Tambahan / Perubahan</label>
            <textarea 
              name="revisionText" 
              rows="4" 
              placeholder="Contoh: Tolong tambahkan fitur cetak nota kasir thermal 58mm, filter tanggal multi-bulan, dan ekspor CSV..."
              class="w-full p-3 rounded-xl border border-slate-300 text-xs sm:text-sm focus:ring-2 focus:ring-blue-500/20"
              required
            ></textarea>
          </div>
          <div class="flex items-center justify-end gap-2 pt-2">
            <button type="button" onclick="closeRevisionModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600">Batal</button>
            <button type="submit" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 shadow-md">Simpan Revisi (v<?= number_format(floatval($prompt['version'] ?: 1.0) + 0.1, 1) ?>)</button>
          </div>
        </form>
      </div>
    </div>

    <?php include __DIR__ . '/includes/footer.php'; ?>
  </main>
</div>

<script>
  function switchTab(tab) {
    document.getElementById('tabPromptContent').classList.add('hidden');
    document.getElementById('tabGasContent').classList.add('hidden');
    const sch = document.getElementById('tabSchemaContent');
    if (sch) sch.classList.add('hidden');

    document.getElementById('tabPromptBtn').className = "px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 border-b-2 border-transparent transition-colors cursor-pointer";
    document.getElementById('tabGasBtn').className = "px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 border-b-2 border-transparent transition-colors cursor-pointer";
    const schBtn = document.getElementById('tabSchemaBtn');
    if (schBtn) schBtn.className = "px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800 border-b-2 border-transparent transition-colors cursor-pointer";

    if (tab === 'prompt') {
      document.getElementById('tabPromptContent').classList.remove('hidden');
      document.getElementById('tabPromptBtn').className = "px-4 py-2 text-xs font-bold border-b-2 border-blue-600 text-blue-600 transition-colors cursor-pointer";
    } else if (tab === 'gas') {
      document.getElementById('tabGasContent').classList.remove('hidden');
      document.getElementById('tabGasBtn').className = "px-4 py-2 text-xs font-bold border-b-2 border-blue-600 text-blue-600 transition-colors cursor-pointer";
    } else if (tab === 'schema' && sch) {
      sch.classList.remove('hidden');
      if (schBtn) schBtn.className = "px-4 py-2 text-xs font-bold border-b-2 border-blue-600 text-blue-600 transition-colors cursor-pointer";
    }
  }

  function copyPromptToClipboard() {
    const text = document.getElementById('promptRawText').innerText;
    navigator.clipboard.writeText(text).then(() => {
      const btnText = document.getElementById('copyBtnText');
      btnText.innerText = 'Tersalin!';
      setTimeout(() => btnText.innerText = 'Salin Prompt', 2000);
    });
  }

  function copyGasCode() {
    const text = document.getElementById('gasRawCode').innerText;
    navigator.clipboard.writeText(text).then(() => {
      alert('Kode Apps Script berhasil disalin!');
    });
  }

  function openRevisionModal() {
    document.getElementById('revisionModal').classList.remove('hidden');
  }

  function closeRevisionModal() {
    document.getElementById('revisionModal').classList.add('hidden');
  }
</script>
