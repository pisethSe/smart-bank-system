<?php
require_once __DIR__ . '/../resources/templates/main.php';
$user = customerOnly();
$controller = new AccountController();
if (($_GET['action'] ?? '') === 'create') {
    $controller->create();
} else {
    $controller->index();
}
