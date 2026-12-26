<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->string('number')->unique();
            $table->string('type');
            $table->string('status')->default('active');
            $table->integer('balance')->default(0); // cents
            $table->integer('interest_bps')->default(0);
            $table->timestamps();
        });
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->uuid('reference')->unique();
            $table->foreignId('actor_id')->constrained('users');
            $table->foreignId('from_account_id')->nullable()->constrained('accounts');
            $table->foreignId('to_account_id')->nullable()->constrained('accounts');
            $table->string('type');
            $table->string('description');
            $table->integer('amount');
            $table->string('status')->default('completed');
            $table->timestamp('created_at');
            $table->index(['from_account_id', 'created_at']);
            $table->index(['to_account_id', 'created_at']);
        });
        Schema::create('journal_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('transaction_id')->constrained();
            $table->foreignId('account_id')->constrained();
            $table->integer('delta');
            $table->integer('balance_after');
            $table->unique(['transaction_id', 'account_id']);
        });
        Schema::create('applications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->string('partnership_type');
            $table->integer('amount');
            $table->text('message');
            $table->timestamp('created_at');
        });
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->string('action');
            $table->string('reference')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        foreach (['audit_logs', 'applications', 'journal_entries', 'transactions', 'accounts'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
