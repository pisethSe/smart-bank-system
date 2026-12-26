<?php
$links = $viewer
    ? ['overview' => ['Overview', 'dashboard.php']]
    : ['personal' => ['Personal banking', 'index.php#customers'], 'investors' => ['Investors', 'index.php#investor-portal']];
if (($viewer['role'] ?? '') === 'customer') {
    $links['accounts'] = ['Accounts', 'accounts.php'];
    $links['transactions'] = ['Transactions', 'transactions.php'];
}
if (in_array($viewer['role'] ?? '', ['investor', 'accredited_investor'], true)) {
    $links = $active === 'profile' ? ['overview' => ['Investor overview', 'investor-dashboard.php']] : [];
}
$home = $viewer ? 'dashboard.php' : 'index.php';
?>
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= e($title) ?> – <?= e(APP_NAME) ?></title>
    <link rel="stylesheet" href="<?= e(pageUrl('assets/css/main.css')) ?>">
    <script defer src="<?= e(pageUrl('assets/js/main.js')) ?>"></script>
</head>
<body>
<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" class="symbols">
    <symbol id="i-bank" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12 1 1 6v2h22V6L12 1ZM4 10v8h3v-8zm6.5 0v8h3v-8zm6.5 0v8h3v-8zM2 19v2H1v2h22v-2h-1v-2z"/></symbol>
    <symbol id="i-down" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
    <symbol id="i-next" viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></symbol>
    <symbol id="i-in" viewBox="0 0 24 24"><path d="M12 4v16m-7-7 7 7 7-7"/></symbol>
    <symbol id="i-out" viewBox="0 0 24 24"><path d="M12 20V4m-7 7 7-7 7 7"/></symbol>
    <symbol id="i-menu" viewBox="0 0 24 24"><path d="M3 5h18M3 12h18M3 19h18"/></symbol>
    <symbol id="i-close" viewBox="0 0 24 24"><path d="m5 5 14 14M5 19 19 5"/></symbol>
</svg>
<a class="skip" href="#main">Skip to content</a>
<header class="site">
    <div class="bar">
        <a class="brand" href="<?= e(pageUrl($home)) ?>"><?= icon('bank') ?><?= e(APP_NAME) ?></a>
        <?php if ($links): ?>
        <nav class="wide" aria-label="Main">
            <?php foreach ($links as $key => [$label, $path]): ?>
                <a href="<?= e(pageUrl($path)) ?>" <?= $active === $key ? 'aria-current="page"' : '' ?>><?= e($label) ?></a>
            <?php endforeach; ?>
        </nav>
        <?php endif; ?>
        <div class="actions">
            <?php if ($viewer): ?>
                <?php
                $name = trim(($viewer['first_name'] ?? '') . ' ' . ($viewer['last_name'] ?? '')) ?: $viewer['username'];
                $initials = mb_strtoupper(mb_substr($name, 0, 1) . mb_substr($viewer['last_name'] ?? '', 0, 1));
                ?>
                <details class="profile-menu">
                    <summary aria-label="<?= e('Profile for ' . $name) ?>">
                        <span class="avatar"><?= e($initials) ?></span><span class="full-name"><?= e($name) ?></span><?= icon('down') ?>
                    </summary>
                    <div class="popover">
                        <a href="<?= e(pageUrl('profile.php')) ?>">Profile</a>
                        <form action="<?= e(pageUrl('logout.php')) ?>" method="post">
                            <button type="submit">Sign out</button>
                        </form>
                    </div>
                </details>
            <?php elseif ($active !== 'login' && $active !== 'home'): ?>
                <a class="button secondary" href="<?= e(pageUrl('login.php')) ?>">Sign in</a>
            <?php elseif ($active === 'login'): ?>
                <a class="button secondary" href="<?= e(pageUrl('register.php')) ?>">Open account</a>
            <?php endif; ?>
            <?php if ($links): ?>
            <button id="mobileMenuBtn" class="menu-toggle" type="button" aria-controls="mobileMenu" aria-haspopup="dialog" aria-label="Open menu"><?= icon('menu') ?></button>
            <?php endif; ?>
        </div>
    </div>
    <?php if ($links): ?>
    <dialog id="mobileMenu" aria-label="Navigation">
        <div class="line"><strong>Menu</strong><button type="button" id="closeMobileMenu" aria-label="Close menu"><?= icon('close') ?></button></div>
        <nav aria-label="Mobile">
            <?php foreach ($links as $key => [$label, $path]): ?>
                <a href="<?= e(pageUrl($path)) ?>" <?= $active === $key ? 'aria-current="page"' : '' ?>><?= e($label) ?></a>
            <?php endforeach; ?>
            <?php if ($viewer): ?>
                <a href="<?= e(pageUrl('profile.php')) ?>">Profile</a>
                <form action="<?= e(pageUrl('logout.php')) ?>" method="post"><button type="submit">Sign out</button></form>
            <?php else: ?>
                <a href="<?= e(pageUrl('login.php')) ?>">Sign in</a>
            <?php endif; ?>
        </nav>
    </dialog>
    <?php endif; ?>
</header>
<main id="main" class="max-w-7xl <?= e($active) ?>">
