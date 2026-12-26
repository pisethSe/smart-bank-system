<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class Ledger
{
    public const MINIMUMS = ['savings' => 10000, 'checking' => 50000, 'business' => 100000];

    public static function record(User $user, string $action, ?string $reference = null): void
    {
        DB::table('audit_logs')->insert(['user_id' => $user->id, 'action' => $action, 'reference' => $reference]);
    }

    public function open(User $user, string $type): int
    {
        return DB::table('accounts')->insertGetId([
            'user_id' => $user->id, 'type' => $type,
            'number' => 'SB'.random_int(100000000000, 999999999999),
            'created_at' => now(), 'updated_at' => now(),
        ]);
    }

    // An additional account is funded only by debiting the authenticated owner.
    // An IMMEDIATE SQLite transaction serializes the reference check and both legs.
    public function post(User $user, array $input, bool $opening = false): array
    {
        $amount = Money::cents($input['amount']);
        $kind = $opening ? 'opening' : 'transfer';
        $reference = $input['reference'];
        $description = $opening ? 'Open '.$input['type'].' account' : ($input['description'] ?? 'Transfer');

        return DB::transaction(function () use ($user, $input, $amount, $kind, $opening, $reference, $description) {
            $prior = DB::table('transactions as t')->join('accounts as a', 't.to_account_id', '=', 'a.id')->where('reference', $reference)->first(['t.*', 'a.number']);
            if ($prior) {
                abort_unless($prior->actor_id === $user->id && $prior->type === $kind && $prior->amount === $amount
                && $prior->description === $description && $prior->from_account_id === (int) $input['from']
                && ($opening || $prior->number === $input['to']), 409, 'That reference has already been used.');

                return ['reference' => $reference, 'account' => $opening ? $prior->to_account_id : null];
            }
            $source = DB::table('accounts')->where(['user_id' => $user->id, 'id' => $input['from'], 'status' => 'active'])->first();
            if (! $source || $source->balance < $amount) {
                throw ValidationException::withMessages(['from' => 'Choose an active account with sufficient funds.']);
            }
            if ($opening && $amount < self::MINIMUMS[$input['type']]) {
                throw ValidationException::withMessages(['amount' => 'The deposit is below the account minimum.']);
            }
            $target = $opening ? $this->open($user, $input['type']) : DB::table('accounts as a')->join('users as u', 'u.id', '=', 'a.user_id')
                ->where(['a.number' => $input['to'], 'a.status' => 'active', 'u.status' => 'active'])->value('a.id');
            if (! $target || $source->id === $target) {
                throw ValidationException::withMessages(['to' => 'Choose a different, active SmartBank account.']);
            }
            $id = DB::table('transactions')->insertGetId(['actor_id' => $user->id, 'from_account_id' => $source->id,
                'to_account_id' => $target, 'type' => $kind, 'amount' => $amount, 'description' => $description, 'reference' => $reference, 'created_at' => now()]);
            foreach ([$source->id => -$amount, $target => $amount] as $account => $delta) {
                $row = DB::table('accounts')->where('id', $account);
                $row->increment('balance', $delta, ['updated_at' => now()]);
                DB::table('journal_entries')->insert(['transaction_id' => $id, 'account_id' => $account,
                    'delta' => $delta, 'balance_after' => $row->value('balance')]);
            }
            self::record($user, $kind, $reference);

            return ['reference' => $reference, 'account' => $opening ? $target : null];
        }, 3);
    }
}
