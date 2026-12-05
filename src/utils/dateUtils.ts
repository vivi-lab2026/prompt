/**
 * Utilitas Tanggal & Perhitungan Masa Berlangganan Zona Waktu Asia/Jakarta (WIB)
 */

export type SubscriptionPackage = '1 Bulan' | '3 Bulan' | '1 Tahun';
export type CustomerAccessStatus = 'Aktif' | 'Akan Berakhir' | 'Kedaluwarsa' | 'Dinonaktifkan';

/**
 * Mendapatkan tanggal hari ini dalam format YYYY-MM-DD sesuai zona waktu Asia/Jakarta
 */
export function getJakartaTodayString(): string {
  const now = new Date();
  // Formatter untuk zona waktu Asia/Jakarta
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
  return formatter.format(now); // Output format: YYYY-MM-DD
}

/**
 * Mendapatkan waktu saat ini di Asia/Jakarta sebagai Date object
 */
export function getJakartaNow(): Date {
  const now = new Date();
  const jakartaStr = now.toLocaleString('en-US', { timeZone: 'Asia/Jakarta' });
  return new Date(jakartaStr);
}

/**
 * Parsing string YYYY-MM-DD menjadi Date komponen lokal
 */
export function parseDateString(dateStr: string): { year: number; month: number; day: number } {
  const parts = dateStr.split('-');
  if (parts.length >= 3) {
    return {
      year: parseInt(parts[0], 10),
      month: parseInt(parts[1], 10) - 1, // 0-indexed month
      day: parseInt(parts[2], 10)
    };
  }
  const today = getJakartaNow();
  return {
    year: today.getFullYear(),
    month: today.getMonth(),
    day: today.getDate()
  };
}

/**
 * Format string tanggal YYYY-MM-DD ke format Indonesia (Contoh: 12 Oktober 2026)
 */
export function formatIndonesianDate(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    const { year, month, day } = parseDateString(dateStr);
    const date = new Date(year, month, day);
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(date);
  } catch {
    return dateStr;
  }
}

/**
 * Menghitung tanggal berakhir secara otomatis berdasarkan paket akses dan tanggal mulai.
 * Aturan:
 * - 1 Bulan: berakhir pada tanggal yang sama di bulan berikutnya, dengan penyesuaian jika tanggal tidak tersedia (e.g. 31 Jan -> 28 Feb).
 * - 3 Bulan: berakhir 3 bulan setelah tanggal mulai.
 * - 1 Tahun: berakhir 1 tahun setelah tanggal mulai.
 */
export function calculateEndDate(startDateStr: string, pkg: SubscriptionPackage): string {
  const { year, month, day } = parseDateString(startDateStr);
  
  let targetYear = year;
  let targetMonth = month;
  
  if (pkg === '1 Bulan') {
    targetMonth = month + 1;
    if (targetMonth > 11) {
      targetYear += Math.floor(targetMonth / 12);
      targetMonth = targetMonth % 12;
    }
  } else if (pkg === '3 Bulan') {
    targetMonth = month + 3;
    if (targetMonth > 11) {
      targetYear += Math.floor(targetMonth / 12);
      targetMonth = targetMonth % 12;
    }
  } else if (pkg === '1 Tahun') {
    targetYear += 1;
  }

  // Hitung jumlah hari maksimal di bulan target
  const maxDaysInTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const targetDay = Math.min(day, maxDaysInTargetMonth);

  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${targetYear}-${pad(targetMonth + 1)}-${pad(targetDay)}`;
}

/**
 * Menghitung sisa hari hingga tanggal berakhir pada pukul 23:59:59 WIB.
 * Jika nilai < 0, berarti sudah kedaluwarsa.
 */
export function calculateRemainingDays(endDateStr: string): number {
  if (!endDateStr) return -1;
  const now = getJakartaNow();
  const { year, month, day } = parseDateString(endDateStr);
  
  // Tanggal kedaluwarsa berlaku hingga 23:59:59 WIB pada tanggal tersebut
  const endDateTime = new Date(year, month, day, 23, 59, 59, 999);
  const diffMs = endDateTime.getTime() - now.getTime();
  
  // Konversi selisih milidetik ke hari
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Evaluasi status akses pengguna customer secara otomatis:
 * - 'Dinonaktifkan': jika dinonaktifkan secara manual oleh administrator
 * - 'Kedaluwarsa': jika tanggal/waktu saat ini telah melewati batas tanggal berakhir (23:59:59 WIB)
 * - 'Akan Berakhir': jika sisa hari <= 7 hari dan > 0
 * - 'Aktif': jika sisa hari > 7 hari
 */
export function evaluateCustomerStatus(params: {
  endDate: string;
  isDeactivated?: boolean;
}): CustomerAccessStatus {
  if (params.isDeactivated) {
    return 'Dinonaktifkan';
  }
  const remaining = calculateRemainingDays(params.endDate);
  if (remaining < 0) {
    return 'Kedaluwarsa';
  }
  if (remaining <= 7) {
    return 'Akan Berakhir';
  }
  return 'Aktif';
}

/**
 * Menghitung tanggal mulai dan berakhir baru untuk fitur perpanjangan paket:
 * - Jika akun masih aktif, perpanjangan dimulai dari tanggal berakhir sebelumnya agar sisa masa akses tidak hilang.
 * - Jika akun sudah kedaluwarsa, perpanjangan dimulai dari tanggal aktivasi ulang (hari ini).
 */
export function calculateRenewalDates(
  currentEndDateStr: string,
  isExpired: boolean,
  newPackage: SubscriptionPackage,
  customStartDateStr?: string
): { newStartDate: string; newEndDate: string } {
  let startDate = customStartDateStr || (isExpired ? getJakartaTodayString() : currentEndDateStr);
  const newEndDate = calculateEndDate(startDate, newPackage);
  return {
    newStartDate: startDate,
    newEndDate
  };
}
