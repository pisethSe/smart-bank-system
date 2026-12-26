<?php
require_once __DIR__ . '/../resources/templates/main.php';
if (isset($_COOKIE['session_id'], $_COOKIE['token'])) {
    header('Location: dashboard.php');
    exit;
}
if (!empty($_SERVER['PATH_INFO'])) {
    http_response_code(404);
    pageStart('Page unavailable', '');
    echo '<h1>Page unavailable</h1><a href="' . e(pageUrl()) . '">Return to SmartBank</a>';
    pageEnd();
    exit;
}
require __DIR__ . '/../resources/views/shared/sign-in.php';
pageStart('Online banking', 'home');
?>
<div class="landing">
    <section class="auth-form">
        <h1>Sign in to SmartBank</h1>
        <?php signInForm($response); ?>
    </section>
    <section class="intro" id="customers">
        <h2>Personal banking</h2>
        <p>Check your balance, review transactions and update your contact details.</p>
        <a href="register.php" class="button">Open a savings account <?= icon('next') ?></a>
    </section>
</div>
<?php require __DIR__ . '/../components/investor_portal.php'; ?>
<?php pageEnd(); ?>
