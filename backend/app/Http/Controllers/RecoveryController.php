<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\Ledger;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class RecoveryController extends Controller
{
    public function requestLink(Request $request): array
    {
        $credentials = $request->validate(['email' => 'required|email|max:100']);
        Password::sendResetLink($credentials + ['status' => 'active']);

        return ['success' => true];
    }

    public function reset(Request $request): array
    {
        $data = $request->validate(['email' => 'required|email|max:100', 'token' => 'required|string', 'password' => 'required|string|min:8|max:255|confirmed']);
        $result = Password::reset($data + ['status' => 'active'], function (User $user, string $password) {
            DB::transaction(function () use ($user, $password) {
                $user->password = $password;
                $user->setRememberToken(Str::random(60));
                $user->save();
                DB::table('sessions')->where('user_id', $user->id)->delete();
                Ledger::record($user, 'password_reset');
            });
            event(new PasswordReset($user));
        });
        if ($result !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['token' => 'This link has expired or is invalid. Request another link.']);
        }

        return ['success' => true];
    }
}
