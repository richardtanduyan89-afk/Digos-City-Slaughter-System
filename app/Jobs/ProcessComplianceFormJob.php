<?php

namespace App\Jobs;

use App\Models\RequiredForm;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Throwable;

class ProcessComplianceFormJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $timeout = 30;

    /**
     * @var list<int>
     */
    public array $backoff = [10, 30];

    public function __construct(
        public readonly int $formId,
        public readonly string $eventType,
        public readonly string $actorName,
    ) {}

    public function handle(): void
    {
        $form = RequiredForm::find($this->formId);
        if (! $form) {
            Log::warning('ProcessComplianceFormJob skipped: form not found', [
                'form_id' => $this->formId,
                'event' => $this->eventType,
            ]);

            return;
        }

        Log::info('Compliance form event processed asynchronously', [
            'event' => $this->eventType,
            'form_code' => $form->form_code,
            'employee_name' => $form->employee_name,
            'approval_status' => $form->approval_status,
            'actor' => $this->actorName,
            'processed_at' => now()->toIso8601String(),
        ]);
    }

    public function failed(?Throwable $exception): void
    {
        Log::error('ProcessComplianceFormJob failed', [
            'form_id' => $this->formId,
            'event' => $this->eventType,
            'error' => $exception?->getMessage(),
        ]);
    }
}
