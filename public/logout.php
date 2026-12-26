<?php
require_once __DIR__ . '/../resources/templates/main.php';
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    http_response_code(405);
    exit;
}
if (isset($_COOKIE['smartbank_forms'])) startFormSession();
AuthMiddleware::logout();
