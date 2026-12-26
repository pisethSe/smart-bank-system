<?php

use App\Http\Controllers\BankController;
use App\Http\Controllers\InvestorController;
use App\Http\Controllers\RecoveryController;
use App\Http\Controllers\SessionController;
use App\Http\Middleware\EnsureRole;
use Illuminate\Support\Facades\Route;

Route::prefix('api')->group(function () {
    Route::get('session', [SessionController::class, 'show']);
    Route::middleware(['guest', 'throttle:30,1'])->group(function () {
        Route::post('login', [SessionController::class, 'login']);
        Route::post('forgot-password', [RecoveryController::class, 'requestLink'])->middleware('throttle:5,1,recovery:');
        Route::post('reset-password', [RecoveryController::class, 'reset']);
        Route::post('register', [SessionController::class, 'register']);
    });
    Route::post('logout', [SessionController::class, 'logout']);
    Route::patch('profile', [SessionController::class, 'update'])->middleware(EnsureRole::class);
    Route::middleware(EnsureRole::class.':customer')->group(function () {
        Route::get('accounts', [BankController::class, 'index']);
        Route::get('transactions', [BankController::class, 'index']);
        Route::post('accounts', [BankController::class, 'open']);
        Route::post('transfer', [BankController::class, 'transfer']);
    });
    Route::prefix('investor')->middleware(EnsureRole::class.':investor,accredited_investor')->group(function () {
        Route::get('/', [InvestorController::class, 'index']);
        Route::get('financial-data', [InvestorController::class, 'data']);
        Route::get('documents', [InvestorController::class, 'documents']);
        Route::post('partnership-application', [InvestorController::class, 'apply'])->middleware('throttle:10,1');
    });
});
