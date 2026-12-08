<?php

namespace App\Jobs;

use App\Models\ActivityLog;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Throwable;

class RecordActivityLogJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $timeout = 30;

    /**
     * @var list<int>
     */
    public array $backoff = [5, 15];

    /**
     * @param  array{
     *     user_name: string,
     *     user_email: string,
     *     role: string,
     *     module: string,
     *     activity: string,
     *     log_date?: string,
     *     time_in: string,
     *     time_out: string,
     *     status: string
     * }  $payload
     */
    public function __construct(
        public readonly array $payload,
    ) {}

    public function handle(): void
    {
        ActivityLog::create($this->payload);

        Log::info('Slaughterhouse activity recorded', [
            'user_email' => $this->payload['user_email'],
            'role' => $this->payload['role'],
            'module' => $this->payload['module'],
            'activity' => $this->payload['activity'],
        ]);
    }

    public function failed(?Throwable $exception): void
    {
        Log::error('RecordActivityLogJob failed after retries', [
            'payload' => $this->payload,
            'error' => $exception?->getMessage(),
        ]);
    }
}
