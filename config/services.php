<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'digos_weather' => [
        'base_url' => env('DIGOS_WEATHER_API_URL', 'https://api.open-meteo.com/v1/forecast'),
        'latitude' => (float) env('DIGOS_WEATHER_LAT', 6.7497),
        'longitude' => (float) env('DIGOS_WEATHER_LON', 125.3572),
        'timeout' => (int) env('DIGOS_WEATHER_TIMEOUT', 5),
        'retry_times' => (int) env('DIGOS_WEATHER_RETRY_TIMES', 2),
        'retry_sleep_ms' => (int) env('DIGOS_WEATHER_RETRY_SLEEP_MS', 200),
        'cache_ttl' => (int) env('DIGOS_WEATHER_CACHE_TTL', 600),
    ],

];
