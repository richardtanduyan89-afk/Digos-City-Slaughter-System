<?php

use App\Http\Controllers\Api\SlaughterhouseApiController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')
    ->middleware('throttle:60,1')
    ->name('api.v1.')
    ->group(function (): void {
        Route::get('weather', [SlaughterhouseApiController::class, 'weather'])->name('weather');
        Route::get('species-prices', [SlaughterhouseApiController::class, 'speciesPrices'])->name('species-prices');
        Route::get('summary', [SlaughterhouseApiController::class, 'summary'])
            ->middleware('auth:web')
            ->name('summary');
    });
