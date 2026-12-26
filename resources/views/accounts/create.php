<?php
$minimums = AccountController::MINIMUMS;
$selected = is_string($_GET['type'] ?? null) && isset($minimums[$_GET['type']]) ? $_GET['type'] : 'savings';
?>
<a href="accounts.php">All accounts</a>
<h1>Compare accounts</h1>
<?php if (isset($_SESSION['error'])) {
    showMessage($_SESSION['error']);
    unset($_SESSION['error']);
} ?>
<div class="account-options">
    <fieldset>
        <legend>Account type</legend>
        <div class="choices">
            <?php foreach ($minimums as $type => $minimum): ?>
                <label>
                    <input name="account_type" type="radio" value="<?= e($type) ?>" data-min="<?= $minimum ?>" <?= $selected === $type ? 'checked' : '' ?>>
                    <span><?= e(ucfirst($type)) ?><small>Minimum deposit <?= money($minimum) ?></small></span>
                </label>
            <?php endforeach; ?>
        </div>
    </fieldset>
    <label class="amount">Initial deposit ($)
        <input id="initial_deposit" name="initial_deposit" type="number" step="0.01" min="<?= $minimums[$selected] ?>" required>
    </label>
    <output for="initial_deposit" id="deposit-check" aria-live="polite"></output>
    <p id="opening-status">Additional accounts cannot be opened online. The account agreement is unavailable.</p>
    <div class="actions">
        <button type="button" class="button" disabled aria-describedby="opening-status">Open account</button>
        <a href="accounts.php">Cancel</a>
    </div>
</div>
