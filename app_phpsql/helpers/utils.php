<?php
declare(strict_types=1);

/**
 * Utilitas Umum (PHP 8.4)
 * GAS PROMPT BUILDER AI
 */

function e(?string $value): string {
    return htmlspecialchars((string)($value ?? ''), ENT_QUOTES, 'UTF-8');
}

function jsonResponse(array $data, int $statusCode = 200): void {
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

function formatDate(?string $datetime, string $format = 'd M Y, H:i'): string {
    if (!$datetime) return '-';
    try {
        $dt = new DateTime($datetime, new DateTimeZone('Asia/Jakarta'));
        return $dt->format($format);
    } catch (\Throwable $e) {
        return (string)$datetime;
    }
}

function handleFileUpload(string $fileInputName, string $targetDir = '../uploads/'): ?string {
    if (!isset($_FILES[$fileInputName]) || $_FILES[$fileInputName]['error'] !== UPLOAD_ERR_OK) {
        return null;
    }

    $file = $_FILES[$fileInputName];
    $allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml', 'image/gif'];
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = finfo_file($finfo, $file['tmp_name']);
    finfo_close($finfo);

    if (!in_array($mime, $allowedMimes, true)) {
        throw new InvalidArgumentException("Format file tidak didukung. Harap upload gambar JPG, PNG, WebP, atau SVG.");
    }

    if ($file['size'] > 5 * 1024 * 1024) {
        throw new InvalidArgumentException("Ukuran gambar melebihi batas maksimal 5 MB.");
    }

    if (!is_dir($targetDir)) {
        mkdir($targetDir, 0755, true);
    }

    $ext = pathinfo($file['name'], PATHINFO_EXTENSION);
    $safeName = uniqid('asset_', true) . '.' . strtolower($ext);
    $dest = rtrim($targetDir, '/') . '/' . $safeName;

    if (move_uploaded_file($file['tmp_name'], $dest)) {
        // Return relative path for web
        return 'uploads/' . $safeName;
    }

    return null;
}
