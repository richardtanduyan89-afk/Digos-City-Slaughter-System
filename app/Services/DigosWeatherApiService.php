<?php

namespace App\Services;

use App\Exceptions\ExternalApiException;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class DigosWeatherApiService
{
    /**
     * Fetch live Digos City weather & livestock holding-pen heat advisory
     * via Open-Meteo REST API with timeout, retry, caching, and graceful fallback.
     *
     * @return array{
     *     location: string,
     *     temperature_c: float|null,
     *     humidity_pct: int|null,
     *     wind_kmh: float|null,
     *     advisory_level: string,
     *     advisory_message: string,
     *     source: string,
     *     fetched_at: string
     * }
     */
    public function getAdvisory(): array
    {
        $ttl = (int) config('services.digos_weather.cache_ttl', 600);

        return Cache::remember('digos_city_weather_advisory', $ttl, function (): array {
            try {
                return $this->fetchFromApi();
            } catch (Throwable $e) {
                Log::warning('DigosWeatherApiService fallback triggered', [
                    'error' => $e->getMessage(),
                ]);

                return [
                    'location' => 'Digos City, Davao del Sur',
                    'temperature_c' => null,
                    'humidity_pct' => null,
                    'wind_kmh' => null,
                    'advisory_level' => 'Unavailable',
                    'advisory_message' => 'Live weather feed temporarily unavailable; follow standard pen ventilation protocol.',
                    'source' => 'fallback',
                    'fetched_at' => now()->toIso8601String(),
                ];
            }
        });
    }

    /**
     * Strict fetch (throws custom ExternalApiException on failure).
     *
     * @return array{
     *     location: string,
     *     temperature_c: float|null,
     *     humidity_pct: int|null,
     *     wind_kmh: float|null,
     *     advisory_level: string,
     *     advisory_message: string,
     *     source: string,
     *     fetched_at: string
     * }
     *
     * @throws ExternalApiException
     */
    public function fetchFromApi(): array
    {
        $url = (string) config('services.digos_weather.base_url', 'https://api.open-meteo.com/v1/forecast');
        $lat = (float) config('services.digos_weather.latitude', 6.7497);
        $lon = (float) config('services.digos_weather.longitude', 125.3572);
        $timeout = (int) config('services.digos_weather.timeout', 5);
        $retries = (int) config('services.digos_weather.retry_times', 2);
        $sleepMs = (int) config('services.digos_weather.retry_sleep_ms', 200);

        try {
            $response = Http::acceptJson()
                ->connectTimeout(3)
                ->timeout($timeout)
                ->retry($retries, $sleepMs, throw: false)
                ->get($url, [
                    'latitude' => $lat,
                    'longitude' => $lon,
                    'current' => 'temperature_2m,relative_humidity_2m,wind_speed_10m',
                    'timezone' => 'Asia/Manila',
                ]);
        } catch (Throwable $e) {
            throw new ExternalApiException(
                'Unable to reach Open-Meteo weather API.',
                ['url' => $url],
                $e,
            );
        }

        if (! $response->successful()) {
            throw new ExternalApiException(
                'Weather API returned HTTP '.$response->status(),
                ['status' => $response->status(), 'url' => $url],
            );
        }

        $current = $response->json('current');
        if (! is_array($current)) {
            throw new ExternalApiException(
                'Weather API returned an unexpected payload structure.',
                ['url' => $url],
            );
        }

        $temp = isset($current['temperature_2m']) ? (float) $current['temperature_2m'] : null;
        $humidity = isset($current['relative_humidity_2m']) ? (int) $current['relative_humidity_2m'] : null;
        $wind = isset($current['wind_speed_10m']) ? (float) $current['wind_speed_10m'] : null;

        [$level, $message] = $this->classifyHeatAdvisory($temp, $humidity);

        return [
            'location' => 'Digos City, Davao del Sur',
            'temperature_c' => $temp,
            'humidity_pct' => $humidity,
            'wind_kmh' => $wind,
            'advisory_level' => $level,
            'advisory_message' => $message,
            'source' => 'open-meteo',
            'fetched_at' => now()->toIso8601String(),
        ];
    }

    /**
     * @return array{0: string, 1: string}
     */
    private function classifyHeatAdvisory(?float $temp, ?int $humidity): array
    {
        if ($temp === null) {
            return ['Normal', 'Standard livestock holding pen ventilation.'];
        }

        if ($temp >= 34 || ($temp >= 32 && ($humidity ?? 0) >= 75)) {
            return ['High Heat', 'Increase holding pen misting and hydration intervals before ante-mortem.'];
        }

        if ($temp >= 30) {
            return ['Caution', 'Monitor hog & cattle holding pens for heat stress.'];
        }

        return ['Normal', 'Optimal holding pen conditions for slaughter operations.'];
    }
}
