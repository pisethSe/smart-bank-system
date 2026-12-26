<?php
require_once __DIR__ . '/../resources/templates/main.php';
startFormSession();
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (!validForm()) {
        $error = 'This form expired. Check your details and try again.';
    } elseif (!filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL)
        || array_filter(['username', 'first_name', 'last_name', 'dob', 'phone', 'address'],
            fn ($field) => trim((string) filter_input(INPUT_POST, $field)) === '')) {
        $error = 'Complete all fields and enter a valid email address.';
    } else {
        try {
            $db = Database::getInstance()->getConnection();
            $db->beginTransaction();
            $result = (new AuthController())->register();
            if (!empty($result['success'])) {
                $db->commit();
                finishForm('login.php', 'Savings account opened. Sign in to view your balance.');
            }
            $db->rollBack();
            $error = $result['error'];
        } catch (Throwable $exception) {
            if (isset($db) && $db->inTransaction()) $db->rollBack();
            $error = 'We could not open your account. Check your details and try again.';
        }
    }
}
pageStart('Open a savings account', 'register');
?>
<h1>Open a savings account</h1>
<?php showMessage($error); ?>
<form method="post" data-progress="Opening account…">
    <?php require __DIR__ . '/../resources/views/shared/profile-fields.php'; ?>
    <fieldset>
        <legend>Password</legend>
        <div class="fields">
            <label>New password<input name="password" type="password" autocomplete="new-password" required></label>
            <label>Confirm password<input name="confirm_password" type="password" autocomplete="new-password" required></label>
        </div>
    </fieldset>
    <button class="button" type="submit">Open savings account</button>
</form>
<?php pageEnd(); ?>
