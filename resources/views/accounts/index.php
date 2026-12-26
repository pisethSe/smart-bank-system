<?php
$selection = $_GET['account'] ?? '';
$chosen = null;
foreach ($accounts as $item) {
    if ((string) $item['account_id'] === $selection || $item['account_number'] === $selection) {
        $chosen = $item;
        break;
    }
}
?>
<?php if ($chosen): ?>
    <a href="accounts.php">All accounts</a>
    <h1><?= e(accountLabel($chosen)) ?></h1>
    <section class="balance">
        <div>
            <p>Available balance</p>
            <strong><?= money($chosen['balance']) ?></strong>
        </div>
        <a class="button" href="transactions.php?account=<?= (int) $chosen['account_id'] ?>">View transactions <?= icon('next') ?></a>
    </section>
    <dl class="data-list">
        <div><dt>Account number</dt><dd><?= e($chosen['account_number']) ?></dd></div>
        <div><dt>Interest rate</dt><dd><?= $chosen['interest_rate'] === null ? 'Unavailable' : e((float) $chosen['interest_rate']) . '%' ?></dd></div>
        <div><dt>Opened</dt><dd><?= date('M j, Y', strtotime($chosen['created_at'])) ?></dd></div>
        <div><dt>Status</dt><dd><?= e(ucfirst($chosen['status'])) ?></dd></div>
    </dl>
    <p class="empty">Online transfers are currently unavailable.</p>
<?php else: ?>
    <div class="line">
        <h1>Accounts</h1>
        <a class="button" href="accounts.php?action=create">Compare accounts</a>
    </div>
    <?php
    if ($selection !== '') showMessage('This account is unavailable.');
    foreach (['success', 'error'] as $type) {
        if (isset($_SESSION[$type])) {
            showMessage($_SESSION[$type], $type === 'error');
            unset($_SESSION[$type]);
        }
    }
    ?>
    <?php if (!$accounts): ?>
        <p class="empty">You have no active accounts.</p>
    <?php elseif (count($accounts) > 1): ?>
        <section class="balance"><div><p>Total balance</p><strong><?= money(array_sum(array_column($accounts, 'balance'))) ?></strong></div></section>
    <?php endif; ?>
    <?php foreach ($accounts as $item): ?>
        <a class="account-row" href="accounts.php?account=<?= (int) $item['account_id'] ?>">
            <span><?= e(accountLabel($item)) ?></span>
            <strong><?= money($item['balance']) ?></strong><?= icon('next') ?>
        </a>
    <?php endforeach; ?>
<?php endif; ?>
