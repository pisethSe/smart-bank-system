<?php
require_once __DIR__ . '/../resources/templates/main.php';
require __DIR__ . '/../resources/views/shared/sign-in.php';
if (isset($_COOKIE['smartbank_forms'])) startFormSession();
pageStart('Sign in', 'login');
?>
<section class="auth-form">
    <h1>Sign in to SmartBank</h1>
    <?php
    if (!$response) showNotice('login.php');
    signInForm($response);
    ?>
</section>
<?php pageEnd(); ?>
