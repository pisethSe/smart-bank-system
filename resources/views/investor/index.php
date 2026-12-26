<?php
pageStart('Investor ' . strtolower($sections[$section]), 'investor', $viewer);

function investorFacts(array $values): void
{
    echo '<dl class="data-list">';
    foreach ($values as $label => $value) {
        echo '<div><dt>' . e($label) . '</dt><dd>' . e($value) . '</dd></div>';
    }
    echo '</dl>';
}
?>
<h1><?= $section === 'overview' ? 'Investor overview' : e($sections[$section]) ?></h1>
<nav class="tabs" aria-label="Investor sections" id="investor-tabs">
    <?php foreach ($sections as $id => $name): ?>
        <a href="?section=<?= e($id) ?>" <?= $section === $id ? 'aria-current="page"' : '' ?>><?= e($name) ?></a>
    <?php endforeach; ?>
</nav>
<?php if (in_array($section, ['overview', 'performance', 'market', 'opportunities'], true)): ?>
    <p class="disclosure">These figures are examples. Live financial data is unavailable.</p>
<?php endif; ?>
<?php if ($section === 'overview'): ?>
    <section class="balance">
        <div>
            <h2>Portfolio value</h2>
            <strong><?= money($portfolio['portfolio_value']) ?></strong>
        </div>
        <a class="button" href="?section=performance">Financial performance <?= icon('next') ?></a>
    </section>
    <h2>Selected investments</h2>
    <?php foreach ($portfolio['investments'] as $investment): ?>
        <div class="line record">
            <span><?= e($investment['name']) ?><small><?= date('M j, Y', strtotime($investment['date'])) ?></small></span>
            <strong><?= money($investment['amount']) ?></strong>
        </div>
    <?php endforeach; ?>
<?php elseif ($section === 'performance'): ?>
    <div class="split">
        <section>
            <h2>Monthly revenue</h2>
            <p class="muted">Millions of dollars</p>
            <?php require __DIR__ . '/revenue.php'; ?>
            <details>
                <summary>Revenue by month <?= icon('down') ?></summary>
                <?php investorFacts(array_combine($revenue['labels'], array_map(fn ($v) => money($v) . ' million', $revenue['data']))); ?>
            </details>
        </section>
        <section>
            <h2>Margins and ratios</h2>
            <?php investorFacts([
                'Net profit margin' => $performance['net_profit_margin'] . '%',
                'Operating margin' => $performance['operating_margin'] . '%',
                'Return on equity' => $performance['roe'] . '%',
                'Return on assets' => $performance['roa'] . '%',
                'Debt to equity' => $performance['debt_equity_ratio'],
                'Current ratio' => $performance['current_ratio'],
            ]); ?>
            <details>
                <summary>Revenue by service <?= icon('down') ?></summary>
                <?php investorFacts(['Digital banking' => '45%', 'Traditional services' => '30%', 'Investment products' => '15%', 'Other services' => '10%']); ?>
            </details>
        </section>
    </div>
<?php elseif ($section === 'market'): ?>
    <div class="split">
        <section>
            <h2>Digital banking market size</h2>
            <?php investorFacts(array_combine(['2020', '2021', '2022', '2023', '2024 estimate', '2025 estimate'],
                array_map(fn ($v) => '$' . $v . ' trillion', $market['industry_growth']))); ?>
        </section>
        <section>
            <h2>Market position</h2>
            <?php investorFacts([
                'SmartBank market share' => $market['market_share'] . '%',
                'Digital adoption' => $market['digital_adoption'] . '%',
                'Customer satisfaction' => $market['customer_satisfaction'] . ' out of 5',
            ]); ?>
        </section>
    </div>
<?php elseif ($section === 'opportunities'): ?>
    <?php foreach ($opportunities as $offer): ?>
        <details>
            <summary><?= e($offer['type']) ?> <?= icon('down') ?></summary>
            <p><?= e($offer['description']) ?></p>
            <p><?= money($offer['range'][0]) ?> to <?= money($offer['range'][1]) ?></p>
        </details>
    <?php endforeach; ?>
    <h2>Investment calculator</h2>
    <form id="calculator">
        <div class="fields">
            <label>Initial investment ($)<input name="amount" type="number" min="0.01" step="0.01" required></label>
            <label>Years<input name="years" type="number" min="1" max="100" required></label>
            <label>Annual return (%)<input name="rate" type="number" min="-100" step="0.01" required></label>
        </div>
        <p>Assumes annual compounding, before fees and taxes.</p>
        <button class="button" type="submit">Calculate future value</button>
        <output aria-live="polite"></output>
    </form>
<?php elseif ($section === 'partnership'): ?>
    <p>Online partnership applications are currently unavailable.</p>
    <a href="?section=reports">View document list <?= icon('next') ?></a>
<?php elseif ($section === 'compliance'): ?>
    <p>No verified compliance documents are available.</p>
<?php elseif ($section === 'reports'): ?>
    <?php
    $query = is_string($_GET['q'] ?? null) ? trim($_GET['q']) : '';
    $category = is_string($_GET['type'] ?? null) ? $_GET['type'] : '';
    $downloads = array_filter($documents, fn ($doc) => is_file(__DIR__ . '/../../../public' . $doc['url']));
    $shown = array_filter($documents, fn ($doc) => ($category === '' || $doc['type'] === $category)
        && ($query === '' || mb_stripos($doc['name'], $query) !== false));
    ?>
    <form class="filters" method="get">
        <input name="section" type="hidden" value="reports">
        <label>Document name<input type="search" name="q" value="<?= e($query) ?>"></label>
        <label>Document type
            <select name="type">
                <option value="">All types</option>
                <?php foreach (array_unique(array_column($documents, 'type')) as $type): ?>
                    <option <?= $type === $category ? 'selected' : '' ?>><?= e($type) ?></option>
                <?php endforeach; ?>
            </select>
        </label>
        <button class="button" type="submit">Find reports</button>
        <?php if ($query !== '' || $category !== ''): ?><a href="?section=reports">Clear filters</a><?php endif; ?>
    </form>
    <?php if (!$shown): ?>
        <p class="empty">No reports match these filters.</p>
    <?php elseif (!$downloads): ?>
        <p class="disclosure">These example reports are unavailable for download.</p>
    <?php endif; ?>
    <?php foreach ($shown as $index => $doc): ?>
        <div class="line record">
            <span><?= e($doc['name']) ?><small><?= e($doc['type']) ?></small></span>
            <?php if (isset($downloads[$index])): ?>
                <a href="<?= e(pageUrl(ltrim($doc['url'], '/'))) ?>" download>Download <?= e($doc['size']) ?></a>
            <?php elseif ($downloads): ?><span class="muted">File unavailable</span><?php endif; ?>
        </div>
    <?php endforeach; ?>
<?php endif; ?>
<?php pageEnd(); ?>
