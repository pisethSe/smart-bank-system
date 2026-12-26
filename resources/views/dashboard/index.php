<?php
$history = $screen === 'transactions';
$title = $history ? 'Transactions' : 'Account overview';
pageStart($title, $screen, $user);
?>
<h1><?= e($title) ?></h1>
<?php
try {
    $customer = (new Customer())->findByUserId($user['id']);
    $accounts = $customer ? (new Account())->getByCustomer($customer['customer_id']) : [];
    $selected = $_GET['account'] ?? '';
    $account = null;
    foreach ($accounts as $item) {
        if ($item['account_number'] === $selected || (string) $item['account_id'] === $selected) {
            $account = $item;
            break;
        }
    }
    if (!$customer) {
        showMessage('Your customer profile is unavailable. Please contact your bank.');
    } elseif (!$accounts && !$history) {
        echo '<p>You have no active accounts.</p><a href="accounts.php?action=create">View account options</a>';
    } elseif ($selected !== '' && !$account) {
        showMessage('This account is unavailable.');
        echo '<a href="accounts.php">View accounts</a>';
    } else {
        if (!$history && count($accounts) === 1) $account = $accounts[0];
        $filter = $account ? ['account' => $account['account_id']] : [];
        if (count($accounts) > 1): ?>
            <nav class="tabs" aria-label="Choose an account">
                <a href="<?= $history ? 'transactions.php' : 'dashboard.php' ?>" <?= !$account ? 'aria-current="page"' : '' ?>>All accounts</a>
                <?php foreach ($accounts as $item): ?>
                    <a href="?account=<?= (int) $item['account_id'] ?>" <?= $account === $item ? 'aria-current="page"' : '' ?>>
                        <?= e(accountLabel($item)) ?>
                    </a>
                <?php endforeach; ?>
            </nav>
        <?php endif;
        if (!$history) require __DIR__ . '/../shared/balance.php';
        $limit = $history ? 20 : 5;
        $page = $history ? max(1, min(1000000, (int) ($_GET['page'] ?? 1))) : 1;
        $transactions = (new Transaction())->customerActivity($customer['customer_id'], $account['account_id'] ?? null, !$history, $limit + 1, ($page - 1) * $limit);
        $more = count($transactions) > $limit;
        $transactions = array_slice($transactions, 0, $limit);
        require __DIR__ . '/../shared/activity.php';
    }
} catch (PDOException $exception) {
    showMessage('We could not load your account information. Please refresh the page.');
}
pageEnd();
