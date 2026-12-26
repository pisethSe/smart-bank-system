<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\Ledger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class SessionController extends Controller
{
    public function show(Request $request): array
    {
        $user = $request->user();
        if ($user && $user->status !== 'active') {
            return $this->logout($request);
        }

        return ['csrf' => csrf_token(), 'user' => $user?->only(['id', 'name', 'username', 'email', 'role', 'first_name', 'last_name', 'dob', 'address', 'phone'])];
    }

    public function login(Request $request): array
    {
        $data = $request->validate(['username' => 'required|string|max:50', 'password' => 'required|string|max:255']);
        $key = 'login:'.strtolower($data['username']).':'.$request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            abort(429, 'Too many attempts. Try again in 15 minutes.');
        }
        if (! Auth::attempt($data + ['status' => 'active'])) {
            RateLimiter::hit($key, 900);
            throw ValidationException::withMessages(['username' => 'Check your username and password and try again.']);
        }
        RateLimiter::clear($key);
        $request->session()->regenerate();
        Ledger::record($request->user(), 'login');

        return $this->show($request);
    }

    public function logout(Request $request): array
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return $this->show($request);
    }

    private function details(Request $request, ?User $user = null): array
    {
        $rules = [
            'username' => ['required', 'string', 'max:50', Rule::unique('users')->ignore($user?->id)],
            'email' => ['required', 'email', 'max:100', Rule::unique('users')->ignore($user?->id)],
        ];
        if (! $user || $user->role === 'customer') {
            $rules += [
                'first_name' => 'required|string|max:100',
                'last_name' => 'required|string|max:100',
                'dob' => 'required|date_format:Y-m-d|before:today',
                'phone' => 'required|string|max:30',
                'address' => 'required|string|max:500',
            ];
        }
        if (! $user) {
            $rules['password'] = 'required|string|min:8|max:255|confirmed';
        }
        $data = $request->validate($rules);
        if (isset($data['first_name'])) {
            $data['name'] = $data['first_name'].' '.$data['last_name'];
        }

        return $data;
    }

    public function register(Request $request, Ledger $ledger): array
    {
        $input = $this->details($request);
        $user = DB::transaction(function () use ($input, $ledger) {
            $user = User::create($input);
            $ledger->open($user, 'savings');
            Ledger::record($user, 'register');

            return $user;
        });
        Auth::login($user->refresh());
        $request->session()->regenerate();

        return $this->show($request);
    }

    public function update(Request $request): array
    {
        $user = $request->user();
        $user->fill($this->details($request, $user));
        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }
        $user->save();
        Ledger::record($user, 'profile');

        return $this->show($request);
    }
}
