<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\RequiredForm;
use App\Models\SlaughterBatch;
use App\Models\User;
use App\Services\DigosWeatherApiService;
use App\Services\SlaughterFeeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SlaughterhouseApiController extends Controller
{
    public function __construct(
        private readonly SlaughterFeeService $feeService,
        private readonly DigosWeatherApiService $weatherService,
    ) {}

    public function weather(Request $request): JsonResponse
    {
        $advisory = $request->boolean('strict')
            ? $this->weatherService->fetchFromApi()
            : $this->weatherService->getAdvisory();

        return response()->json([
            'status' => 'ok',
            'data' => $advisory,
        ]);
    }

    public function speciesPrices(): JsonResponse
    {
        return response()->json([
            'status' => 'ok',
            'data' => $this->feeService->formattedRates(),
            'meta' => [
                'currency' => 'PHP',
                'pig_weight_threshold_kg' => 50,
            ],
        ]);
    }

    public function summary(): JsonResponse
    {
        $batches = SlaughterBatch::orderByDesc('id')->get();

        return response()->json([
            'status' => 'ok',
            'data' => [
                'total_batches' => $batches->count(),
                'total_heads' => (int) $batches->sum('head_count'),
                'total_katay_fees_php' => round($this->feeService->calculateTotalFees($batches), 2),
                'pending_forms' => RequiredForm::where('approval_status', '!=', 'Approved')->count(),
                'active_personnel' => User::where('approval_status', 'Approved')->count(),
            ],
            'meta' => [
                'generated_at' => now()->toIso8601String(),
            ],
        ]);
    }
}
