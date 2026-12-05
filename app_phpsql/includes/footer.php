<?php
declare(strict_types=1);
$org = setting('organizationName', 'DiengMedia');
$appName = setting('appName', 'GAS PROMPT BUILDER AI');
?>
      <!-- Quiet Footer -->
      <footer class="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 mt-auto">
        <div class="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; <?= date('Y') ?> <strong><?= e($appName) ?></strong> &bull; Edisi PHP 8.4 Native &amp; MySQL 8.0</span>
          <span class="font-medium text-slate-400">catatan kaki by <strong class="text-slate-600"><?= e($org) ?></strong></span>
        </div>
      </footer>
    </div>
  </div>

  <script>
    // Inisialisasi ikon Lucide
    if (window.lucide) {
      lucide.createIcons();
    }
  </script>
</body>
</html>
