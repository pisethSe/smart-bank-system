<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class RecoveryTest extends TestCase
{
    use RefreshDatabase;

    public function test_only_valid_single_use_links_reset_passwords(): void
    {
        Notification::fake();
        $user = User::factory()->create();
        $this->postJson('/api/forgot-password', ['email' => 'absent@example.test'])->assertOk();
        Notification::assertNothingSent();
        $this->postJson('/api/forgot-password', ['email' => $user->email])->assertOk();
        $notification = Notification::sent($user, ResetPassword::class)->first();
        $this->assertStringContainsString('/recover?token=', $notification->toMail($user)->actionUrl);
        $data = ['token' => $notification->token, 'email' => $user->email, 'password' => 'new-secret-123', 'password_confirmation' => 'new-secret-123'];
        $this->postJson('/api/reset-password', ['token' => 'invalid'] + $data)->assertUnprocessable();
        $this->postJson('/api/reset-password', $data)->assertOk();
        $this->postJson('/api/reset-password', $data)->assertUnprocessable();
        $this->postJson('/api/login', ['username' => $user->username, 'password' => $data['password']])->assertOk();
    }
}
