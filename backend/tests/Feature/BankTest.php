<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\Ledger;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\TestCase;

class BankTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private int $from;

    private array $payment;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
        $this->from = app(Ledger::class)->open($this->user, 'savings');
        $to = app(Ledger::class)->open(User::factory()->create(), 'checking');
        DB::table('accounts')->where('id', $this->from)->update(['balance' => 50000]);
        $this->payment = ['reference' => Str::uuid()->toString(), 'amount' => '105.77', 'from' => $this->from, 'to' => DB::table('accounts')->find($to)->number];
    }

    public function test_authenticated_transfer_balances_and_replays_only_once(): void
    {
        $this->actingAs($this->user);
        for ($i = 0; $i < 2; $i++) {
            $this->postJson('/api/transfer', $this->payment)->assertOk()->assertJsonPath('reference', $this->payment['reference']);
        }
        $this->assertDatabaseHas('accounts', ['id' => $this->from, 'balance' => 39423]);
        $this->assertDatabaseHas('accounts', ['number' => $this->payment['to'], 'balance' => 10577]);
        $this->assertDatabaseCount('transactions', 1);
        $this->assertDatabaseCount('journal_entries', 2);
        $this->assertSame(0, DB::table('journal_entries')->sum('delta'));
        $this->assertDatabaseHas('audit_logs', ['reference' => $this->payment['reference']]);
        $this->postJson('/api/transfer', ['amount' => '1'] + $this->payment)->assertStatus(409);
        $this->getJson('/api/transactions?direction=out')->assertJsonPath('entries.0.direction', 'out')->assertDontSee($this->payment['to']);
        $this->getJson('/api/transactions?direction=in')->assertJsonCount(0, 'entries');
    }

    public function test_failed_transfers_never_change_balances(): void
    {
        $this->actingAs($this->user);
        foreach ([['amount' => '500.01'], ['amount' => '0'], ['to' => 'missing'], ['to' => DB::table('accounts')->find($this->from)->number], ['from' => 999]] as $case) {
            $this->postJson('/api/transfer', $case + $this->payment)->assertUnprocessable();
        }
        DB::table('accounts')->where('number', $this->payment['to'])->update(['status' => 'frozen']);
        $this->postJson('/api/transfer', $this->payment)->assertUnprocessable();
        $this->assertDatabaseCount('transactions', 0);
        $this->assertDatabaseHas('accounts', ['id' => $this->from, 'balance' => 50000]);
    }

    public function test_cannot_spend_or_view_another_customers_account(): void
    {
        $this->actingAs(User::factory()->create());
        $this->getJson('/api/accounts?account='.$this->from)->assertNotFound();
        $this->postJson('/api/transfer', $this->payment)->assertUnprocessable();
        $this->getJson('/api/transactions')->assertJsonCount(0, 'entries')->assertJsonCount(0, 'accounts');
    }

    public function test_additional_account_requires_real_source_and_minimum(): void
    {
        $this->actingAs($this->user);
        $request = ['type' => 'checking'] + $this->payment;
        $this->postJson('/api/accounts', $request)->assertUnprocessable();
        $this->assertDatabaseCount('accounts', 2);
        $id = $this->postJson('/api/accounts', ['amount' => '500'] + $request)->assertOk()->json('account');
        $this->postJson('/api/accounts', ['amount' => '500'] + $request)->assertOk()->assertJsonPath('account', $id);
        $this->assertDatabaseCount('accounts', 3);
        $this->assertDatabaseHas('accounts', ['id' => $id, 'balance' => 50000]);
        $this->assertDatabaseHas('accounts', ['id' => $this->from, 'balance' => 0]);
        $this->getJson('/api/accounts')->assertJsonPath('entries.0.direction', 'internal');
        $this->getJson('/api/accounts?account='.$id)->assertJsonPath('entries.0.direction', 'in');
    }

    public function test_history_filters_order_and_pagination(): void
    {
        $this->actingAs($this->user);
        for ($i = 1; $i <= 21; $i++) {
            $this->postJson('/api/transfer', ['reference' => Str::uuid()->toString(), 'amount' => (string) $i, 'description' => 'Test '.$i] + $this->payment)->assertOk();
        }
        $this->getJson('/api/transactions?sort=largest')->assertJsonCount(20, 'entries')->assertJsonPath('entries.0.amount', 2100)->assertJsonPath('more', true);
        $this->getJson('/api/transactions?sort=oldest&page=2')->assertJsonCount(1, 'entries')->assertJsonPath('entries.0.amount', 2100)->assertJsonPath('more', false);
        $this->getJson('/api/transactions?q=Test%2021')->assertJsonCount(1, 'entries');
        $this->getJson('/api/transactions?q=%25')->assertJsonCount(0, 'entries');
        $this->getJson('/api/transactions?recent=1')->assertJsonCount(5, 'entries');
        $this->getJson('/api/transactions?page=-5')->assertUnprocessable();
    }

    public function test_roles_and_application_persistence(): void
    {
        $this->getJson('/api/accounts')->assertUnauthorized();
        $this->actingAs($this->user)->getJson('/api/investor')->assertForbidden();
        foreach (['accredited_investor', 'investor'] as $role) {
            $investor = User::factory()->create(['role' => $role]);
            $this->actingAs($investor)->getJson('/api/accounts')->assertForbidden();
            $this->postJson('/api/transfer', $this->payment)->assertForbidden();
            $this->getJson('/api/investor/financial-data')->assertJsonCount(12, 'revenue.data');
            $this->getJson('/api/investor/documents')->assertJsonCount(3);
            $this->postJson('/api/investor/partnership-application', [])->assertUnprocessable();
            $this->postJson('/api/investor/partnership-application', ['partnership_type' => 'Private Equity', 'message' => 'Test', 'investment_amount' => 1000])->assertOk();
            $this->getJson('/api/investor')->assertJsonCount(1, 'applications')->assertJsonPath('applications.0.amount', 100000);
        }
    }

    public function test_registration_and_profile_protect_role_and_balance(): void
    {
        $details = ['username' => 'morgan', 'email' => 'person@example.test', 'first_name' => 'Casey', 'last_name' => "O'Neil", 'address' => 'Example Street', 'phone' => '555-0123', 'dob' => '1990-06-15', 'role' => 'admin'];
        $this->postJson('/api/register', $details + ['password' => 'testpassword', 'password_confirmation' => 'testpassword'])->assertOk()->assertJsonPath('user.role', 'customer')->assertJsonMissingPath('user.password');
        $this->getJson('/api/accounts')->assertJsonPath('accounts.0.balance', 0);
        $this->patchJson('/api/profile', ['username' => $this->user->username] + $details)->assertUnprocessable();
        $this->patchJson('/api/profile', ['address' => '3 & 4'] + $details)->assertOk()->assertJsonPath('user.address', '3 & 4')->assertJsonPath('user.role', 'customer');
        $this->postJson('/api/logout')->assertOk();
        $this->getJson('/api/accounts')->assertUnauthorized();
        $this->postJson('/api/login', ['username' => 'morgan', 'password' => 'testpassword'])->assertOk();
    }

    public function test_inactive_users_cannot_sign_in(): void
    {
        $this->user->updateQuietly(['name' => 'Inactive']);
        $this->user->status = 'suspended';
        $this->user->save();
        $this->postJson('/api/login', ['username' => $this->user->username, 'password' => 'password'])->assertUnprocessable();
        $this->actingAs($this->user)->getJson('/api/accounts')->assertUnauthorized();
    }
}
