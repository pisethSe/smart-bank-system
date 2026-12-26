<fieldset>
    <legend>Sign-in details</legend>
    <input type="hidden" name="form_key" value="<?= e($_SESSION['form_key']) ?>">
    <div class="fields">
        <label>Username<input id="username" name="username" autocomplete="username" maxlength="50" value="<?= fieldValue('username', html_entity_decode($user['username'] ?? '', ENT_QUOTES, 'UTF-8')) ?>" required></label>
        <label>Email address<input id="email" name="email" type="email" autocomplete="email" maxlength="100" value="<?= fieldValue('email', $user['email'] ?? '') ?>" required></label>
    </div>
</fieldset>
<?php if (!isset($user) || !empty($customer)): ?>
<fieldset>
    <legend>Personal information</legend>
    <div class="fields">
        <label>First name<input id="first_name" name="first_name" autocomplete="given-name" maxlength="100" value="<?= fieldValue('first_name', $customer['first_name'] ?? '') ?>" required></label>
        <label>Last name<input id="last_name" name="last_name" autocomplete="family-name" maxlength="100" value="<?= fieldValue('last_name', $customer['last_name'] ?? '') ?>" required></label>
        <label>Date of birth<input id="dob" type="date" name="dob" autocomplete="bday" value="<?= fieldValue('dob', $customer['date_of_birth'] ?? '') ?>" required></label>
        <label>Phone number<input id="phone" name="phone" type="tel" autocomplete="tel" maxlength="20" value="<?= fieldValue('phone', $customer['phone'] ?? '') ?>" required></label>
        <label class="span">Address<textarea id="address" name="address" rows="2" autocomplete="street-address" required><?= fieldValue('address', $customer['address'] ?? '') ?></textarea></label>
    </div>
</fieldset>
<?php endif; ?>
