<?php
// Helpers shared by the PHP entry points and controller-rendered views.
require_once __DIR__ . '/../../vendor/autoload.php';
require_once __DIR__ . '/../../config/constants.php';

function e($text): string
{
    return htmlspecialchars((string) $text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function pageUrl(string $page = '', array $query = []): string
{
    return rtrim(BASE_URL, '/') . '/' . $page . ($query ? '?' . http_build_query($query) : '');
}

function money($amount): string
{
    return ($amount < 0 ? '−' : '') . '$' . number_format(abs((float) $amount), 2);
}

function accountLabel(array $account): string
{
    return ucfirst($account['account_type']) . ' •••• ' . substr($account['account_number'], -4);
}

function fieldValue(string $field, string $fallback = ''): string
{
    return e(is_string($_POST[$field] ?? null) ? $_POST[$field] : $fallback);
}

function icon(string $id): string
{
    return '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-' . e($id) . '"></use></svg>';
}

function pageStart(string $title, string $active, ?array $viewer = null): void
{
    require __DIR__ . '/header.php';
}

function pageEnd(): void
{
    require __DIR__ . '/footer.php';
}

function showMessage(string $text, bool $error = true): void
{
    if ($text !== '') {
        echo $error ? '<p class="message error" role="alert">' : '<p class="message" role="status">';
        echo e($text) . '</p>';
    }
}

// These short-lived form values are separate from database authentication.
function startFormSession(): void
{
    session_name('smartbank_forms');
    session_start([
        'use_strict_mode' => true,
        'cookie_httponly' => true,
        'cookie_samesite' => 'Lax',
        'cookie_secure' => str_starts_with(BASE_URL, 'https://'),
    ]);
    $_SESSION['form_key'] ??= bin2hex(random_bytes(32));
}

function validForm(): bool
{
    return is_string($_POST['form_key'] ?? null)
        && hash_equals($_SESSION['form_key'], $_POST['form_key']);
}

function finishForm(string $target, string $message): void
{
    unset($_SESSION['form_key'], $_SESSION['user']);
    $_SESSION['notice'][$target] = $message;
    header('Location: ' . $target, true, 303);
    exit;
}

function showNotice(string $page): void
{
    showMessage($_SESSION['notice'][$page] ?? '', false);
    unset($_SESSION['notice'][$page]);
}

function customerOnly(): array
{
    AuthMiddleware::requireAuth();
    $viewer = AuthMiddleware::getCurrentUser();
    if ($viewer['role'] !== 'customer') {
        http_response_code(403);
        pageStart('Access denied', '', $viewer);
        echo '<h1>This page is only available to customers.</h1><a href="dashboard.php">Return to overview</a>';
        pageEnd();
        exit;
    }
    return $viewer;
}
