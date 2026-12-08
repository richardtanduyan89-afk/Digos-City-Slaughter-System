<?php

namespace App\Exceptions;

use Exception;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Throwable;

class SlaughterhouseException extends Exception
{
    /**
     * @param  array<string, mixed>  $context
     */
    public function __construct(
        string $message,
        protected int $statusCode = 400,
        protected string $errorCode = 'SLAUGHTERHOUSE_ERROR',
        protected array $context = [],
        ?Throwable $previous = null,
    ) {
        parent::__construct($message, 0, $previous);
    }

    public function statusCode(): int
    {
        return $this->statusCode;
    }

    public function errorCode(): string
    {
        return $this->errorCode;
    }

    /**
     * @return array<string, mixed>
     */
    public function context(): array
    {
        return $this->context;
    }

    public function report(): void
    {
        Log::warning("[{$this->errorCode}] {$this->getMessage()}", [
            'status_code' => $this->statusCode,
            'context' => $this->context,
        ]);
    }

    public function render(Request $request): JsonResponse|RedirectResponse
    {
        if ($request->is('api/*') || $request->expectsJson()) {
            return response()->json([
                'status' => 'error',
                'error_code' => $this->errorCode,
                'message' => $this->getMessage(),
            ], $this->statusCode);
        }

        return back()->withErrors([
            'error' => $this->getMessage(),
        ]);
    }
}
