<?php
$attempted = $_SERVER['REQUEST_METHOD'] === 'POST' || isset($_GET['username']) || isset($_GET['password']);
try {
    $response = $attempted ? (new AuthController())->login() : [];
} catch (Exception $exception) {
    error_log('Sign-in database error ' . $exception->getCode());
    http_response_code(503);
    $response = ['error' => 'Sign-in is unavailable. Please try again later.'];
}

if (($response['error'] ?? null) === 'Invalid credentials') {
    $response['error'] = 'Check your username and password and try again.';
}

if (isset($response['success']) && $response['success']) {
    header('Location: dashboard.php');
    exit();
}

function signInForm(array $response): void
{
    showMessage($response['error'] ?? '');
    ?>
    <form id="sign-in" method="post" data-progress="Signing in…">
        <label>Username
            <input id="username" name="username" autocomplete="username" value="<?= fieldValue('username') ?>" required>
        </label>
        <label>Password
            <input id="password" type="password" name="password" autocomplete="current-password" required>
        </label>
        <button class="button" type="submit" name="login_submit">Sign in</button>
    </form>
    <details class="recovery">
        <summary>Forgot your password? <?= icon('down') ?></summary>
        <p>Contact your bank to reset your password. Online resets are unavailable.</p>
    </details>
    <?php
}
