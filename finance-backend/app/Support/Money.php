<?php

namespace App\Support;

use InvalidArgumentException;

final class Money
{
    public static function toCents(string $amount): int
    {
        $amount = trim($amount);

        if (! preg_match('/^(-?)(\d{1,15})(?:\.(\d{1,2}))?$/', $amount, $matches)) {
            throw new InvalidArgumentException('Nominal uang tidak valid.');
        }

        $sign = $matches[1] === '-' ? -1 : 1;
        $whole = (int) $matches[2];
        $fraction = str_pad($matches[3] ?? '', 2, '0');

        return $sign * ($whole * 100 + (int) $fraction);
    }

    public static function fromCents(int $cents): string
    {
        $sign = $cents < 0 ? '-' : '';
        $absolute = abs($cents);

        return $sign.intdiv($absolute, 100).'.'.str_pad((string) ($absolute % 100), 2, '0', STR_PAD_LEFT);
    }

    public static function normalize(string $amount): string
    {
        return self::fromCents(self::toCents($amount));
    }

    public static function percentage(int $partCents, int $wholeCents): ?string
    {
        if ($wholeCents === 0) {
            return null;
        }

        $negative = ($partCents < 0) !== ($wholeCents < 0);
        $part = abs($partCents);
        $whole = abs($wholeCents);

        $scaled = $part * 100;
        $wholePercent = intdiv($scaled, $whole);
        $remainder = $scaled % $whole;
        $decimal = intdiv($remainder * 100 + intdiv($whole, 2), $whole);

        if ($decimal >= 100) {
            $wholePercent += 1;
            $decimal -= 100;
        }

        return ($negative ? '-' : '')
            .$wholePercent.'.'
            .str_pad((string) $decimal, 2, '0', STR_PAD_LEFT);
    }

    /**
     * @param  array<int, int>  $weights
     * @return array<int, int>
     */
    public static function allocateByWeights(int $totalCents, array $weights): array
    {
        if ($weights === []) {
            return [];
        }

        $totalWeight = array_sum($weights);

        if ($totalWeight <= 0 || $totalCents === 0) {
            return array_map(static fn (): int => 0, $weights);
        }

        $shares = [];
        $remainders = [];
        $allocated = 0;

        foreach ($weights as $key => $weight) {
            $numerator = bcmul((string) $totalCents, (string) $weight, 0);
            $share = (int) bcdiv($numerator, (string) $totalWeight, 0);
            $remainder = (int) bcmod($numerator, (string) $totalWeight);
            $shares[$key] = $share;
            $remainders[$key] = $remainder;
            $allocated += $share;
        }

        $leftover = $totalCents - $allocated;
        $order = array_keys($weights);

        usort($order, static function (int $left, int $right) use ($remainders): int {
            return [$remainders[$right], $left] <=> [$remainders[$left], $right];
        });

        foreach ($order as $key) {
            if ($leftover <= 0) {
                break;
            }

            $shares[$key] += 1;
            $leftover -= 1;
        }

        return $shares;
    }
}
