<?php
require_once __DIR__ . '/../resources/templates/main.php';
$user = customerOnly();
$screen = 'transactions';
require __DIR__ . '/../resources/views/dashboard/index.php';
