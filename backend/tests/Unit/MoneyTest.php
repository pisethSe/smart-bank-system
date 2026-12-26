<?php

namespace Tests\Unit;

use App\Services\Money;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class MoneyTest extends TestCase
{
    public function test_currency_preserves_cents(): void
    {
        $this->assertSame(1245, Money::cents('12.45'));
        $this->assertSame(10, Money::cents('0.1'));
        $this->assertSame(1, Money::cents('0.01'));
        $this->assertSame(900000000099, Money::cents('9000000000.99'));
    }

    public static function invalid(): array
    {
        return [['1.111'], ['-1'], ['0.00'], ['+2'], ['1e5'], ['99999999999'], ['x'], ['']];
    }

    #[DataProvider('invalid')]
    public function test_rejects_invalid_amounts(string $amount): void
    {
        $this->expectException(ValidationException::class);
        Money::cents($amount);
    }
}
