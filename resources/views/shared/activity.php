<section class="activity" aria-label="Transaction history">
    <?php if (!$history): ?>
        <div class="line"><h2>Recent transactions</h2><span>Last 30 days</span></div>
    <?php endif; ?>
    <?php if (!$transactions): ?>
        <p class="empty"><?= $page > 1 ? 'No more transactions.' : ($history ? 'No transactions yet.' : 'No transactions in the last 30 days.') ?></p>
    <?php endif; ?>
    <?php foreach ($transactions as $tx):
        $incoming = $account ? $tx['to_account_id'] == $account['account_id'] : (bool) $tx['own_to'];
        $outgoing = $account ? $tx['from_account_id'] == $account['account_id'] : (bool) $tx['own_from'];
        $internal = $incoming && $outgoing;
        $completed = $tx['status'] === 'completed';
        $credit = $completed && $incoming && !$internal;
        $sign = !$completed || $internal ? '' : ($incoming ? '+' : '−');
        $name = trim((string) $tx['description']) ?: ucfirst($tx['transaction_type']);
        ?>
        <details class="entry">
            <summary>
                <?php if ($internal): ?>
                    <span class="direction"><?= icon('next') ?></span>
                <?php else: ?>
                    <span class="direction <?= $credit ? 'credit' : '' ?>"><?= icon($incoming ? 'in' : 'out') ?></span>
                <?php endif; ?>
                <span class="entry-name"><?= e($name) ?>
                    <small><?= date('M j, Y', strtotime($tx['created_at'])) ?></small>
                    <?php if ($internal): ?><small>Between your accounts</small><?php endif; ?>
                    <?php if (!$completed): ?><small class="exception"><?= e(ucfirst($tx['status'])) ?></small><?php endif; ?>
                </span>
                <strong class="<?= $credit ? 'credit' : '' ?>"><?= $sign . money($tx['amount']) ?></strong>
                <?= icon('next') ?>
            </summary>
            <dl class="facts">
                <?php if ($completed): ?><div><dt>Status</dt><dd>Completed</dd></div><?php endif; ?>
                <div><dt>Reference</dt><dd><?= e($tx['transaction_ref']) ?></dd></div>
                <div><dt>Time</dt><dd><?= date('g:i a', strtotime($tx['created_at'])) ?></dd></div>
                <?php foreach (['from_account' => 'From', 'to_account' => 'To'] as $column => $label): ?>
                    <?php if ($tx[$column]): ?><div><dt><?= $label ?></dt><dd>•••• <?= e(substr($tx[$column], -4)) ?></dd></div><?php endif; ?>
                <?php endforeach; ?>
            </dl>
        </details>
    <?php endforeach; ?>
    <div class="pagination">
        <?php if (!$history): ?>
            <a href="<?= e(pageUrl('transactions.php', $filter)) ?>">View all transactions <?= icon('next') ?></a>
        <?php else: ?>
            <?php if ($page > 1): ?><a href="<?= e(pageUrl('transactions.php', $filter + ['page' => $page - 1])) ?>">Newer transactions</a><?php endif; ?>
            <?php if ($more): ?><a href="<?= e(pageUrl('transactions.php', $filter + ['page' => $page + 1])) ?>">Older transactions <?= icon('next') ?></a><?php endif; ?>
        <?php endif; ?>
    </div>
</section>
