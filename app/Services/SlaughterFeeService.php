<?php

namespace App\Services;

use App\Models\SlaughterBatch;
use App\Models\SpeciesPrice;
use Illuminate\Support\Collection;

class SlaughterFeeService
{
    /**
     * Official Digos City Slaughterhouse default Katay rates (PHP / head).
     *
     * @var array<string, float>
     */
    public const DEFAULT_PRICES = [
        'Carabao' => 500.00,
        'Cow' => 450.00,
        'Pig (>50kg)' => 260.00,
        'Pig (<=50kg)' => 150.00,
        'Goat' => 150.00,
    ];

    /**
     * @return array<string, float>
     */
    public function currentPriceMap(): array
    {
        $map = [];
        foreach (self::DEFAULT_PRICES as $species => $price) {
            $map[strtolower($species)] = $price;
        }

        SpeciesPrice::orderBy('id')->get()->each(function (SpeciesPrice $row) use (&$map): void {
            $map[strtolower($row->species)] = (float) $row->price_per_katay;
        });

        return $map;
    }

    /**
     * @return list<array{species: string, price_per_katay: float}>
     */
    public function formattedRates(): array
    {
        $map = $this->currentPriceMap();

        return array_map(
            fn (string $species): array => [
                'species' => $species,
                'price_per_katay' => $map[strtolower($species)] ?? self::DEFAULT_PRICES[$species],
            ],
            array_keys(self::DEFAULT_PRICES),
        );
    }

    /**
     * @param  array<string, float>  $prices
     */
    public function updateRates(array $prices): void
    {
        foreach (array_keys(self::DEFAULT_PRICES) as $species) {
            if (! array_key_exists($species, $prices)) {
                continue;
            }

            SpeciesPrice::updateOrCreate(
                ['species' => $species],
                ['price_per_katay' => (float) $prices[$species]],
            );
        }

        SpeciesPrice::where('species', 'Pig')->delete();
    }

    /**
     * Resolve per-head Katay fee (supports dual Pig >50kg / <=50kg tiers).
     *
     * @param  array<string, float>|null  $priceMap
     */
    public function resolveUnitPrice(SlaughterBatch $batch, ?array $priceMap = null): float
    {
        $map = $priceMap ?? $this->currentPriceMap();
        $key = strtolower($batch->species);

        if (isset($map[$key])) {
            return $map[$key];
        }

        if ($key === 'pig' || $key === 'hog') {
            $avgWeight = (float) $batch->weight_kg / max(1, (int) $batch->head_count);

            return $avgWeight > 50
                ? ($map['pig (>50kg)'] ?? 260.00)
                : ($map['pig (<=50kg)'] ?? 150.00);
        }

        return 0.0;
    }

    /**
     * @param  Collection<int, SlaughterBatch>  $batches
     */
    public function calculateTotalFees(Collection $batches): float
    {
        $map = $this->currentPriceMap();

        return (float) $batches->sum(
            fn (SlaughterBatch $b): float => $this->resolveUnitPrice($b, $map) * (int) $b->head_count
        );
    }
}
