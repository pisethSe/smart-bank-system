<?php
require_once __DIR__ . '/../resources/templates/main.php';
AuthMiddleware::requireAuth();
$user = AuthMiddleware::getCurrentUser();
if (in_array($user['role'], ['investor', 'accredited_investor'], true)) {
    header('Location: investor-dashboard.php');
    exit;
}
if ($user['role'] !== 'customer') {
    pageStart('Overview', 'overview', $user);
    echo '<h1>Overview</h1><a href="profile.php">View profile</a>';
    pageEnd();
    exit;
}
$screen = 'overview';
require __DIR__ . '/../resources/views/dashboard/index.php';
