<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment(['local', 'testing'])) {
            throw new \RuntimeException('Demo seeding is only available in development.');
        }
        $password = env('DEMO_PASSWORD');
        if (! is_string($password) || strlen($password) < 12) {
            throw new \RuntimeException('Set DEMO_PASSWORD to a local password of at least 12 characters.');
        }
        DB::transaction(function () use ($password) {
            foreach (['customer' => 'Alex Morgan', 'investor' => 'Sam Davis'] as $role => $name) {
                [$first,$last] = explode(' ', $name);
                $user = new User(['username' => $role.'1', 'name' => $name, 'first_name' => $first, 'last_name' => $last,
                    'dob' => '1990-04-20', 'phone' => '555-0100', 'address' => '42 Example Street',
                    'email' => $role.'@example.test', 'password' => $password]);
                $user->role = $role;
                $user->save();
                if ($role === 'investor') {
                    continue;
                }
                foreach (['savings', 'checking'] as $i => $type) {
                    $id = DB::table('accounts')->insertGetId(['user_id' => $user->id, 'type' => $type, 'number' => 'SB001000'.($i + 1),
                        'interest_bps' => $i ? 0 : 250, 'created_at' => now()->subMonths(6), 'updated_at' => now()]);
                    $entries = $i ? [['Initial deposit', 125000]] : [
                        ['Opening deposit', 500000], ['City transit', -2850], ['Interest payment', 1050], ['Harbor Market', -6340],
                        ['Payroll deposit', 275000], ['Northside Pharmacy', -2295], ['Monthly rent', -135000], ['Grocery refund', 1850],
                    ];
                    $balance = 0;
                    foreach ($entries as $n => [$description,$delta]) {
                        $balance += $delta;
                        $tid = DB::table('transactions')->insertGetId(['actor_id' => $user->id, 'reference' => Str::uuid()->toString(),
                            'type' => $delta > 0 ? 'deposit' : 'withdrawal', 'description' => $description, 'amount' => abs($delta),
                            ($delta > 0 ? 'to_account_id' : 'from_account_id') => $id, 'created_at' => now()->subDays($n ? 8 - $n : 90)]);
                        DB::table('journal_entries')->insert(['transaction_id' => $tid, 'account_id' => $id, 'delta' => $delta, 'balance_after' => $balance]);
                    }
                    DB::table('accounts')->where('id', $id)->update(['balance' => $balance]);
                }
            }
        });
    }
}
