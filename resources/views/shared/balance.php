<section class="balance" aria-label="Account balance">
    <div>
        <?php if ($account): ?>
            <h2><?= e(ucfirst($account['account_type'])) ?> <span class="suffix">•••• <?= e(substr($account['account_number'], -4)) ?></span></h2>
            <p>Available balance</p>
            <strong><?= money($account['balance']) ?></strong>
        <?php else: ?>
            <p>Total balance</p>
            <strong><?= money(array_sum(array_column($accounts, 'balance'))) ?></strong>
        <?php endif; ?>
    </div>
    <a class="button" href="<?= e(pageUrl('accounts.php', $filter)) ?>"><?= $account ? 'Account details' : 'View accounts' ?> <?= icon('next') ?></a>
</section>
<?php if ($account): ?>
<dl class="facts">
    <?php if ($account['interest_rate'] !== null): ?>
        <div><dt>Interest rate</dt><dd><?= e((float) $account['interest_rate']) ?>%</dd></div>
    <?php endif; ?>
    <div><dt>Opened</dt><dd><?= date('M j, Y', strtotime($account['created_at'])) ?></dd></div>
</dl>
<?php endif; ?>
