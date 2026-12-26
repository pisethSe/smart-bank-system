<?php
require_once __DIR__ . '/../resources/templates/main.php';
startFormSession();
AuthMiddleware::requireAuth();
$user = AuthMiddleware::getCurrentUser();
$users = new User();
$customers = new Customer();
$customer = $user['role'] === 'customer' ? $customers->findByUserId($user['id']) : null;
$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = trim((string) filter_input(INPUT_POST, 'username', FILTER_SANITIZE_FULL_SPECIAL_CHARS));
    $email = filter_input(INPUT_POST, 'email', FILTER_VALIDATE_EMAIL);
    $input = ['first_name', 'last_name', 'dob', 'phone', 'address'];
    if (!validForm()) {
        $error = 'This form expired. Check your details and try again.';
    } elseif ($username === '' || !$email || ($customer && array_filter($input, fn ($key) => trim((string) filter_input(INPUT_POST, $key)) === ''))) {
        $error = 'Complete all fields and enter a valid email address.';
    } elseif (($other = $users->findByUsername($username)) && $other['user_id'] != $user['id']) {
        $error = 'This username is taken. Choose another.';
    } elseif (($other = $users->findByEmail($email)) && $other['user_id'] != $user['id']) {
        $error = 'This email address is already in use.';
    } else {
        $db = Database::getInstance()->getConnection();
        try {
            $db->beginTransaction();
            $users->update($user['id'], $username, $email);
            if ($customer) {
                $customers->update($customer['customer_id'], [
                    'first_name' => trim($_POST['first_name']),
                    'last_name' => trim($_POST['last_name']),
                    'date_of_birth' => $_POST['dob'],
                    'phone' => trim($_POST['phone']),
                    'address' => trim($_POST['address']),
                ]);
            }
            $db->commit();
            finishForm('profile.php', 'Profile saved.');
        } catch (Throwable $exception) {
            if ($db->inTransaction()) $db->rollBack();
            $error = 'We could not save your profile. Check your details and try again.';
        }
    }
}
pageStart('Profile', 'profile', $user);
?>
<h1>Profile</h1>
<?php
showMessage($error);
if (!$error) showNotice('profile.php');
unset($_SESSION['user']);
?>
<form method="post" data-progress="Saving…">
    <?php require __DIR__ . '/../resources/views/shared/profile-fields.php'; ?>
    <button type="submit" class="button">Save changes</button>
</form>
<?php pageEnd(); ?>
