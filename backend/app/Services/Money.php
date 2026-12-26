<?php

namespace App\Services;

use Illuminate\Validation\ValidationException;

final class Money
{
    public static function cents(string $value): int
    {
        if (! preg_match('/^\d{1,10}(?:\.\d{1,2})?$/D', $value)) {
            throw ValidationException::withMessages(['amount' => 'Enter an amount with up to two decimal places.']);
        }
        [$dollars, $fraction] = array_pad(explode('.', $value), 2, '');
        $cents = (int) $dollars * 100 + (int) str_pad($fraction, 2, '0');
        if ($cents < 1) {
            throw ValidationException::withMessages(['amount' => 'Enter at least $0.01.']);
        }

        return $cents;
    }
}
