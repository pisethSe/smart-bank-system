<?php
$values = $revenue['data'];
if (!$values) {
    echo '<p>No revenue figures are available.</p>';
    return;
}
$top = max(10, ceil(max($values) / 10) * 10);
$points = [];
foreach ($values as $index => $value) {
    $x = count($values) === 1 ? 290 : 42 + 500 * $index / (count($values) - 1);
    $points[] = round($x, 2) . ',' . round(224 - $value / $top * 200, 2);
}
?>
<svg class="chart" viewBox="0 0 580 264" role="img" aria-label="Monthly revenue in millions of dollars. Exact values follow the chart.">
    <?php for ($n = 0; $n <= 5; $n++): $y = 224 - $n * 40; ?>
        <line x1="42" x2="542" y1="<?= $y ?>" y2="<?= $y ?>" stroke="var(--line)"/>
        <text x="20" y="<?= $y + 5 ?>"><?= $top * $n / 5 ?></text>
    <?php endfor; ?>
    <polyline points="<?= e(implode(' ', $points)) ?>" fill="none" stroke="var(--navy)" stroke-width="2.5"/>
    <?php foreach ($points as $index => $point): [$x, $y] = explode(',', $point); ?>
        <rect x="<?= $x - 4 ?>" y="<?= $y - 4 ?>" width="8" height="8" fill="var(--navy)"/>
        <text x="<?= $x ?>" y="251"><?= e($revenue['labels'][$index]) ?></text>
    <?php endforeach; ?>
</svg>
